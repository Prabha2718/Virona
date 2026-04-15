#!/usr/bin/env python3
"""
Robust server launcher with auto-restart capability
"""
import os
import sys
import time
import subprocess
import signal
from pathlib import Path

# Configuration
SERVER_DIR = Path(__file__).parent / "server"
VENV_PYTHON = Path(__file__).parent / ".venv" / "Scripts" / "python.exe"
HOST = "0.0.0.0"
PORT = 8000
MAX_RESTART_ATTEMPTS = 5
RESTART_DELAY = 2  # seconds

class ServerLauncher:
    def __init__(self):
        self.process = None
        self.restart_count = 0
        self.should_run = True
        
    def setup_signal_handlers(self):
        """Setup signal handlers for graceful shutdown"""
        signal.signal(signal.SIGINT, self.signal_handler)
        signal.signal(signal.SIGTERM, self.signal_handler)
        
    def signal_handler(self, signum, frame):
        """Handle shutdown signals"""
        print(f"\n🛑 Received signal {signum}, shutting down gracefully...")
        self.should_run = False
        self.stop_server()
        sys.exit(0)
        
    def check_dependencies(self):
        """Check if all dependencies are available"""
        if not VENV_PYTHON.exists():
            print(f"❌ Python virtual environment not found: {VENV_PYTHON}")
            print("Please run: python -m venv .venv")
            print("Then: .venv\\Scripts\\pip install -r server\\requirements.txt")
            return False
            
        if not SERVER_DIR.exists():
            print(f"❌ Server directory not found: {SERVER_DIR}")
            return False
            
        main_py = SERVER_DIR / "main.py"
        if not main_py.exists():
            print(f"❌ Main server file not found: {main_py}")
            return False
            
        return True
        
    def start_server(self):
        """Start the FastAPI server"""
        try:
            print(f"🚀 Starting FastAPI server...")
            print(f"   Python: {VENV_PYTHON}")
            print(f"   Directory: {SERVER_DIR}")
            print(f"   Host: {HOST}:{PORT}")
            print(f"   Restart count: {self.restart_count}")
            
            # Change to server directory
            os.chdir(SERVER_DIR)
            
            # Start uvicorn
            cmd = [
                str(VENV_PYTHON), "-m", "uvicorn", 
                "main:app", 
                "--host", HOST, 
                "--port", str(PORT),
                "--reload"
            ]
            
            self.process = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                universal_newlines=True,
                bufsize=1
            )
            
            print(f"✅ Server started with PID: {self.process.pid}")
            return True
            
        except Exception as e:
            print(f"❌ Failed to start server: {e}")
            return False
            
    def stop_server(self):
        """Stop the server gracefully"""
        if self.process:
            try:
                print("🛑 Stopping server...")
                self.process.terminate()
                self.process.wait(timeout=5)
                print("✅ Server stopped gracefully")
            except subprocess.TimeoutExpired:
                print("⚠️ Server didn't stop gracefully, killing...")
                self.process.kill()
                self.process.wait()
            except Exception as e:
                print(f"❌ Error stopping server: {e}")
            finally:
                self.process = None
                
    def monitor_server(self):
        """Monitor server output and detect crashes"""
        if not self.process:
            return False
            
        try:
            # Check if process is still running
            exit_code = self.process.poll()
            if exit_code is not None:
                print(f"💥 Server crashed with exit code: {exit_code}")
                return False
                
            return True
            
        except Exception as e:
            print(f"❌ Error monitoring server: {e}")
            return False
            
    def run(self):
        """Main run loop with auto-restart"""
        self.setup_signal_handlers()
        
        if not self.check_dependencies():
            return False
            
        print("🔥 HandlersPDF Server Launcher")
        print("=" * 50)
        
        while self.should_run and self.restart_count < MAX_RESTART_ATTEMPTS:
            if self.start_server():
                # Monitor the server
                while self.should_run:
                    if not self.monitor_server():
                        break
                    time.sleep(1)
                    
                if self.should_run:  # Only restart if we should keep running
                    self.restart_count += 1
                    print(f"⏳ Restarting in {RESTART_DELAY} seconds...")
                    time.sleep(RESTART_DELAY)
            else:
                break
                
        if self.restart_count >= MAX_RESTART_ATTEMPTS:
            print(f"❌ Max restart attempts ({MAX_RESTART_ATTEMPTS}) reached. Giving up.")
            
        self.stop_server()
        return True

if __name__ == "__main__":
    launcher = ServerLauncher()
    launcher.run()
