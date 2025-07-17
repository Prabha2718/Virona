import subprocess
import sys
import os
import time

def check_dependencies():
    """Check if required dependencies are installed"""
    print("Checking dependencies...")
    
    required_packages = [
        'fastapi',
        'uvicorn',
        'python-multipart',
        'python-dotenv',
        'aiofiles',
        'openai',
        'sqlalchemy',
        'PyMuPDF',
        'PyPDF2'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            __import__(package)
            print(f"✓ {package}")
        except ImportError:
            print(f"✗ {package} - MISSING")
            missing_packages.append(package)
    
    if missing_packages:
        print(f"\nMissing packages: {missing_packages}")
        print("Installing missing packages...")
        subprocess.run([sys.executable, '-m', 'pip', 'install'] + missing_packages)
    else:
        print("All dependencies are installed!")

def start_server():
    """Start the FastAPI server"""
    print("\n" + "="*50)
    print("Starting FastAPI server...")
    print("="*50)
    
    # Change to server directory
    server_dir = r'f:\HandlersPDF\server'
    os.chdir(server_dir)
    
    # Start the server
    try:
        subprocess.run([
            sys.executable, '-m', 'uvicorn', 
            'main:app', 
            '--host', '0.0.0.0', 
            '--port', '8000', 
            '--reload'
        ], check=True)
    except subprocess.CalledProcessError as e:
        print(f"Error starting server: {e}")
        return False
    
    return True

if __name__ == "__main__":
    check_dependencies()
    start_server()
