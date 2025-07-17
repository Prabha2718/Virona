#!/usr/bin/env python3
import os
import json
from pathlib import Path

# Check what files exist in uploads directory
upload_dir = Path("f:/HandlersPDF/server/uploads")
print("Files in uploads directory:")
for file in upload_dir.glob("*.pdf"):
    print(f"  {file.name}")

print("\nLooking for files containing 'b2525ec5-1918-498b-82ed-27901fbb6ca9':")
for file in upload_dir.glob("*b2525ec5-1918-498b-82ed-27901fbb6ca9*"):
    print(f"  {file.name}")

print("\nLooking for files containing 'b6c3176f-44f8-44f8-a56f-00891bd9027a':")
for file in upload_dir.glob("*b6c3176f-44f8-44f8-a56f-00891bd9027a*"):
    print(f"  {file.name}")
