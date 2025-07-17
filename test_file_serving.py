#!/usr/bin/env python3
"""Test file serving logic"""

import os
import sys
sys.path.append('server')
from server.routes.pdf import router
from server.main import UPLOAD_DIR

def test_file_serving():
    """Test the file serving logic"""
    
    # Test cases
    test_cases = [
        "Mani dec 27.pdf",  # Original filename
        "8c0e6068-034e-4f91-b028-7a7adb1286d3_Mani dec 27.pdf",  # UUID prefixed
        "some-other-uuid_Mani dec 27.pdf",  # Different UUID prefixed
    ]
    
    print(f"UPLOAD_DIR: {UPLOAD_DIR}")
    print(f"Files in uploads directory:")
    for file in os.listdir(UPLOAD_DIR):
        print(f"  - {file}")
    
    print("\nTesting file serving logic:")
    
    for filename in test_cases:
        print(f"\n--- Testing: {filename} ---")
        
        file_path = os.path.join(UPLOAD_DIR, filename)
        print(f"Direct path check: {os.path.exists(file_path)}")
        
        if not os.path.exists(file_path):
            print("File not found directly, testing fallback strategies...")
            
            # Strategy 1: Try without UUID prefix
            parts = filename.split('_', 1)
            if len(parts) > 1:
                potential_filename = parts[1]
                potential_path = os.path.join(UPLOAD_DIR, potential_filename)
                print(f"  Strategy 1 - Without UUID: {potential_filename}")
                print(f"  Strategy 1 - Exists: {os.path.exists(potential_path)}")
                
                if os.path.exists(potential_path):
                    print(f"  ✅ Found file without UUID prefix: {potential_filename}")
                    continue
            
            # Strategy 2: Search for similar filenames
            base_name = filename.split('_', 1)[-1] if '_' in filename else filename
            name_without_ext = os.path.splitext(base_name)[0]
            
            print(f"  Strategy 2 - Searching for: {name_without_ext}")
            
            found = False
            for file in os.listdir(UPLOAD_DIR):
                if name_without_ext.lower() in file.lower() and file.endswith('.pdf'):
                    print(f"  ✅ Found similar file: {file}")
                    found = True
                    break
            
            if not found:
                print(f"  ❌ File not found after all attempts")
        else:
            print(f"✅ File found directly: {filename}")

if __name__ == "__main__":
    test_file_serving()
