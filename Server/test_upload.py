#!/usr/bin/env python3
"""Test the upload function directly"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

import asyncio
from fastapi import UploadFile
from io import BytesIO

# Use a real PDF file from uploads directory
real_pdf_path = os.path.join(os.path.dirname(__file__), 'uploads', '10099654496204004.pdf')
with open(real_pdf_path, 'rb') as f:
    pdf_content = f.read()

async def test_upload():
    try:
        # Create a mock upload file
        class MockUploadFile:
            def __init__(self, content, filename):
                self.content = content
                self.filename = filename
            
            async def read(self):
                return self.content
        
        mock_file = MockUploadFile(pdf_content, "test.pdf")
        
        # Import and test the upload function
        from routes.pdf import upload_pdf_openrouter
        
        print("🧪 Testing upload function...")
        result = await upload_pdf_openrouter(mock_file)
        print(f"✅ Upload successful: {result}")
        
    except Exception as e:
        print(f"❌ Upload failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_upload())
