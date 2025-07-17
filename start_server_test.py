import subprocess
import sys
import os

# Change to server directory
os.chdir(r'f:\HandlersPDF\server')

# Start the server
try:
    print("Starting FastAPI server...")
    result = subprocess.run([sys.executable, 'main.py'], capture_output=True, text=True)
    print("STDOUT:", result.stdout)
    print("STDERR:", result.stderr)
    print("Return code:", result.returncode)
except Exception as e:
    print(f"Error starting server: {e}")
