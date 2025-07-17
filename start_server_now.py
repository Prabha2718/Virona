#!/usr/bin/env python3
"""
Quick server startup script for HandlersPDF
"""
import os
import sys
import subprocess
from pathlib import Path

def start_server():
    """Start the HandlersPDF server"""
    print("🚀 Starting HandlersPDF Server...")
    
    # Change to server directory
    server_dir = Path(__file__).parent / "server"
    os.chdir(server_dir)
    
    print(f"📁 Working directory: {os.getcwd()}")
    
    # Check if Python is available
    try:
        result = subprocess.run([sys.executable, "--version"], 
                              capture_output=True, text=True)
        print(f"✅ Python version: {result.stdout.strip()}")
    except Exception as e:
        print(f"❌ Python check failed: {e}")
        return False
    
    # Check if main.py exists
    main_py = Path("main.py")
    if not main_py.exists():
        print(f"❌ main.py not found in {os.getcwd()}")
        return False
    
    print("✅ main.py found")
    
    # Start the server
    print("\n🌐 Starting server on http://localhost:8000")
    print("💡 Press Ctrl+C to stop the server")
    print("=" * 50)
    
    try:
        subprocess.run([sys.executable, "main.py"], check=True)
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"❌ Server error: {e}")
        return False
    
    return True

if __name__ == "__main__":
    success = start_server()
    if not success:
        input("Press Enter to exit...")
        sys.exit(1)
