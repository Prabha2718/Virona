#!/usr/bin/env python3
"""Start the server directly"""

import os
import sys

# Add current directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

print("🚀 Starting Handlers AI PDF Backend Server")
print("=" * 50)

# Check API key
api_key = os.getenv("OPENROUTER_API_KEY")
if api_key:
    print(f"✅ OpenRouter API Key: {api_key[:20]}...")
else:
    print("⚠️  OpenRouter API Key not found")

# Start server
try:
    import uvicorn
    from main import app
    
    print("✅ Starting server on http://localhost:8000")
    print("✅ Press Ctrl+C to stop")
    print("=" * 50)
    
    uvicorn.run(app, host="0.0.0.0", port=8000)
    
except KeyboardInterrupt:
    print("\n👋 Server stopped by user")
except Exception as e:
    print(f"❌ Error starting server: {e}")
    import traceback
    traceback.print_exc()
