"""
Debug script: test excel_to_pdf directly and via HTTP.
"""
import sys
import os
import io
import traceback

# ── Direct Python test ───────────────────────────────────────────────────────
print("=== Direct Python test ===")
sys.path.insert(0, os.path.dirname(__file__))
try:
    from tools.excel import excel_to_pdf, _try_libreoffice
    print(f"Loaded excel.py from: {sys.modules.get('tools.excel', None)}")
    import openpyxl
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.append(["Name", "Value"])
    ws.append(["Test", 42])
    buf = io.BytesIO()
    wb.save(buf)
    xlsx_path = os.path.join(os.path.dirname(__file__), "debug_test_input.xlsx")
    pdf_path = os.path.join(os.path.dirname(__file__), "debug_test_output.pdf")
    with open(xlsx_path, "wb") as f:
        f.write(buf.getvalue())
    print(f"Created XLSX: {xlsx_path}")
    result = excel_to_pdf(xlsx_path, pdf_path)
    with open(result, "rb") as f:
        hdr = f.read(4)
    print(f"Result: {result}  header={hdr}")
    print("PASS" if hdr == b"%PDF" else "FAIL - not a PDF")
except Exception as e:
    traceback.print_exc()
    print(f"FAIL: {e}")

# ── HTTP test ────────────────────────────────────────────────────────────────
print("\n=== HTTP endpoint test ===")
try:
    import urllib.request, urllib.error
    import uuid

    boundary = uuid.uuid4().hex
    xlsx_bytes = open(xlsx_path, "rb").read()

    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="debug_test.xlsx"\r\n'
        f"Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\r\n"
        f"\r\n"
    ).encode() + xlsx_bytes + f"\r\n--{boundary}--\r\n".encode()

    req = urllib.request.Request(
        "http://localhost:8000/api/excel-to-pdf",
        data=body,
        method="POST",
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
        import json
        result_json = json.loads(data)
        print(f"HTTP 200 OK: {result_json}")
        print("PASS")
except urllib.error.HTTPError as e:
    body = e.read().decode()
    print(f"HTTP {e.code}: {body}")
    print("FAIL")
except Exception as e:
    traceback.print_exc()
    print(f"FAIL: {e}")
