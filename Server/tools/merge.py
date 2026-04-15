"""Merge multiple PDF files into one."""
import logging
from pathlib import Path
from typing import List
from pypdf import PdfWriter

logger = logging.getLogger(__name__)


def merge_pdfs(input_paths: List[str], output_path: str) -> str:
    """Merge a list of PDF files into a single output PDF."""
    writer = PdfWriter()
    for path in input_paths:
        writer.append(path)
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, "wb") as f:
        writer.write(f)
    logger.info(f"Merged {len(input_paths)} PDFs → {output_path}")
    return output_path
