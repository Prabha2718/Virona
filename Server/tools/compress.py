"""Compress a PDF using PyMuPDF (fitz)."""
import logging
from pathlib import Path
import fitz  # PyMuPDF

logger = logging.getLogger(__name__)


def compress_pdf(input_path: str, output_path: str) -> str:
    """Compress a PDF by reducing image quality and removing unused data."""
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    doc = fitz.open(input_path)
    # Garbage-collect and compress streams, deflate images
    doc.save(
        output_path,
        garbage=4,
        deflate=True,
        deflate_images=True,
        deflate_fonts=True,
        clean=True,
    )
    doc.close()
    in_size = Path(input_path).stat().st_size
    out_size = Path(output_path).stat().st_size
    pct = round((1 - out_size / in_size) * 100, 1) if in_size else 0
    logger.info(f"Compressed {input_path}: {in_size}B → {out_size}B ({pct}% reduction)")
    return output_path
