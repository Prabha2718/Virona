#!/usr/bin/env python3
"""Test with real PDF file"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

import asyncio

async def test_real_pdf():
    try:
        # Test with a real PDF file
        pdf_path = "uploads/diva pad.pdf"
        
        if not os.path.exists(pdf_path):
            print(f"❌ PDF file not found: {pdf_path}")
            return
        
        with open(pdf_path, "rb") as f:
            pdf_content = f.read()
        
        print(f"📁 Testing with real PDF: {pdf_path} ({len(pdf_content)} bytes)")
        
        # Create a mock upload file
        class MockUploadFile:
            def __init__(self, content, filename):
                self.content = content
                self.filename = filename
            
            async def read(self):
                return self.content
        
        mock_file = MockUploadFile(pdf_content, "diva pad.pdf")
        
        # Import and test the upload function
        from routes.pdf import upload_pdf_openrouter
        
        print("🧪 Testing upload function with real PDF...")
        result = await upload_pdf_openrouter(mock_file)
        print(f"✅ Upload successful!")
        print(f"📋 Summary: {result.summary[:200]}...")
        
    except Exception as e:
        print(f"❌ Upload failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_real_pdf())
