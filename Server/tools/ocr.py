"""
Image → Text (OCR) using pytesseract + Pillow.
Supports JPG, PNG, WEBP, BMP, TIFF.
Returns extracted text as a plain .txt file or a .docx document.
"""
import logging
from pathlib import Path
from typing import List

logger = logging.getLogger(__name__)


def _ensure_tesseract():
    """Auto-detect Tesseract binary on Windows if not already on PATH."""
    import shutil
    import pytesseract

    if shutil.which("tesseract"):
        return  # already on PATH

    import sys
    candidates = []
    if sys.platform == "win32":
        candidates = [
            r"C:\Program Files\Tesseract-OCR\tesseract.exe",
            r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
        ]
    for path in candidates:
        if Path(path).exists():
            pytesseract.pytesseract.tesseract_cmd = path
            logger.info(f"Tesseract found at: {path}")
            return

    raise RuntimeError(
        "Tesseract OCR binary not found. "
        "Install it with:  winget install UB-Mannheim.TesseractOCR  "
        "or download from https://github.com/UB-Mannheim/tesseract/releases"
    )


def image_to_text(input_paths: List[str], output_path: str, language: str = "eng") -> str:
    """
    Run OCR on one or more image files and write the extracted text to output_path (.txt).
    Returns the output path.
    """
    try:
        import pytesseract
        from PIL import Image
    except ImportError as exc:
        raise RuntimeError(
            "pytesseract or Pillow is not installed. "
            "Run: pip install pytesseract pillow"
        ) from exc

    _ensure_tesseract()
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)

    # Build combined text from all input images
    texts: List[str] = []
    for path in input_paths:
        try:
            img = Image.open(path)
            # Convert to RGB if needed (handles RGBA, palette, etc.)
            if img.mode not in ("RGB", "L"):
                img = img.convert("RGB")
            text = pytesseract.image_to_string(img, lang=language)
            texts.append(text.strip())
        except Exception as e:
            logger.warning(f"OCR failed for {path}: {e}")
            texts.append(f"[OCR failed for {Path(path).name}: {e}]")

    combined = "\n\n---\n\n".join(texts)

    with open(output_path, "w", encoding="utf-8") as f:
        f.write(combined)

    logger.info(f"OCR: {input_paths} → {output_path}")
    return output_path


def image_to_docx(input_paths: List[str], output_path: str, language: str = "eng") -> str:
    """
    Run OCR on one or more image files and write the extracted text to a .docx file.
    Returns the output path.
    """
    try:
        import pytesseract
        from PIL import Image
        from docx import Document
        from docx.shared import Pt
    except ImportError as exc:
        raise RuntimeError(
            "pytesseract, Pillow, or python-docx is not installed. "
            "Run: pip install pytesseract pillow python-docx"
        ) from exc

    _ensure_tesseract()
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    doc = Document()
    doc.core_properties.author = "Virona OCR"

    for i, path in enumerate(input_paths):
        if i > 0:
            doc.add_page_break()
        try:
            img = Image.open(path)
            if img.mode not in ("RGB", "L"):
                img = img.convert("RGB")
            text = pytesseract.image_to_string(img, lang=language)
            for line in text.splitlines():
                doc.add_paragraph(line)
        except Exception as e:
            logger.warning(f"OCR failed for {path}: {e}")
            doc.add_paragraph(f"[OCR failed for {Path(path).name}: {e}]")

    doc.save(output_path)
    logger.info(f"OCR→DOCX: {input_paths} → {output_path}")
    return output_path
