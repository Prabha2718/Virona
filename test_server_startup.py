import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Test imports
try:
    from dotenv import load_dotenv
    print("✓ python-dotenv imported successfully")
except ImportError as e:
    print(f"✗ python-dotenv import failed: {e}")

try:
    from fastapi import FastAPI
    print("✓ FastAPI imported successfully")
except ImportError as e:
    print(f"✗ FastAPI import failed: {e}")

try:
    import uvicorn
    print("✓ uvicorn imported successfully")
except ImportError as e:
    print(f"✗ uvicorn import failed: {e}")

try:
    from models import User, Base
    print("✓ Local models imported successfully")
except ImportError as e:
    print(f"✗ Local models import failed: {e}")

try:
    from db import SessionLocal, engine
    print("✓ Local db imported successfully")
except ImportError as e:
    print(f"✗ Local db import failed: {e}")

print("\nTesting server startup...")
try:
    # Change to server directory
    os.chdir(r'f:\HandlersPDF\server')
    
    # Import the app
    from main import app
    print("✓ Main app imported successfully")
    
    # Start uvicorn
    print("Starting uvicorn server...")
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")
    
except Exception as e:
    print(f"✗ Server startup failed: {e}")
    import traceback
    traceback.print_exc()
