"""
End-to-end endpoint tests against the running server.
Uses a real PDF from the uploads folder.
"""
import requests
import os
import sys
from pathlib import Path

BASE = "http://localhost:8000"
UPLOADS = Path(r"f:\HandlersPDF\uploads")

# Also check server/uploads
if not list(UPLOADS.glob("*.pdf")):
    UPLOADS = Path(r"f:\HandlersPDF\server\uploads")

# Find a real PDF to test with
pdfs = list(UPLOADS.glob("*.pdf"))
if not pdfs:
    print("❌ No PDFs found in uploads/ — put a test PDF there first.")
    sys.exit(1)

PDF = str(pdfs[0])
print(f"Using test PDF: {Path(PDF).name}\n")

OK = "✅"
FAIL = "❌"
results = []

def check(name, r):
    if r.status_code == 200:
        data = r.json()
        if "download_url" in data or "pages" in data:
            print(f"  {OK} {name} → {data.get('download_url') or data}")
            results.append((name, True))
            return data
        else:
            print(f"  ⚠️  {name} → unexpected response: {data}")
            results.append((name, False))
    else:
        print(f"  {FAIL} {name} → HTTP {r.status_code}: {r.text[:200]}")
        results.append((name, False))
    return None

# ── /api/merge ──────────────────────────────────────────────────────
print("=== MERGE ===")
with open(PDF, "rb") as f1, open(PDF, "rb") as f2:
    check("merge", requests.post(f"{BASE}/api/merge", files=[
        ("files", (Path(PDF).name, f1, "application/pdf")),
        ("files", (Path(PDF).name, f2, "application/pdf")),
    ]))

# ── /api/split ──────────────────────────────────────────────────────
print("\n=== SPLIT ===")
with open(PDF, "rb") as f:
    check("split", requests.post(f"{BASE}/api/split", files={"file": (Path(PDF).name, f, "application/pdf")}))

# ── /api/compress ───────────────────────────────────────────────────
print("\n=== COMPRESS ===")
with open(PDF, "rb") as f:
    r = requests.post(f"{BASE}/api/compress", files={"file": (Path(PDF).name, f, "application/pdf")})
    if r.status_code == 200:
        d = r.json()
        print(f"  {OK} compress → {d.get('original_size')} B → {d.get('compressed_size')} B ({d.get('reduction_pct')}% reduction)")
        results.append(("compress", True))
    else:
        print(f"  {FAIL} compress → {r.status_code}: {r.text[:200]}")
        results.append(("compress", False))

# ── /api/convert (pdf_to_word) ──────────────────────────────────────
print("\n=== PDF → WORD ===")
with open(PDF, "rb") as f:
    check("pdf_to_word", requests.post(f"{BASE}/api/convert",
        files={"file": (Path(PDF).name, f, "application/pdf")},
        data={"direction": "pdf_to_word"}
    ))

# ── /api/rotate ─────────────────────────────────────────────────────
print("\n=== ROTATE ===")
with open(PDF, "rb") as f:
    check("rotate 90°", requests.post(f"{BASE}/api/rotate",
        files={"file": (Path(PDF).name, f, "application/pdf")},
        data={"degrees": 90}
    ))

# ── /api/jpg-to-pdf ─────────────────────────────────────────────────
print("\n=== JPG → PDF ===")
# Create a tiny test image on-the-fly
from PIL import Image
import io
img = Image.new("RGB", (200, 200), color=(73, 109, 137))
buf = io.BytesIO()
img.save(buf, format="JPEG")
buf.seek(0)
check("jpg_to_pdf", requests.post(f"{BASE}/api/jpg-to-pdf",
    files=[("files", ("test.jpg", buf, "image/jpeg"))]
))

# ── /api/pdf-to-jpg ─────────────────────────────────────────────────
print("\n=== PDF → JPG ===")
with open(PDF, "rb") as f:
    check("pdf_to_jpg", requests.post(f"{BASE}/api/pdf-to-jpg",
        files={"file": (Path(PDF).name, f, "application/pdf")}
    ))

# ── /api/pptx-to-pdf ─────────────────────────────────────────────────
print("\n=== PPTX → PDF ===")
try:
    from pptx import Presentation
    from pptx.util import Inches
    prs = Presentation()
    slide = prs.slides.add_slide(prs.slide_layouts[0])
    slide.shapes.title.text = "Test Slide"
    pptx_buf = io.BytesIO()
    prs.save(pptx_buf)
    pptx_buf.seek(0)
    check("pptx_to_pdf", requests.post(f"{BASE}/api/pptx-to-pdf",
        files={"file": ("test.pptx", pptx_buf, "application/vnd.openxmlformats-officedocument.presentationml.presentation")}
    ))
except Exception as e:
    print(f"  ⚠️  pptx_to_pdf (LibreOffice may not be installed): {e}")
    results.append(("pptx_to_pdf", None))  # None = skipped

# ── /api/pdf-to-pptx ────────────────────────────────────────────────
print("\n=== PDF → PPTX ===")
with open(PDF, "rb") as f:
    check("pdf_to_pptx", requests.post(f"{BASE}/api/pdf-to-pptx",
        files={"file": (Path(PDF).name, f, "application/pdf")}
    ))

# ── /api/excel-to-pdf ───────────────────────────────────────────────
print("\n=== EXCEL → PDF ===")
try:
    import openpyxl
    wb = openpyxl.Workbook()
    ws = wb.active
    ws["A1"] = "Name"
    ws["B1"] = "Score"
    ws["A2"] = "Alice"
    ws["B2"] = 95
    xl_buf = io.BytesIO()
    wb.save(xl_buf)
    xl_buf.seek(0)
    check("excel_to_pdf", requests.post(f"{BASE}/api/excel-to-pdf",
        files={"file": ("test.xlsx", xl_buf, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")}
    ))
except Exception as e:
    print(f"  ⚠️  excel_to_pdf (LibreOffice may not be installed): {e}")
    results.append(("excel_to_pdf", None))

# ── /api/pdf-to-excel ───────────────────────────────────────────────
print("\n=== PDF → EXCEL ===")
with open(PDF, "rb") as f:
    check("pdf_to_excel", requests.post(f"{BASE}/api/pdf-to-excel",
        files={"file": (Path(PDF).name, f, "application/pdf")}
    ))

# ── Summary ─────────────────────────────────────────────────────────
print("\n" + "="*50)
passed  = [r for r in results if r[1] is True]
failed  = [r for r in results if r[1] is False]
skipped = [r for r in results if r[1] is None]

print(f"PASSED:  {len(passed)}/{len(results)}")
print(f"FAILED:  {len(failed)}")
print(f"SKIPPED: {len(skipped)} (require LibreOffice)")

if failed:
    print("\nFailed endpoints:")
    for name, _ in failed:
        print(f"  ❌ {name}")
    sys.exit(1)
else:
    print("\n✅ All testable endpoints passed!")
