"""Quick smoke test — all tool imports + basic functionality."""
import sys, os
# Change to the server directory so relative tool imports work
os.chdir(r"f:\HandlersPDF\server")

errors = []

def try_import(mod, names):
    try:
        m = __import__(mod, fromlist=names)
        for n in names:
            getattr(m, n)
        print(f"  ✅ {mod} ({', '.join(names)})")
    except Exception as e:
        print(f"  ❌ {mod}: {e}")
        errors.append((mod, str(e)))

print("\n=== Tool module imports ===")
try_import("tools.merge",      ["merge_pdfs"])
try_import("tools.split",      ["split_pdf"])
try_import("tools.compress",   ["compress_pdf"])
try_import("tools.convert",    ["pdf_to_word", "word_to_pdf"])
try_import("tools.rotate",     ["rotate_pdf"])
try_import("tools.images",     ["images_to_pdf", "pdf_to_images"])
try_import("tools.powerpoint", ["pptx_to_pdf", "pdf_to_pptx"])
try_import("tools.excel",      ["excel_to_pdf", "pdf_to_excel"])

print("\n=== Third-party packages ===")
for pkg in ["pypdf", "fitz", "img2pdf", "PIL", "pptx", "openpyxl", "pdf2docx", "fastapi", "uvicorn"]:
    try:
        __import__(pkg)
        print(f"  ✅ {pkg}")
    except ImportError as e:
        print(f"  ❌ {pkg}: {e}")
        errors.append((pkg, str(e)))

print("\n=== Functional test: merge_pdfs signature ===")
try:
    from tools.merge import merge_pdfs
    import inspect
    sig = inspect.signature(merge_pdfs)
    print(f"  ✅ merge_pdfs{sig}")
except Exception as e:
    print(f"  ❌ {e}")

print()
if errors:
    print(f"FAILED: {len(errors)} error(s)")
    for m, e in errors:
        print(f"  - {m}: {e}")
    sys.exit(1)
else:
    print("ALL CHECKS PASSED ✅")
