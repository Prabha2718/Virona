#!/usr/bin/env python3
"""Test OpenRouter API key and connection"""

import os
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1/chat/completions"

print("OpenRouter API Key Test")
print("=" * 40)

if not OPENROUTER_API_KEY:
    print("❌ No OPENROUTER_API_KEY found in environment")
    exit(1)

print(f"✅ API Key loaded: {OPENROUTER_API_KEY[:10]}...")
print(f"✅ API Key length: {len(OPENROUTER_API_KEY)}")

# Check if it's a valid format
if OPENROUTER_API_KEY.startswith("sk-or-"):
    print("✅ API Key has correct OpenRouter format")
elif OPENROUTER_API_KEY.startswith("sk-"):
    print("⚠️  API Key looks like OpenAI format, not OpenRouter")
    print("💡 OpenRouter keys should start with 'sk-or-'")
else:
    print("❌ API Key format is not recognized")

# Test a simple request
print("\nTesting API connection...")
headers = {
    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
    "Content-Type": "application/json",
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "PDF Chat Assistant"
}

test_data = {
    "model": "tngtech/deepseek-r1t2-chimera:free",
    "messages": [{"role": "user", "content": "Hello"}],
    "max_tokens": 10
}

try:
    print(f"🌐 Sending test request to: {OPENROUTER_BASE_URL}")
    response = requests.post(
        OPENROUTER_BASE_URL,
        headers=headers,
        json=test_data,
        timeout=10
    )
    
    print(f"📡 Response status: {response.status_code}")
    
    if response.status_code == 200:
        print("✅ API connection successful!")
        result = response.json()
        if "choices" in result:
            print(f"✅ Response: {result['choices'][0]['message']['content']}")
    else:
        print(f"❌ API request failed: {response.status_code}")
        print(f"❌ Response: {response.text}")
        
        if response.status_code == 401:
            print("\n💡 Suggestions:")
            print("1. Check if your OpenRouter API key is valid")
            print("2. Get a new API key from https://openrouter.ai/keys")
            print("3. Make sure the key starts with 'sk-or-'")
            print("4. Update the .env file with the correct key")
            
except Exception as e:
    print(f"❌ Connection error: {e}")
    print("\n💡 Check your internet connection and try again")
