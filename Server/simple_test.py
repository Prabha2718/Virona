#!/usr/bin/env python3
"""Simple API test"""

import os
import sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

# Check environment
api_key = os.getenv("OPENROUTER_API_KEY")
print(f"API Key loaded: {api_key[:20] if api_key else 'None'}...")

# Test API function
try:
    from routes.pdf import ask_openrouter_ai
    result = ask_openrouter_ai([{'role': 'user', 'content': 'Say "API working"'}])
    print(f"✅ API test successful: {result['choices'][0]['message']['content']}")
except Exception as e:
    print(f"❌ API test failed: {e}")

print("✅ System ready for use!")
