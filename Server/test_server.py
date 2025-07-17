#!/usr/bin/env python3
"""Test script to verify server can start without conflicts"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from main import app
    print("✅ Server imports successful")
    
    # Test route counting
    routes = []
    for route in app.routes:
        if hasattr(route, 'path') and hasattr(route, 'methods'):
            routes.append(f"{list(route.methods)[0] if route.methods else 'GET'} {route.path}")
    
    print(f"✅ Found {len(routes)} routes")
    
    # Print all routes for debugging
    print("📋 All routes:")
    for route in sorted(routes):
        print(f"  {route}")
    
    # Check for duplicate routes
    upload_routes = [r for r in routes if '/upload' in r]
    print(f"📁 Upload routes: {upload_routes}")
    
    chat_routes = [r for r in routes if '/chat' in r]
    print(f"💬 Chat routes: {chat_routes}")
    
    file_routes = [r for r in routes if '/file' in r]
    print(f"📁 File routes: {file_routes}")
    
    if len(upload_routes) > 1:
        print("⚠️  Warning: Multiple upload routes detected")
    else:
        print("✅ Upload routes consolidated successfully")
    
    # Test import of route functions
    try:
        from routes.pdf import extract_pdf_text, get_pdf_summary, chat_about_pdf
        print("✅ PDF route functions imported successfully")
    except Exception as e:
        print(f"❌ Error importing PDF route functions: {e}")
    
    # Test environment variables
    from dotenv import load_dotenv
    load_dotenv()
    import os
    openrouter_key = os.getenv("OPENROUTER_API_KEY")
    if openrouter_key:
        print("✅ OPENROUTER_API_KEY found in environment")
    else:
        print("⚠️  OPENROUTER_API_KEY not found in environment")
    
    print("✅ Server validation complete")
    
except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
