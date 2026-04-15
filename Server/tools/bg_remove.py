"""
Image background removal using rembg (U2Net AI model).
Accepts any image format supported by Pillow.
Outputs PNG (to preserve transparency).
"""
import logging
from pathlib import Path

logger = logging.getLogger(__name__)


def remove_background(input_path: str, output_path: str) -> str:
    """
    Remove the background from an image and save the result as a transparent PNG.
    Returns the output path.
    """
    try:
        from rembg import remove
        from PIL import Image
        import io
    except ImportError as exc:
        raise RuntimeError(
            "rembg or Pillow is not installed. "
            "Run: pip install rembg pillow"
        ) from exc

    Path(output_path).parent.mkdir(parents=True, exist_ok=True)

    # Open image, ensure RGBA for transparency support
    with open(input_path, "rb") as f:
        input_bytes = f.read()

    output_bytes = remove(input_bytes)

    # Write result PNG
    img = Image.open(io.BytesIO(output_bytes)).convert("RGBA")
    img.save(output_path, "PNG")

    logger.info(f"BG remove: {input_path} → {output_path}")
    return output_path
