"""
Image ↔ PDF conversions using PyMuPDF (fitz) and img2pdf/Pillow.
Handles: JPG/PNG → PDF, PDF → JPG pages (ZIP)
"""
import logging
import zipfile
from pathlib import Path
from typing import List

logger = logging.getLogger(__name__)


def images_to_pdf(input_paths: List[str], output_path: str) -> str:
    """Convert one or more image files (JPG/PNG/etc.) to a single PDF."""
    import img2pdf
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)

    # img2pdf works best with bytes; filter to supported types
    valid = []
    for p in input_paths:
        ext = Path(p).suffix.lower()
        if ext in {".jpg", ".jpeg", ".png", ".bmp", ".tiff", ".tif", ".webp"}:
            valid.append(p)

    if not valid:
        raise ValueError("No supported image files provided (JPG, PNG, BMP, TIFF, WEBP).")

    # img2pdf cannot handle WEBP/BMP directly — convert those via Pillow first
    import tempfile, os
    from PIL import Image

    prepared = []
    tmp_files = []
    for p in valid:
        ext = Path(p).suffix.lower()
        if ext in {".bmp", ".webp"}:
            img = Image.open(p).convert("RGB")
            tmp = tempfile.NamedTemporaryFile(suffix=".jpg", delete=False)
            img.save(tmp.name, "JPEG", quality=92)
            prepared.append(tmp.name)
            tmp_files.append(tmp.name)
        else:
            prepared.append(p)

    try:
        with open(output_path, "wb") as f:
            f.write(img2pdf.convert(prepared))
    finally:
        for t in tmp_files:
            try:
                os.unlink(t)
            except Exception:
                pass

    logger.info(f"Images→PDF: {input_paths} → {output_path}")
    return output_path


def pdf_to_images(input_path: str, output_dir: str, fmt: str = "jpg", dpi: int = 150) -> List[str]:
    """Render each page of a PDF to an image file. Returns list of output paths."""
    import fitz
    Path(output_dir).mkdir(parents=True, exist_ok=True)

    doc = fitz.open(input_path)
    mat = fitz.Matrix(dpi / 72, dpi / 72)
    out_paths = []

    for i, page in enumerate(doc):
        pix = page.get_pixmap(matrix=mat, alpha=False)
        ext = "jpeg" if fmt in ("jpg", "jpeg") else fmt
        out_file = str(Path(output_dir) / f"page_{i + 1:04d}.{fmt}")
        pix.save(out_file)
        out_paths.append(out_file)

    doc.close()
    logger.info(f"PDF→Images ({fmt}): {input_path} → {output_dir} ({len(out_paths)} pages)")
    return out_paths
