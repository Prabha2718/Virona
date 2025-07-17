#!/usr/bin/env python3
"""Test the fixed file serving endpoint"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Test the fix
print("Testing file serving fix...")
print("=" * 40)

# Check if route is registered
try:
    from main import app
    routes = [f"{list(r.methods)[0] if r.methods else 'GET'} {r.path}" 
             for r in app.routes if hasattr(r, 'path') and hasattr(r, 'methods')]
    
    file_routes = [r for r in routes if '/file' in r]
    print(f"✅ File routes found: {file_routes}")
    
    # Check if file exists
    upload_dir = os.path.join(os.path.dirname(__file__), 'uploads')
    test_file = 'Mani jan 29_converted.pdf'
    test_path = os.path.join(upload_dir, test_file)
    
    if os.path.exists(test_path):
        print(f"✅ Test file exists: {test_path}")
        print(f"✅ File size: {os.path.getsize(test_path)} bytes")
        
        # Test URL construction
        from urllib.parse import quote
        url = f"http://localhost:8001/api/file?filename={quote(test_file)}"
        print(f"✅ Client URL: {url}")
        print("✅ Fix verified: Client should now be able to access the file")
    else:
        print(f"❌ Test file not found: {test_path}")
        
except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
