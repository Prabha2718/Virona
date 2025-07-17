#!/usr/bin/env python3
"""List all routes in the FastAPI app"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from main import app

print("All routes in the FastAPI app:")
print("=" * 40)

routes = []
for route in app.routes:
    if hasattr(route, 'path') and hasattr(route, 'methods'):
        method = list(route.methods)[0] if route.methods else 'GET'
        routes.append(f"{method} {route.path}")

for route in sorted(routes):
    print(route)

print(f"\nTotal routes: {len(routes)}")

# Specifically look for file routes
file_routes = [r for r in routes if '/file' in r]
print(f"\nFile routes: {file_routes}")

# Test file existence
import os
upload_dir = os.path.join(os.path.dirname(__file__), 'uploads')
test_file = 'Mani jan 29_converted.pdf'
test_path = os.path.join(upload_dir, test_file)
print(f"\nTest file path: {test_path}")
print(f"Test file exists: {os.path.exists(test_path)}")

if os.path.exists(test_path):
    print(f"File size: {os.path.getsize(test_path)} bytes")
