#!/usr/bin/env python3
"""Direct test of server startup"""

import os
import sys
import traceback

# Add server directory to path
server_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'server')
sys.path.insert(0, server_dir)

def test_imports():
    """Test if all imports work"""
    try:
        print("Testing imports...")
        from dotenv import load_dotenv
        print("✓ dotenv imported")
        
        from fastapi import FastAPI
        print("✓ fastapi imported")
        
        from models import User, Base
        print("✓ models imported")
        
        from db import SessionLocal, engine
        print("✓ db imported")
        
        return True
    except Exception as e:
        print(f"✗ Import error: {e}")
        traceback.print_exc()
        return False

def test_server_creation():
    """Test if we can create the FastAPI app"""
    try:
        print("\nTesting server creation...")
        os.chdir(server_dir)
        
        # Import main module
        import main
        print("✓ main.py imported successfully")
        
        # Check if app exists
        if hasattr(main, 'app'):
            print("✓ FastAPI app created")
            return main.app
        else:
            print("✗ No app found in main module")
            return None
            
    except Exception as e:
        print(f"✗ Server creation error: {e}")
        traceback.print_exc()
        return None

def test_server_start():
    """Test starting the server"""
    try:
        print("\nTesting server startup...")
        import uvicorn
        
        app = test_server_creation()
        if app:
            print("Starting server on port 8001...")
            uvicorn.run(app, host="0.0.0.0", port=8001, log_level="info")
        else:
            print("✗ Cannot start server - app creation failed")
            
    except Exception as e:
        print(f"✗ Server start error: {e}")
        traceback.print_exc()

if __name__ == "__main__":
    print("=== HandlersPDF Server Test ===")
    
    if test_imports():
        test_server_start()
    else:
        print("✗ Cannot proceed - import failures")
