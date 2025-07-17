#!/usr/bin/env python3
"""Simple test to debug the upload endpoint"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

# Test imports
try:
    from routes.pdf import extract_pdf_text
    print("✅ extract_pdf_text imported successfully")
except Exception as e:
    print(f"❌ Error importing extract_pdf_text: {e}")
    import traceback
    traceback.print_exc()

try:
    from routes.pdf import get_pdf_summary
    print("✅ get_pdf_summary imported successfully")
except Exception as e:
    print(f"❌ Error importing get_pdf_summary: {e}")
    import traceback
    traceback.print_exc()

# Test environment variables
openrouter_key = os.getenv("OPENROUTER_API_KEY")
if openrouter_key:
    print(f"✅ OPENROUTER_API_KEY found: {openrouter_key[:10]}...")
else:
    print("❌ OPENROUTER_API_KEY not found")

# Test simple PDF text extraction
try:
    sample_pdf_bytes = b"sample pdf content"
    # This should fail gracefully
    result = extract_pdf_text(sample_pdf_bytes)
    print(f"✅ PDF text extraction test: {result[:50]}...")
except Exception as e:
    print(f"⚠️  PDF text extraction failed (expected): {e}")

print("✅ Debug test complete")
