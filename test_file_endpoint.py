#!/usr/bin/env python3
"""Test the file serving endpoint"""

import requests
import sys

def test_file_serving():
    base_url = "http://localhost:8000"
    
    # Test different filename patterns
    test_cases = [
        "Mani dec 27.pdf",  # Original file (exists)
        "8c0e6068-034e-4f91-b028-7a7adb1286d3_Mani dec 27.pdf",  # UUID prefixed (requested)
        "some-uuid_Mani dec 27.pdf",  # Different UUID prefix
    ]
    
    for filename in test_cases:
        print(f"\n--- Testing: {filename} ---")
        
        try:
            url = f"{base_url}/api/file?filename={filename}"
            print(f"URL: {url}")
            
            response = requests.get(url, timeout=10)
            print(f"Status: {response.status_code}")
            
            if response.status_code == 200:
                print(f"✅ SUCCESS: File served successfully")
                print(f"Content-Type: {response.headers.get('content-type', 'Not set')}")
                print(f"Content-Length: {response.headers.get('content-length', 'Not set')}")
            else:
                print(f"❌ FAILED: {response.status_code}")
                if response.text:
                    print(f"Error: {response.text}")
        
        except requests.exceptions.ConnectionError:
            print(f"❌ CONNECTION ERROR: Server not running on {base_url}")
            return False
        except requests.exceptions.Timeout:
            print(f"❌ TIMEOUT: Request timed out")
        except Exception as e:
            print(f"❌ ERROR: {str(e)}")
    
    return True

if __name__ == "__main__":
    print("Testing file serving endpoint...")
    test_file_serving()
