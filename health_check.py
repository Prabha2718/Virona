#!/usr/bin/env python3
"""Simple health check for the backend server"""

import requests
import sys

def check_backend():
    """Check if backend is responding"""
    try:
        print("🔍 Checking backend health...")
        response = requests.get("http://localhost:8001/health", timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Backend is healthy: {data}")
            return True
        else:
            print(f"❌ Backend returned status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Backend is not running - Connection refused")
        print("💡 Solution: Run START_SERVER_VENV.bat to start the server")
        return False
    except Exception as e:
        print(f"❌ Error checking backend: {e}")
        return False

def check_files():
    """Check files endpoint"""
    try:
        print("\n🔍 Checking files endpoint...")
        response = requests.get("http://localhost:8001/api/files", timeout=5)
        
        if response.status_code == 200:
            files = response.json()
            print(f"✅ Files endpoint working: {len(files)} files found")
            for file in files[:3]:  # Show first 3 files
                print(f"   - {file['filename']} ({file['size']} bytes)")
            return True
        else:
            print(f"❌ Files endpoint failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error checking files: {e}")
        return False

if __name__ == "__main__":
    print("🏥 HandlersPDF Backend Health Check")
    print("=" * 40)
    
    backend_ok = check_backend()
    
    if backend_ok:
        files_ok = check_files()
        if files_ok:
            print("\n🎉 All checks passed! Backend is ready for uploads.")
        else:
            print("\n⚠️  Backend is running but files endpoint has issues.")
    else:
        print("\n❌ Backend is not running. Please start it first.")
        print("\n🚀 To start the backend:")
        print("   1. Double-click START_SERVER_VENV.bat")
        print("   2. Wait for 'Server will be available at: http://localhost:8001'")
        print("   3. Run this script again")
    
    print("\n" + "=" * 40)
