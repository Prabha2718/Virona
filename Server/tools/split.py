"""Split a PDF into individual pages or page ranges."""
import logging
from pathlib import Path
from typing import List
from pypdf import PdfWriter, PdfReader

logger = logging.getLogger(__name__)


def split_pdf(input_path: str, output_dir: str) -> List[str]:
    """Split a PDF into one file per page. Returns list of output paths."""
    reader = PdfReader(input_path)
    Path(output_dir).mkdir(parents=True, exist_ok=True)
    output_paths = []
    base = Path(input_path).stem
    for i, page in enumerate(reader.pages):
        writer = PdfWriter()
        writer.add_page(page)
        out = str(Path(output_dir) / f"{base}_page_{i + 1}.pdf")
        with open(out, "wb") as f:
            writer.write(f)
        output_paths.append(out)
    logger.info(f"Split {input_path} into {len(output_paths)} pages")
    return output_paths
