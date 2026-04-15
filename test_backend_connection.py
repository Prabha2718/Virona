#!/usr/bin/env python3
"""Test backend connectivity"""

import requests
import time

def test_backend():
    """Test if backend is responding"""
    url = "http://localhost:8001/health"
    
    print("Testing backend connection...")
    
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            print(f"✅ Backend is responding: {response.json()}")
            return True
        else:
            print(f"❌ Backend returned status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Backend is not running (Connection refused)")
        return False
    except requests.exceptions.Timeout:
        print("❌ Backend is not responding (Timeout)")
        return False
    except Exception as e:
        print(f"❌ Error testing backend: {e}")
        return False

def test_file_endpoint():
    """Test file listing endpoint"""
    url = "http://localhost:8001/api/files"
    
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            files = response.json()
            print(f"✅ File endpoint working: {len(files)} files found")
            return True
        else:
            print(f"❌ File endpoint returned status {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error testing file endpoint: {e}")
        return False

if __name__ == "__main__":
    print("=== Backend Connection Test ===")
    
    # Test multiple times with delay
    for i in range(3):
        print(f"\nAttempt {i+1}/3:")
        
        if test_backend():
            test_file_endpoint()
            break
        else:
            if i < 2:
                print("Waiting 2 seconds before retry...")
                time.sleep(2)
    
    print("\nTest completed.")
