"""Check what pptx_to_pdf and excel_to_pdf actually return."""
import requests, io
from pptx import Presentation
import openpyxl

BASE = "http://localhost:8000"

# Test pptx-to-pdf
print("=== pptx-to-pdf error ===")
prs = Presentation()
slide = prs.slides.add_slide(prs.slide_layouts[0])
slide.shapes.title.text = "Test"
buf = io.BytesIO()
prs.save(buf); buf.seek(0)
r = requests.post(f"{BASE}/api/pptx-to-pdf",
    files={"file": ("test.pptx", buf, "application/vnd.openxmlformats-officedocument.presentationml.presentation")})
print(f"Status: {r.status_code}")
print(f"Body: {r.text[:500]}")

print("\n=== excel-to-pdf error ===")
wb = openpyxl.Workbook()
ws = wb.active; ws["A1"] = "Hello"
buf2 = io.BytesIO()
wb.save(buf2); buf2.seek(0)
r2 = requests.post(f"{BASE}/api/excel-to-pdf",
    files={"file": ("test.xlsx", buf2, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")})
print(f"Status: {r2.status_code}")
print(f"Body: {r2.text[:500]}")
