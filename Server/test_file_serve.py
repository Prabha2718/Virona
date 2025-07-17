#!/usr/bin/env python3
"""Test the file serving endpoint"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from routes.pdf import get_pdf_file, UPLOAD_DIR

print(f"📁 Current directory: {os.getcwd()}")
print(f"📁 UPLOAD_DIR: {UPLOAD_DIR}")
print(f"📁 UPLOAD_DIR exists: {os.path.exists(UPLOAD_DIR)}")

if os.path.exists(UPLOAD_DIR):
    files = os.listdir(UPLOAD_DIR)
    print(f"📁 Files in upload dir: {files[:5]}")
    
    # Test specific file
    test_file = "Mani jan 29_converted.pdf"
    if test_file in files:
        print(f"✅ {test_file} found in uploads")
        try:
            response = get_pdf_file(test_file)
            print(f"✅ File serving successful: {response}")
        except Exception as e:
            print(f"❌ File serving failed: {e}")
    else:
        print(f"❌ {test_file} not found in uploads")
else:
    print("❌ Upload directory does not exist")
