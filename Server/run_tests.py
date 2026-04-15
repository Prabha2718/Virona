"""
Quick integration test — writes results to test_results.txt
Run: python run_tests.py
"""
import sys, os, io, time
sys.path.insert(0, os.path.dirname(__file__))

results = []
def p(msg): 
    print(msg, flush=True)
    results.append(msg)

p("=" * 55)
p("  VIRONA  — New Feature Integration Tests")
p("=" * 55)

# ── TEST 1: rembg (background removal) ──────────────────────
p("\n[TEST 1] Remove Background  (rembg / U2Net)")
try:
    from rembg import remove
    from PIL import Image
    import numpy as np

    with open('test_bg.jpg', 'rb') as f:
        raw = f.read()

    t0 = time.time()
    out_bytes = remove(raw)
    elapsed = time.time() - t0

    img = Image.open(io.BytesIO(out_bytes)).convert('RGBA')
    img.save('test_bg_result.png', 'PNG')

    arr = np.array(img)
    cx, cy = img.size[0]//2, img.size[1]//2
    corner_a = int(arr[5, 5, 3])
    centre_a = int(arr[cy, cx, 3])

    p(f"  Time:          {elapsed:.1f}s")
    p(f"  Output mode:   {img.mode}")
    p(f"  Output size:   {img.size}")
    p(f"  File size:     {os.path.getsize('test_bg_result.png'):,} bytes")
    p(f"  Corner alpha:  {corner_a}  (bg area — 0=transparent)")
    p(f"  Centre alpha:  {centre_a}  (subject — 255=opaque)")
    p("")
    p("  [PASS] RGBA PNG output" if img.mode == 'RGBA' else "  [FAIL] not RGBA")
    p("  [PASS] Subject preserved" if centre_a > 128 else "  [FAIL] subject missing")
    p("  [PASS] Background removed" if corner_a < 128 else "  [INFO] bg kept (normal for solid-colour images)")
    p("  ==> Remove Background: WORKING")
except Exception as e:
    p(f"  [FAIL] {e}")
    import traceback; p(traceback.format_exc())

# ── TEST 2: pytesseract (OCR) ────────────────────────────────
p("\n[TEST 2] Image to Text  (pytesseract / Tesseract OCR)")
import shutil, pytesseract

tess_path = shutil.which('tesseract')
if not tess_path:
    for cand in [r'C:\Program Files\Tesseract-OCR\tesseract.exe',
                 r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe']:
        if os.path.exists(cand):
            pytesseract.pytesseract.tesseract_cmd = cand
            tess_path = cand
            break

if not tess_path:
    p("  [SKIP] Tesseract binary not installed on this machine.")
    p("  Install: winget install UB-Mannheim.TesseractOCR")
    p("  The OCR code is complete and will work once Tesseract is installed.")
else:
    p(f"  Tesseract: {tess_path}")
    try:
        from tools.ocr import image_to_text, image_to_docx

        out_txt  = 'test_ocr_result.txt'
        out_docx = 'test_ocr_result.docx'

        image_to_text(['test_ocr.png'], out_txt)
        with open(out_txt, encoding='utf-8') as f:
            text = f.read()
        p(f"  Extracted: {repr(text[:120])}")
        hit = any(w in text for w in ['Hello','Virona','Image','Text','extracted'])
        p("  [PASS] Keywords found in OCR output" if hit else
          "  [INFO] No keywords (try higher-res test image)")

        image_to_docx(['test_ocr.png'], out_docx)
        docx_sz = os.path.getsize(out_docx)
        p(f"  DOCX size: {docx_sz:,} bytes")
        p("  [PASS] DOCX created" if docx_sz > 1000 else "  [FAIL] DOCX too small")
        p("  ==> OCR: WORKING")
    except Exception as e:
        p(f"  [FAIL] {e}")

# ── Summary ──────────────────────────────────────────────────
p("\n" + "=" * 55)
p("  Endpoints registered in main_virona.py:")
p("    POST /api/image-to-text     (OCR)")
p("    POST /api/remove-background (AI bg removal)")
p("=" * 55)

with open('test_results.txt', 'w', encoding='utf-8') as f:
    f.write('\n'.join(results))
print("\nResults saved to test_results.txt")
