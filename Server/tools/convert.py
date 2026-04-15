"""Convert PDF ↔ Word using pdf2docx and PyMuPDF."""
import logging
from pathlib import Path
import fitz  # PyMuPDF

logger = logging.getLogger(__name__)


def pdf_to_word(input_path: str, output_path: str) -> str:
    """Convert a PDF file to a .docx Word document."""
    from pdf2docx import Converter  # lazy import — heavy dependency
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    cv = Converter(input_path)
    cv.convert(output_path, start=0, end=None)
    cv.close()
    logger.info(f"PDF→Word: {input_path} → {output_path}")
    return output_path


def word_to_pdf(input_path: str, output_path: str) -> str:
    """Convert a .docx Word document to PDF using LibreOffice (if available)."""
    import subprocess
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    out_dir = str(Path(output_path).parent)
    result = subprocess.run(
        ["libreoffice", "--headless", "--convert-to", "pdf", "--outdir", out_dir, input_path],
        capture_output=True,
        text=True,
        timeout=120,
    )
    if result.returncode != 0:
        raise RuntimeError(f"LibreOffice conversion failed: {result.stderr}")
    # LibreOffice names the output after the input stem
    generated = Path(out_dir) / (Path(input_path).stem + ".pdf")
    if str(generated) != output_path:
        generated.rename(output_path)
    logger.info(f"Word→PDF: {input_path} → {output_path}")
    return output_path
