# OpenRouter API Key Setup Guide

## Issue Resolution
The 401 authentication error occurs because the OpenRouter API key is not properly configured.

## Steps to Fix

### 1. Get an OpenRouter API Key
1. Visit https://openrouter.ai/keys
2. Sign up or log in to your OpenRouter account
3. Create a new API key
4. Copy the API key (it should start with `sk-or-`)

### 2. Update the .env File
1. Open `f:\HandlersPDF\server\.env`
2. Replace `YOUR_OPENROUTER_API_KEY_HERE` with your actual API key
3. Example:
   ```
   OPENROUTER_API_KEY=sk-or-v1-abcdef123456789...
   ```

### 3. Verify the Setup
Run the test script to verify your API key:
```bash
cd f:\HandlersPDF\server
python test_openrouter.py
```

## Current Status
- ❌ API Key: Invalid (placeholder or wrong format)
- ✅ PDF File Serving: Fixed (now uses `/api/file` endpoint)
- ✅ Server Port: Updated to 8001

## Alternative: Use DeepSeek Directly
If you prefer to use DeepSeek directly instead of OpenRouter, you can:
1. Get a DeepSeek API key from https://platform.deepseek.com/
2. Update the routes to use the DeepSeek API directly
3. Use the existing OPENAI_API_KEY configuration

## Next Steps
1. Get your OpenRouter API key
2. Update the .env file
3. Restart the server
4. Test the PDF upload and chat functionality

The improved error handling will now show clearer messages if the API key is missing or invalid.
