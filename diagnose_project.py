#!/usr/bin/env python3
"""Comprehensive HandlersPDF Project Diagnostic"""

import os
import sys
import subprocess
import json
import time
from pathlib import Path

def run_command(cmd, timeout=10):
    """Run a command and return output"""
    try:
        result = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=timeout)
        return result.returncode == 0, result.stdout, result.stderr
    except subprocess.TimeoutExpired:
        return False, "", "Command timed out"
    except Exception as e:
        return False, "", str(e)

def check_python():
    """Check Python installation"""
    print("=== Python Check ===")
    success, stdout, stderr = run_command("python --version")
    if success:
        print(f"✅ Python: {stdout.strip()}")
        return True
    else:
        print(f"❌ Python not found: {stderr}")
        return False

def check_node():
    """Check Node.js installation"""
    print("=== Node.js Check ===")
    success, stdout, stderr = run_command("node --version")
    if success:
        print(f"✅ Node.js: {stdout.strip()}")
        success2, stdout2, stderr2 = run_command("npm --version")
        if success2:
            print(f"✅ npm: {stdout2.strip()}")
        return True
    else:
        print(f"❌ Node.js not found: {stderr}")
        return False

def check_packages():
    """Check required Python packages"""
    print("=== Python Packages Check ===")
    packages = ['fastapi', 'uvicorn', 'python-multipart']
    all_good = True
    
    for package in packages:
        success, stdout, stderr = run_command(f"python -c \"import {package.replace('-', '_')}; print('{package} OK')\"")
        if success:
            print(f"✅ {package}: OK")
        else:
            print(f"❌ {package}: Missing")
            all_good = False
    
    return all_good

def check_ports():
    """Check if required ports are in use"""
    print("=== Port Check ===")
    ports = [3000, 8001]
    
    for port in ports:
        success, stdout, stderr = run_command(f"netstat -ano | findstr :{port}")
        if success and stdout.strip():
            print(f"🔶 Port {port}: In use")
            print(f"   {stdout.strip()}")
        else:
            print(f"✅ Port {port}: Available")

def check_file_structure():
    """Check project file structure"""
    print("=== File Structure Check ===")
    
    required_files = [
        'server/main.py',
        'server/requirements.txt',
        'client/package.json',
        'client/src/App.jsx',
        'client/src/components/FileUploader.jsx'
    ]
    
    missing_files = []
    
    for file_path in required_files:
        if Path(file_path).exists():
            print(f"✅ {file_path}: Exists")
        else:
            print(f"❌ {file_path}: Missing")
            missing_files.append(file_path)
    
    # Check uploads directory
    uploads_dir = Path('server/uploads')
    if uploads_dir.exists():
        pdf_count = len(list(uploads_dir.glob('*.pdf')))
        print(f"✅ uploads directory: {pdf_count} PDF files")
    else:
        print("❌ uploads directory: Missing")
        missing_files.append('server/uploads')
    
    return len(missing_files) == 0

def test_backend_manual():
    """Test backend server manually"""
    print("=== Backend Manual Test ===")
    
    # Try to import and run basic FastAPI
    try:
        os.chdir('server')
        success, stdout, stderr = run_command("python -c \"from main import app; print('FastAPI app imported successfully')\"", timeout=5)
        if success:
            print("✅ FastAPI app can be imported")
        else:
            print(f"❌ FastAPI app import failed: {stderr}")
            
        # Test standalone server
        print("Testing standalone server...")
        os.chdir('..')
        success, stdout, stderr = run_command("python test_server_standalone.py &", timeout=2)
        
    except Exception as e:
        print(f"❌ Backend test failed: {e}")
    finally:
        try:
            os.chdir('..')
        except:
            pass

def create_minimal_test():
    """Create minimal test files"""
    print("=== Creating Minimal Test ===")
    
    # Create minimal server test
    minimal_server = '''
from fastapi import FastAPI
import uvicorn

app = FastAPI()

@app.get("/")
def root():
    return {"status": "ok", "message": "Minimal server working"}

@app.get("/health")
def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
'''
    
    with open('minimal_server.py', 'w') as f:
        f.write(minimal_server)
    
    print("✅ Created minimal_server.py")
    
    # Create test HTML
    test_html = '''
<!DOCTYPE html>
<html>
<head><title>Backend Test</title></head>
<body>
    <h1>Backend Connection Test</h1>
    <div id="result">Testing...</div>
    <script>
        fetch('http://localhost:8001/health')
            .then(r => r.json())
            .then(data => {
                document.getElementById('result').innerHTML = 
                    '<span style="color:green">✅ Backend connected: ' + JSON.stringify(data) + '</span>';
            })
            .catch(e => {
                document.getElementById('result').innerHTML = 
                    '<span style="color:red">❌ Backend failed: ' + e.message + '</span>';
            });
    </script>
</body>
</html>
'''
    
    with open('backend_test.html', 'w') as f:
        f.write(test_html)
    
    print("✅ Created backend_test.html")

def main():
    print("🔍 HandlersPDF Project Diagnostic")
    print("=" * 50)
    
    # Change to project directory
    project_dir = Path(__file__).parent
    os.chdir(project_dir)
    print(f"📁 Working directory: {os.getcwd()}")
    print()
    
    # Run all checks
    checks = [
        check_python,
        check_node,
        check_packages,
        check_file_structure,
        check_ports
    ]
    
    results = []
    for check in checks:
        try:
            result = check()
            results.append(result)
            print()
        except Exception as e:
            print(f"❌ Check failed: {e}")
            results.append(False)
            print()
    
    # Summary
    print("=" * 50)
    print("📊 DIAGNOSTIC SUMMARY")
    print("=" * 50)
    
    if all(results):
        print("✅ All checks passed!")
        print("\n💡 If you're still having issues:")
        print("1. Run: python test_server_standalone.py")
        print("2. In another terminal: cd client && npm start")
        print("3. Open: http://localhost:3000")
    else:
        print("❌ Some checks failed. Fix the issues above.")
        print("\n💡 Quick fixes:")
        print("- Install Python packages: pip install fastapi uvicorn python-multipart")
        print("- Install Node packages: cd client && npm install")
        
    create_minimal_test()
    
    print("\n🔧 Test files created:")
    print("- minimal_server.py (run with: python minimal_server.py)")
    print("- backend_test.html (open in browser)")

if __name__ == "__main__":
    main()
