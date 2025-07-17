import os
import sys
import subprocess

# Set environment
os.chdir(r'f:\HandlersPDF\server')
print(f"Working directory: {os.getcwd()}")

# Check if main.py exists
if os.path.exists('main.py'):
    print("✓ main.py found")
else:
    print("✗ main.py not found")
    sys.exit(1)

# Check if requirements.txt exists
if os.path.exists('requirements.txt'):
    print("✓ requirements.txt found")
else:
    print("✗ requirements.txt not found")

# Try to run the server directly
print("\nAttempting to start server...")
try:
    # Use subprocess to run the server
    result = subprocess.run([
        sys.executable, 
        'main.py'
    ], capture_output=True, text=True, timeout=10)
    
    print("STDOUT:", result.stdout)
    print("STDERR:", result.stderr)
    print("Return code:", result.returncode)
    
except subprocess.TimeoutExpired:
    print("Server started successfully (timeout after 10 seconds)")
except Exception as e:
    print(f"Error: {e}")

# Also try with uvicorn
print("\nTrying with uvicorn...")
try:
    result = subprocess.run([
        sys.executable, '-m', 'uvicorn',
        'main:app',
        '--host', '0.0.0.0',
        '--port', '8000'
    ], capture_output=True, text=True, timeout=10)
    
    print("STDOUT:", result.stdout)
    print("STDERR:", result.stderr)
    print("Return code:", result.returncode)
    
except subprocess.TimeoutExpired:
    print("Server started successfully with uvicorn (timeout after 10 seconds)")
except Exception as e:
    print(f"Error with uvicorn: {e}")
