#!/usr/bin/env python3
import os
import sys

# Set the working directory to the server folder
server_path = os.path.join(os.path.dirname(__file__), 'server')
os.chdir(server_path)

# Add the server directory to Python path
sys.path.insert(0, server_path)

print(f"Working directory: {os.getcwd()}")
print(f"Python path: {sys.path[0]}")

# Try to import and run the server
try:
    print("Importing FastAPI...")
    import uvicorn
    from main import app
    
    print("Starting server on http://localhost:8000...")
    uvicorn.run(app, host="127.0.0.1", port=8000, reload=True)
    
except ImportError as e:
    print(f"Import error: {e}")
    print("Please install the required dependencies:")
    print("pip install -r requirements.txt")
except Exception as e:
    print(f"Error starting server: {e}")
    import traceback
    traceback.print_exc()
