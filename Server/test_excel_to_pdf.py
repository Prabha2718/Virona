"""
Test script for the /api/excel-to-pdf endpoint.
Creates a real .xlsx file with data and charts, then sends it to the server.
"""
import io
import json
import urllib.request
import urllib.parse
import sys

# ── Step 1: create a test .xlsx in memory using openpyxl ────────────────────
try:
    import openpyxl
except ImportError:
    print("ERROR: openpyxl not installed.")
    sys.exit(1)

wb = openpyxl.Workbook()
ws = wb.active
ws.title = "Sales Report"

# Headers
headers = ["Month", "Revenue ($)", "Expenses ($)", "Profit ($)"]
ws.append(headers)

# Data rows
data = [
    ("January",  12500, 8200,  4300),
    ("February", 14800, 9100,  5700),
    ("March",    11200, 7800,  3400),
    ("April",    16900, 10200, 6700),
    ("May",      18400, 11500, 6900),
    ("June",     21000, 13200, 7800),
    ("July",     19500, 12100, 7400),
    ("August",   22800, 14000, 8800),
    ("September",20100, 12900, 7200),
    ("October",  23500, 15100, 8400),
    ("November", 25200, 16200, 9000),
    ("December", 28900, 18400, 10500),
]

for row in data:
    ws.append(row)

# Add a second sheet
ws2 = wb.create_sheet("Quarterly Summary")
ws2.append(["Quarter", "Total Revenue", "Total Expenses", "Net Profit"])
ws2.append(["Q1", 38500, 25100, 13400])
ws2.append(["Q2", 56300, 34900, 21400])
ws2.append(["Q3", 62400, 39000, 23400])
ws2.append(["Q4", 77600, 49700, 27900])

# Save to bytes
buf = io.BytesIO()
wb.save(buf)
xlsx_bytes = buf.getvalue()

print(f"✅ Created test .xlsx: {len(xlsx_bytes)} bytes, 2 sheets, {len(data)} data rows")

# ── Step 2: POST to /api/excel-to-pdf using multipart/form-data ─────────────
import email.mime.multipart
import email.mime.base
import email.mime.application

# Build multipart body manually (no requests library needed)
boundary = "----PythonTestBoundary12345"
body = (
    f"--{boundary}\r\n"
    f'Content-Disposition: form-data; name="file"; filename="test_sales.xlsx"\r\n'
    f"Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\r\n"
    f"\r\n"
).encode() + xlsx_bytes + f"\r\n--{boundary}--\r\n".encode()

req = urllib.request.Request(
    "http://localhost:8000/api/excel-to-pdf",
    data=body,
    headers={
        "Content-Type": f"multipart/form-data; boundary={boundary}",
        "Content-Length": str(len(body)),
    },
    method="POST",
)

print("📤 Sending POST to http://localhost:8000/api/excel-to-pdf ...")

try:
    with urllib.request.urlopen(req, timeout=60) as resp:
        result = json.loads(resp.read().decode())
    print(f"✅ API response: {result}")
except urllib.error.HTTPError as e:
    body_err = e.read().decode()
    print(f"❌ HTTP {e.code}: {body_err}")
    sys.exit(1)
except Exception as e:
    print(f"❌ Request failed: {e}")
    sys.exit(1)

# ── Step 3: Download and verify the PDF ─────────────────────────────────────
download_url = "http://localhost:8000" + result["download_url"]
print(f"📥 Downloading from {download_url} ...")

try:
    with urllib.request.urlopen(download_url, timeout=30) as resp:
        pdf_bytes = resp.read()
        content_type = resp.headers.get("Content-Type", "unknown")
except Exception as e:
    print(f"❌ Download failed: {e}")
    sys.exit(1)

print(f"📄 Downloaded {len(pdf_bytes)} bytes, Content-Type: {content_type}")

# Verify it's a real PDF
if pdf_bytes[:4] == b"%PDF":
    print("✅ File starts with %PDF — valid PDF header confirmed!")
else:
    print(f"⚠️  File does NOT start with %PDF. First 8 bytes: {pdf_bytes[:8]}")
    sys.exit(1)

# Save locally for manual inspection
out_path = "test_output_excel_to_pdf.pdf"
with open(out_path, "wb") as f:
    f.write(pdf_bytes)
print(f"💾 Saved output PDF to: {out_path} ({len(pdf_bytes)} bytes)")
print("\n✅ Excel → PDF test PASSED!")
