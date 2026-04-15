"""
PowerPoint ↔ PDF conversions.

pptx_to_pdf strategy (in priority order):
  1. LibreOffice headless  — best fidelity, works when LO is installed
  2. Pure-Python fallback  — renders each PPTX slide via python-pptx thumbnail
     then assembles them into a PDF using PyMuPDF / reportlab

pdf_to_pptx strategy:
  - Renders each PDF page as a JPEG via PyMuPDF, embeds full-slide in python-pptx
"""
import logging
import os
import subprocess
import tempfile
from pathlib import Path
from typing import List

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# LibreOffice helper (optional)
# ---------------------------------------------------------------------------
def _try_libreoffice(input_path: str, output_dir: str, target_format: str) -> Path:
    """Try LibreOffice conversion. Raises RuntimeError or FileNotFoundError."""
    for lo_cmd in ("libreoffice", "soffice"):
        try:
            result = subprocess.run(
                [lo_cmd, "--headless", "--convert-to", target_format,
                 "--outdir", output_dir, input_path],
                capture_output=True, text=True, timeout=120,
            )
            if result.returncode == 0:
                stem = Path(input_path).stem
                return Path(output_dir) / f"{stem}.{target_format.split(':')[0]}"
            raise RuntimeError(f"LibreOffice error: {result.stderr}")
        except FileNotFoundError:
            continue
    raise FileNotFoundError("LibreOffice not found")


# ---------------------------------------------------------------------------
# Pure-Python PPTX → PDF  (no LibreOffice required)
# ---------------------------------------------------------------------------
def _pptx_to_pdf_pure(input_path: str, output_path: str) -> str:
    """
    Render every slide of a .pptx as a JPEG using python-pptx + Pillow,
    then pack them into a PDF via PyMuPDF (fitz).

    Each slide is rendered at 96 dpi (configurable) by drawing shapes into
    a Pillow image using a best-effort renderer included here.
    """
    import fitz  # PyMuPDF
    from pptx import Presentation
    from pptx.util import Inches, Pt
    from PIL import Image, ImageDraw, ImageFont
    import io

    prs = Presentation(input_path)

    # Slide dimensions in inches
    slide_w_in = prs.slide_width.inches
    slide_h_in = prs.slide_height.inches
    DPI = 96
    img_w = int(slide_w_in * DPI)
    img_h = int(slide_h_in * DPI)

    def emu_to_px(emu, dpi=DPI):
        return int(emu / 914400 * dpi)

    def rgb_from_pptx(color):
        """Extract (R,G,B) from a pptx ColorFormat, or return white."""
        try:
            c = color.rgb
            return (c.red, c.green, c.blue)
        except Exception:
            return (255, 255, 255)

    tmp_dir = tempfile.mkdtemp()
    slide_images: List[str] = []

    try:
        for slide_idx, slide in enumerate(prs.slides):
            # Background
            bg_color = (255, 255, 255)
            try:
                bg = slide.background
                fill = bg.fill
                if fill.type is not None:
                    bg_color = rgb_from_pptx(fill.fore_color)
            except Exception:
                pass

            img = Image.new("RGB", (img_w, img_h), bg_color)
            draw = ImageDraw.Draw(img)

            for shape in slide.shapes:
                left = emu_to_px(shape.left or 0)
                top = emu_to_px(shape.top or 0)
                width = emu_to_px(shape.width or 0)
                height = emu_to_px(shape.height or 0)

                # Draw shape background
                try:
                    fill = shape.fill
                    if fill.type is not None:
                        fill_rgb = rgb_from_pptx(fill.fore_color)
                        draw.rectangle([left, top, left + width, top + height], fill=fill_rgb)
                except Exception:
                    pass

                # Draw text
                if shape.has_text_frame:
                    y_cursor = top + 4
                    for para in shape.text_frame.paragraphs:
                        line_parts = []
                        for run in para.runs:
                            line_parts.append(run.text)
                        line = "".join(line_parts) or para.text
                        if not line.strip():
                            y_cursor += 14
                            continue
                        # Font size
                        font_size = 14
                        try:
                            font_size = int(para.runs[0].font.size.pt) if para.runs and para.runs[0].font.size else 14
                        except Exception:
                            pass
                        # Font color
                        text_color = (30, 30, 30)
                        try:
                            text_color = rgb_from_pptx(para.runs[0].font.color)
                        except Exception:
                            pass
                        try:
                            font = ImageFont.truetype("arial.ttf", font_size)
                        except Exception:
                            font = ImageFont.load_default()
                        draw.text((left + 4, y_cursor), line, fill=text_color, font=font)
                        y_cursor += font_size + 4
                        if y_cursor > top + height:
                            break

                # Draw pictures
                if shape.shape_type == 13:  # MSO_SHAPE_TYPE.PICTURE
                    try:
                        img_bytes = shape.image.blob
                        slide_img = Image.open(io.BytesIO(img_bytes)).convert("RGBA")
                        slide_img = slide_img.resize((width, height), Image.LANCZOS)
                        img.paste(slide_img, (left, top), slide_img if slide_img.mode == "RGBA" else None)
                    except Exception:
                        pass

            # Save slide as JPEG
            slide_path = os.path.join(tmp_dir, f"slide_{slide_idx:04d}.jpg")
            img.save(slide_path, "JPEG", quality=90)
            slide_images.append(slide_path)

        if not slide_images:
            raise RuntimeError("No slides found in presentation.")

        # Assemble into PDF using PyMuPDF
        pdf_doc = fitz.open()
        for slide_path in slide_images:
            # Open as image and insert into a new PDF page
            img_doc = fitz.open(slide_path)
            img_pdf_bytes = img_doc.convert_to_pdf()
            img_doc.close()
            img_pdf = fitz.open("pdf", img_pdf_bytes)
            pdf_doc.insert_pdf(img_pdf)
            img_pdf.close()

        pdf_doc.save(output_path, garbage=3, deflate=True)
        pdf_doc.close()

    finally:
        # Cleanup temp slides
        for p in slide_images:
            try:
                os.unlink(p)
            except Exception:
                pass
        try:
            os.rmdir(tmp_dir)
        except Exception:
            pass

    logger.info(f"PPTX→PDF (pure-Python): {input_path} → {output_path}")
    return output_path


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------
def pptx_to_pdf(input_path: str, output_path: str) -> str:
    """Convert a .pptx / .ppt file to PDF.
    Tries LibreOffice first; falls back to pure-Python renderer."""
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    out_dir = str(Path(output_path).parent)

    try:
        generated = _try_libreoffice(input_path, out_dir, "pdf")
        if str(generated) != output_path:
            generated.rename(output_path)
        logger.info(f"PPTX→PDF (LibreOffice): {input_path} → {output_path}")
        return output_path
    except (FileNotFoundError, RuntimeError) as lo_err:
        logger.warning(f"LibreOffice unavailable ({lo_err}), using pure-Python fallback.")
        return _pptx_to_pdf_pure(input_path, output_path)


def pdf_to_pptx(input_path: str, output_path: str, dpi: int = 150) -> str:
    """Convert PDF → PPTX: each page becomes a full-slide JPEG image."""
    import fitz
    from pptx import Presentation
    from pptx.util import Emu

    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    doc = fitz.open(input_path)
    mat = fitz.Matrix(dpi / 72, dpi / 72)

    prs = Presentation()
    blank_layout = prs.slide_layouts[6]

    tmp_dir = tempfile.mkdtemp()
    tmp_files = []
    try:
        for i, page in enumerate(doc):
            pix = page.get_pixmap(matrix=mat, alpha=False)
            img_path = os.path.join(tmp_dir, f"page_{i:04d}.jpg")
            pix.save(img_path)
            tmp_files.append(img_path)

            width_emu = int(page.rect.width / 72 * 914400)
            height_emu = int(page.rect.height / 72 * 914400)
            prs.slide_width = Emu(width_emu)
            prs.slide_height = Emu(height_emu)

            slide = prs.slides.add_slide(blank_layout)
            slide.shapes.add_picture(img_path, 0, 0, Emu(width_emu), Emu(height_emu))
    finally:
        doc.close()
        for f in tmp_files:
            try:
                os.unlink(f)
            except Exception:
                pass
        try:
            os.rmdir(tmp_dir)
        except Exception:
            pass

    prs.save(output_path)
    logger.info(f"PDF→PPTX: {input_path} → {output_path}")
    return output_path
