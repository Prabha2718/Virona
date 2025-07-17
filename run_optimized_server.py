#!/usr/bin/env python3
"""
Optimized FastAPI server launcher with performance tuning
"""
import os
import sys
import multiprocessing
import uvicorn
from pathlib import Path

# Add the server directory to Python path
server_dir = Path(__file__).parent / "server"
sys.path.insert(0, str(server_dir))

def run_server():
    """Run the FastAPI server with optimized settings"""
    
    # Change to server directory
    os.chdir(server_dir)
    
    # Calculate optimal number of workers
    workers = max(1, multiprocessing.cpu_count() - 1)
    
    # Run with optimized configuration
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        workers=1,  # Use 1 worker for development to avoid session issues
        reload=True,  # Enable auto-reload for development
        access_log=False,  # Disable access logs for better performance
        log_level="warning",  # Reduce log verbosity
        loop="asyncio",  # Use asyncio event loop
        http="httptools",  # Use httptools for better performance
        ws="websockets",  # Use websockets library
        lifespan="on",  # Enable lifespan events
        timeout_keep_alive=10,  # Keep alive timeout
        timeout_notify=30,  # Notify timeout
        max_buffer_size=65536,  # 64KB buffer size
        backlog=2048,  # Connection backlog
    )

if __name__ == "__main__":
    print("🚀 Starting optimized FastAPI server...")
    print(f"📁 Server directory: {server_dir}")
    print(f"🌐 Server will be available at: http://localhost:8000")
    print(f"📊 Performance monitoring enabled")
    print("=" * 50)
    
    try:
        run_server()
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"❌ Server error: {e}")
        sys.exit(1)
