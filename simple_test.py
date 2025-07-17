import os
import sys
sys.path.insert(0, 'server')

# Test the file serving logic directly by importing the route
from pathlib import Path

# Simulate the UPLOAD_DIR from main.py
UPLOAD_DIR = Path(os.path.join('server', 'uploads'))
print(f'UPLOAD_DIR: {UPLOAD_DIR}')
print(f'UPLOAD_DIR type: {type(UPLOAD_DIR)}')
print(f'UPLOAD_DIR exists: {os.path.exists(UPLOAD_DIR)}')

# Test the actual route function
try:
    from routes.pdf import get_pdf_file
    
    # Test with the problematic filename
    test_filename = '8c0e6068-034e-4f91-b028-7a7adb1286d3_Mani dec 27.pdf'
    print(f'\nTesting route function with: {test_filename}')
    
    try:
        result = get_pdf_file(test_filename)
        print(f'✅ Route function succeeded!')
        print(f'Result type: {type(result)}')
    except Exception as e:
        print(f'❌ Route function failed: {e}')
        
except ImportError as e:
    print(f'❌ Import failed: {e}')
    
    # Fallback to manual testing
    print('\n--- Manual fallback logic test ---')
    
    filename = '8c0e6068-034e-4f91-b028-7a7adb1286d3_Mani dec 27.pdf'
    print(f'Testing filename: {filename}')
    
    # Convert Path to string for os.path.join compatibility
    upload_dir_str = str(UPLOAD_DIR)
    file_path = os.path.join(upload_dir_str, filename)
    print(f'Full file path: {file_path}')
    print(f'File exists: {os.path.exists(file_path)}')
    
    # If file doesn't exist, try fallback strategies
    if not os.path.exists(file_path):
        found_file = None
        
        # Strategy 1: Try without UUID prefix
        parts = filename.split('_', 1)
        if len(parts) > 1:
            potential_filename = parts[1]
            potential_path = os.path.join(upload_dir_str, potential_filename)
            print(f'Strategy 1 - Without UUID: {potential_filename}')
            print(f'Strategy 1 - Path: {potential_path}')
            print(f'Strategy 1 - Exists: {os.path.exists(potential_path)}')
            
            if os.path.exists(potential_path):
                print(f'✅ Found file without UUID prefix: {potential_filename}')
                found_file = potential_path
        
        # Strategy 2: Search for similar filenames
        if not found_file:
            base_name = filename.split('_', 1)[-1] if '_' in filename else filename
            name_without_ext = os.path.splitext(base_name)[0]
            
            print(f'Strategy 2 - Searching for: {name_without_ext}')
            
            for file in os.listdir(upload_dir_str):
                if name_without_ext.lower() in file.lower() and file.endswith('.pdf'):
                    found_file = os.path.join(upload_dir_str, file)
                    print(f'✅ Found similar file: {file}')
                    break
        
        if found_file:
            print(f'✅ File serving would succeed with: {found_file}')
        else:
            print(f'❌ File serving would fail - file not found')
    else:
        print(f'✅ File exists directly: {file_path}')
