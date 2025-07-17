import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

print("Testing server startup...")

# Change to server directory
os.chdir(r'f:\HandlersPDF\server')

try:
    # Try to import and test basic functionality
    import main
    print("✅ Main module imported successfully")
    
    # Check if FastAPI app is created
    if hasattr(main, 'app'):
        print("✅ FastAPI app found")
        
        # Try to start the server
        import uvicorn
        print("✅ uvicorn imported successfully")
        
        print("🚀 Starting server on port 8000...")
        print("📍 Server directory:", os.getcwd())
        print("🌐 Server will be available at: http://localhost:8000")
        print("Press Ctrl+C to stop")
        
        # Start the server
        uvicorn.run(main.app, host="0.0.0.0", port=8000, reload=False)
        
    else:
        print("❌ FastAPI app not found in main module")
        
except ImportError as e:
    print(f"❌ Import error: {e}")
    print("Installing required packages...")
    import subprocess
    subprocess.run([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
    
except Exception as e:
    print(f"❌ Error starting server: {e}")
    import traceback
    traceback.print_exc()
