#!/usr/bin/env python3
"""Test file serving endpoint"""

import os
import sys
import urllib.parse

# Add server directory to path
server_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'server')
sys.path.insert(0, server_dir)

def test_file_access():
    """Test if files can be accessed correctly"""
    from pathlib import Path
    
    UPLOAD_DIR = Path(os.path.join(server_dir, "uploads"))
    print(f"Upload directory: {UPLOAD_DIR}")
    print(f"Directory exists: {UPLOAD_DIR.exists()}")
    
    if UPLOAD_DIR.exists():
        files = list(UPLOAD_DIR.iterdir())
        print(f"Found {len(files)} files:")
        for f in files[:10]:  # Show first 10 files
            print(f"  - {f.name} (exists: {f.exists()}, is_file: {f.is_file()})")
    
    # Test specific file
    test_filename = "diva pad.pdf"
    encoded_filename = urllib.parse.quote(test_filename)
    decoded_filename = urllib.parse.unquote(encoded_filename)
    
    print(f"\nTesting file: {test_filename}")
    print(f"Encoded: {encoded_filename}")
    print(f"Decoded: {decoded_filename}")
    
    file_path = UPLOAD_DIR / decoded_filename
    print(f"File path: {file_path}")
    print(f"File exists: {file_path.exists()}")
    
    if file_path.exists():
        print(f"File size: {file_path.stat().st_size} bytes")
        print("✅ File access test passed")
    else:
        print("❌ File access test failed")

if __name__ == "__main__":
    test_file_access()
