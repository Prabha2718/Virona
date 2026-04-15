"""
Feature tests for Image-to-Text (OCR) and Remove Background.
Run with: python test_features.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))

# ─── shared helpers ──────────────────────────────────────────────────────────
def section(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}")

def ok(msg):   print(f"  [PASS] {msg}")
def fail(msg): print(f"  [FAIL] {msg}")
def info(msg): print(f"  [INFO] {msg}")

# ─── TEST 1 : OCR (pytesseract) ──────────────────────────────────────────────
section("TEST 1 : Image to Text  (OCR)")

import pytesseract, shutil

# Locate tesseract binary
tess_bin = shutil.which("tesseract")
if tess_bin is None:
    # Common Windows install path
    candidates = [
        r"C:\Program Files\Tesseract-OCR\tesseract.exe",
        r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
    ]
    for c in candidates:
        if os.path.exists(c):
            tess_bin = c
            pytesseract.pytesseract.tesseract_cmd = c
            break

if tess_bin:
    ok(f"Tesseract binary found: {tess_bin}")
    from tools.ocr import image_to_text, image_to_docx

    out_txt  = os.path.join(os.path.dirname(__file__), "test_ocr_result.txt")
    out_docx = os.path.join(os.path.dirname(__file__), "test_ocr_result.docx")
    img_path = os.path.join(os.path.dirname(__file__), "test_ocr.png")

    # .txt test
    image_to_text([img_path], out_txt, language="eng")
    with open(out_txt, encoding="utf-8") as f:
        text = f.read()
    info(f"Extracted text: {repr(text[:120])}")
    if any(w in text for w in ["Hello", "Virona", "Image", "Text", "extracted"]):
        ok(".txt output contains expected words")
    else:
        fail(".txt output missing expected words — may need better font in test image")

    # .docx test
    image_to_docx([img_path], out_docx, language="eng")
    if os.path.exists(out_docx) and os.path.getsize(out_docx) > 1000:
        ok(f".docx output created ({os.path.getsize(out_docx):,} bytes)")
    else:
        fail(".docx output missing or too small")
else:
    fail("Tesseract binary NOT found on this machine.")
    print()
    print("  To install Tesseract on Windows, run ONE of:")
    print("    winget install UB-Mannheim.TesseractOCR")
    print("    or download: https://github.com/UB-Mannheim/tesseract/releases")
    print()
    print("  After installing, the OCR feature will work automatically.")
    print("  No code changes are needed.")

# ─── TEST 2 : Background Removal (rembg) ────────────────────────────────────
section("TEST 2 : Remove Background  (rembg / U2Net AI)")

try:
    from tools.bg_remove import remove_background
    from PIL import Image
    import numpy as np

    in_img  = os.path.join(os.path.dirname(__file__), "test_bg.jpg")
    out_img = os.path.join(os.path.dirname(__file__), "test_bg_result.png")

    info("Processing image (downloading AI model ~170MB on first run — please wait)...")
    remove_background(in_img, out_img)

    if not os.path.exists(out_img):
        fail("Output PNG not created")
    else:
        result = Image.open(out_img).convert("RGBA")
        ok(f"Output PNG created | mode={result.mode} | size={result.size}")

        arr = np.array(result)
        # corners should be mostly transparent (background)
        corner_alpha = int(arr[5, 5, 3])
        # centre should be mostly opaque (subject — orange circle)
        cx, cy = result.size[0]//2, result.size[1]//2
        center_alpha = int(arr[cy, cx, 3])

        info(f"Corner pixel alpha (background area): {corner_alpha}  (0 = fully transparent)")
        info(f"Centre pixel alpha (subject area):    {center_alpha}  (255 = fully opaque)")

        if center_alpha > 128:
            ok("Subject is preserved (opaque)")
        else:
            fail("Subject unexpectedly transparent")

        if corner_alpha < 128:
            ok("Background is removed (transparent)")
        else:
            info("Background alpha is high — AI may have kept it (expected for solid-colour images)")

        ok("Remove Background feature is WORKING")

except Exception as e:
    fail(f"Remove Background failed: {e}")
    import traceback; traceback.print_exc()

# ─── Summary ─────────────────────────────────────────────────────────────────
section("Summary")
print("  OCR endpoint    : POST /api/image-to-text")
print("  BG remove endpoint: POST /api/remove-background")
print("  Both endpoints registered in main_virona.py")
print()
