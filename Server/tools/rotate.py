"""Rotate PDF pages using PyMuPDF."""
import logging
from pathlib import Path
import fitz  # PyMuPDF

logger = logging.getLogger(__name__)


def rotate_pdf(input_path: str, output_path: str, degrees: int = 90) -> str:
    """Rotate all pages in a PDF by the given degrees (90, 180, 270)."""
    if degrees not in (90, 180, 270, -90, -180, -270):
        raise ValueError(f"Invalid rotation: {degrees}. Must be a multiple of 90.")
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    doc = fitz.open(input_path)
    for page in doc:
        page.set_rotation((page.rotation + degrees) % 360)
    doc.save(output_path, garbage=3, deflate=True)
    doc.close()
    logger.info(f"Rotated {input_path} by {degrees}° → {output_path}")
    return output_path
