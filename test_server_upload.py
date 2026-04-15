#!/usr/bin/env python3
"""Start server and test upload functionality"""

import subprocess
import time
import requests
import os
import sys

# Add the current directory to the path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def start_server():
    """Start the backend server"""
    server_path = os.path.join(os.path.dirname(__file__), 'server', 'main.py')
    python_path = "F:/HandlersPDF/.venv/Scripts/python.exe"
    
    print(f"Starting server with: {python_path} {server_path}")
    
    # Start server in background
    process = subprocess.Popen([
        python_path, 
        server_path
    ], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    
    return process

def test_server():
    """Test if server is responding"""
    for i in range(10):  # Try for 10 seconds
        try:
            response = requests.get("http://localhost:8001/health", timeout=2)
            if response.status_code == 200:
                print(f"✅ Server is responding: {response.json()}")
                return True
        except:
            pass
        
        print(f"Waiting for server... ({i+1}/10)")
        time.sleep(1)
    
    print("❌ Server not responding after 10 seconds")
    return False

def test_upload():
    """Test upload with a sample file"""
    # Create a small test PDF
    test_content = b"%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n>>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000074 00000 n \n0000000120 00000 n \ntrailer\n<<\n/Size 4\n/Root 1 0 R\n>>\nstartxref\n179\n%%EOF"
    
    try:
        # Test upload
        files = {'file': ('test.pdf', test_content, 'application/pdf')}
        response = requests.post("http://localhost:8001/api/upload-fast", files=files, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Upload successful: {data}")
            return True
        else:
            print(f"❌ Upload failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Upload error: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Starting HandlersPDF Backend Test")
    print("=" * 50)
    
    # Start server
    server_process = start_server()
    
    try:
        # Test server
        if test_server():
            # Test upload
            test_upload()
        else:
            print("❌ Server test failed")
    
    finally:
        # Stop server
        print("\n🛑 Stopping server...")
        server_process.terminate()
        try:
            server_process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server_process.kill()
        print("Server stopped.")
