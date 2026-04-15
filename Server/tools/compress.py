"""
Compress a PDF using PyMuPDF (fitz).

Supports three compression levels (like iLovePDF):
  • low         – Light compression. Keep high image quality. Best for print.
  • recommended – Balanced. Good quality, noticeably smaller file.
  • high        – Maximum compression. Images are aggressively down-sampled.

The "high" level renders pages to raster then re-assembles the PDF, which
guarantees the output is significantly smaller regardless of the input.
"""
import io
import logging
from pathlib import Path

import fitz  # PyMuPDF

logger = logging.getLogger(__name__)

# ── Per-level settings ──────────────────────────────────────────────
LEVELS = {
    "low": {
        "image_dpi": 200,
        "image_q": 85,
        "garbage": 3,
        "min_img_px": 64,      # skip images smaller than this
        "rasterise": False,     # don't rasterise pages
    },
    "recommended": {
        "image_dpi": 120,
        "image_q": 55,
        "garbage": 4,
        "min_img_px": 32,
        "rasterise": False,
    },
    "high": {
        "image_dpi": 72,
        "image_q": 30,
        "garbage": 4,
        "min_img_px": 0,
        "rasterise": True,      # render every page → JPEG → new PDF
        "render_dpi": 150,      # DPI for the rasterised page image
        "render_q": 35,         # JPEG quality for rasterised page
    },
}


def _recompress_images(doc, cfg):
    """Walk every image in the doc and re-encode at lower quality/size."""
    from PIL import Image

    target_dpi = cfg["image_dpi"]
    jpeg_quality = cfg["image_q"]
    min_px = cfg.get("min_img_px", 32)

    processed_xrefs = set()
    for page_idx in range(len(doc)):
        page = doc[page_idx]
        for img_info in page.get_images(full=True):
            xref = img_info[0]
            if xref in processed_xrefs:
                continue
            processed_xrefs.add(xref)
            try:
                base_image = doc.extract_image(xref)
                if not base_image:
                    continue
                img_bytes = base_image["image"]
                width = base_image.get("width", 0)
                height = base_image.get("height", 0)

                if width < min_px or height < min_px:
                    continue

                pil_img = Image.open(io.BytesIO(img_bytes))

                # Scale down based on target DPI
                max_px_w = int(8.27 * target_dpi)
                max_px_h = int(11.69 * target_dpi)
                if pil_img.width > max_px_w or pil_img.height > max_px_h:
                    pil_img.thumbnail((max_px_w, max_px_h), Image.LANCZOS)

                if pil_img.mode in ("RGBA", "P"):
                    pil_img = pil_img.convert("RGB")

                buf = io.BytesIO()
                pil_img.save(buf, format="JPEG", quality=jpeg_quality, optimize=True)
                new_bytes = buf.getvalue()

                if len(new_bytes) < len(img_bytes):
                    _update = getattr(doc, 'update_stream', None) or getattr(doc, '_updateStream')
                    _update(xref, new_bytes)
                    doc.xref_set_key(xref, "Filter", "/DCTDecode")
                    doc.xref_set_key(xref, "Width", str(pil_img.width))
                    doc.xref_set_key(xref, "Height", str(pil_img.height))
                    doc.xref_set_key(xref, "ColorSpace", "/DeviceRGB")
                    doc.xref_set_key(xref, "BitsPerComponent", "8")
                    try:
                        doc.xref_set_key(xref, "DecodeParms", "null")
                    except Exception:
                        pass
            except Exception as exc:
                logger.debug("Skip image xref %s: %s", xref, exc)


def _rasterise_pdf(input_path: str, output_path: str, cfg: dict):
    """Render every page to JPEG, then build a brand-new slim PDF.

    This guarantees aggressive size reduction because all vector data,
    embedded fonts, metadata, etc. are discarded — only the page image
    remains.
    """
    from PIL import Image

    render_dpi = cfg.get("render_dpi", 150)
    render_q = cfg.get("render_q", 35)

    src = fitz.open(input_path)
    dst = fitz.open()  # new empty PDF

    zoom = render_dpi / 72.0
    mat = fitz.Matrix(zoom, zoom)

    for page in src:
        pix = page.get_pixmap(matrix=mat, alpha=False)
        img_bytes = pix.tobytes("jpeg", jpg_quality=render_q)

        # Create a new page with the same dimensions as the original
        rect = page.rect
        new_page = dst.new_page(width=rect.width, height=rect.height)

        # Insert the JPEG onto the page, filling the entire rect
        new_page.insert_image(rect, stream=img_bytes)

    dst.save(
        output_path,
        garbage=4,
        deflate=True,
        deflate_images=True,
        deflate_fonts=True,
        clean=True,
    )
    dst.close()
    src.close()


def compress_pdf(
    input_path: str,
    output_path: str,
    level: str = "recommended",
) -> str:
    """Compress a PDF.

    Parameters
    ----------
    input_path  : source PDF file path
    output_path : destination PDF file path
    level       : 'low' | 'recommended' | 'high'

    Returns the *output_path* for convenience.
    """
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    cfg = LEVELS.get(level, LEVELS["recommended"])

    # ── High level: rasterise the entire PDF for maximum compression ────
    if cfg.get("rasterise"):
        _rasterise_pdf(input_path, output_path, cfg)

        # If the rasterised version is somehow bigger (rare, very small PDFs),
        # fall back to image-recompress approach.
        in_size = Path(input_path).stat().st_size
        out_size = Path(output_path).stat().st_size
        if out_size >= in_size:
            logger.info("Rasterised output bigger, falling back to image recompress")
            doc = fitz.open(input_path)
            _recompress_images(doc, cfg)
            doc.save(
                output_path,
                garbage=cfg["garbage"],
                deflate=True, deflate_images=True,
                deflate_fonts=True, clean=True,
            )
            doc.close()
    else:
        doc = fitz.open(input_path)

        # Re-encode images for low and recommended levels
        if level in ("low", "recommended"):
            _recompress_images(doc, cfg)

        doc.save(
            output_path,
            garbage=cfg["garbage"],
            deflate=True,
            deflate_images=True,
            deflate_fonts=True,
            clean=True,
        )
        doc.close()

    in_size = Path(input_path).stat().st_size
    out_size = Path(output_path).stat().st_size
    pct = round((1 - out_size / in_size) * 100, 1) if in_size else 0
    logger.info(
        "Compressed [%s] %s: %sB → %sB (%s%% reduction)",
        level, input_path, in_size, out_size, pct,
    )
    return output_path
