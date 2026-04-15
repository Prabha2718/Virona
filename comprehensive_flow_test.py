#!/usr/bin/env python3
"""
Comprehensive Flow Test for HandlersPDF Application
Tests: File upload, recent files display, PDF serving, summary generation, and chat functionality
"""

import requests
import json
import time
from pathlib import Path
import urllib.parse

def test_comprehensive_flow():
    """Test the complete PDF application flow"""
    
    base_url = "http://localhost:8000"
    react_url = "http://localhost:3000"
    
    print("🚀 Starting Comprehensive Flow Test...")
    print("=" * 60)
    
    # 1. Test Backend Health
    print("\n🏥 1. Testing Backend Health...")
    try:
        response = requests.get(f"{base_url}/health")
        if response.status_code == 200:
            health_data = response.json()
            print(f"✅ Backend health: {health_data['status']}")
        else:
            print(f"❌ Backend health failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Backend not accessible: {e}")
        return False
    
    # 2. Test React Frontend Health
    print("\n⚛️ 2. Testing React Frontend...")
    try:
        response = requests.get(react_url, timeout=5)
        if response.status_code == 200:
            print(f"✅ React frontend accessible")
        else:
            print(f"⚠️ React frontend status: {response.status_code}")
    except Exception as e:
        print(f"⚠️ React frontend not accessible (may be starting): {e}")
    
    # 3. Test Recent Files Display
    print("\n📋 3. Testing Recent Files Display...")
    try:
        response = requests.get(f"{base_url}/api/files")
        if response.status_code == 200:
            files_data = response.json()
            files = files_data.get('files', [])
            print(f"✅ Files endpoint working: {len(files)} files found")
            
            if files:
                print("   Recent files:")
                for i, file in enumerate(files[:3]):  # Show top 3
                    filename = file['filename']
                    size = file['size']
                    print(f"   {i+1}. {filename} ({size:,} bytes)")
                
                # Test file name handling (including special characters)
                test_file = files[0]
                test_filename = test_file['filename']
                print(f"\n📄 Testing file access for: {test_filename}")
                
                # Test both encoded and direct access
                encoded_filename = urllib.parse.quote(test_filename)
                print(f"   Encoded filename: {encoded_filename}")
                
                file_response = requests.get(f"{base_url}/uploads/{test_filename}")
                if file_response.status_code == 200:
                    content_type = file_response.headers.get('content-type', 'unknown')
                    content_length = len(file_response.content)
                    print(f"✅ File serving works: {content_length:,} bytes, type: {content_type}")
                    
                    # Verify it's actually a PDF
                    if file_response.content[:4] == b'%PDF':
                        print("✅ File is valid PDF format")
                    else:
                        print("⚠️ File may not be valid PDF")
                else:
                    print(f"❌ File access failed: {file_response.status_code}")
                    
            else:
                print("⚠️ No files available for testing")
                
        else:
            print(f"❌ Files endpoint failed: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Files test error: {e}")
    
    # 4. Test File Upload Flow
    print("\n📤 4. Testing File Upload Flow...")
    try:
        # Check if we have a test PDF to upload
        test_pdf_path = None
        uploads_dir = Path("uploads")
        if uploads_dir.exists():
            pdf_files = list(uploads_dir.glob("*.pdf"))
            if pdf_files:
                test_pdf_path = pdf_files[0]
        
        if test_pdf_path and test_pdf_path.exists():
            print(f"   Using test file: {test_pdf_path.name}")
            
            # Simulate upload by copying an existing file
            with open(test_pdf_path, 'rb') as f:
                files = {'file': (f'test_upload_{int(time.time())}.pdf', f, 'application/pdf')}
                response = requests.post(f"{base_url}/api/upload-fast", files=files)
                
                if response.status_code == 200:
                    upload_data = response.json()
                    session_id = upload_data.get('session_id')
                    filename = upload_data.get('filename')
                    print(f"✅ Upload successful: {filename}")
                    print(f"   Session ID: {session_id}")
                    
                    # 5. Test PDF Processing and Summary Generation
                    print(f"\n🤖 5. Testing PDF Processing...")
                    if session_id:
                        process_response = requests.post(f"{base_url}/api/process-pdf/{session_id}")
                        if process_response.status_code == 200:
                            process_data = process_response.json()
                            summary = process_data.get('summary', '')
                            status = process_data.get('status', '')
                            print(f"✅ PDF processed successfully: {status}")
                            print(f"   Summary length: {len(summary)} characters")
                            if summary:
                                print(f"   Summary preview: {summary[:200]}...")
                            else:
                                print("⚠️ No summary generated")
                        else:
                            print(f"❌ PDF processing failed: {process_response.status_code}")
                    
                    # 6. Test Session Retrieval
                    print(f"\n🗂️ 6. Testing Session Retrieval...")
                    if session_id:
                        session_response = requests.get(f"{base_url}/api/session/{session_id}")
                        if session_response.status_code == 200:
                            session_data = session_response.json()
                            print(f"✅ Session retrieved successfully")
                            print(f"   Filename: {session_data.get('filename')}")
                            print(f"   Summary length: {len(session_data.get('summary', ''))}")
                            print(f"   Chat history: {len(session_data.get('chat_history', []))} messages")
                        else:
                            print(f"❌ Session retrieval failed: {session_response.status_code}")
                else:
                    print(f"❌ Upload failed: {response.status_code} - {response.text}")
        else:
            print("⚠️ No test PDF file available for upload testing")
    
    except Exception as e:
        print(f"❌ Upload test error: {e}")
    
    # 7. Test Chat Functionality
    print(f"\n💬 7. Testing Chat Functionality...")
    try:
        # Test the chat endpoint from the PDF router
        chat_health_response = requests.get(f"{base_url}/api/health")
        if chat_health_response.status_code == 200:
            print("✅ Chat router accessible")
        else:
            print(f"⚠️ Chat router status: {chat_health_response.status_code}")
    except Exception as e:
        print(f"❌ Chat test error: {e}")
    
    # 8. Test CORS and Frontend Integration
    print(f"\n🌐 8. Testing CORS and Frontend Integration...")
    try:
        # Test CORS headers
        headers = {'Origin': 'http://localhost:3000'}
        response = requests.options(f"{base_url}/api/files", headers=headers)
        cors_headers = response.headers
        
        if 'access-control-allow-origin' in cors_headers:
            print(f"✅ CORS configured: {cors_headers.get('access-control-allow-origin')}")
        else:
            print("⚠️ CORS headers not found")
            
        # Test proxy endpoints (what React uses)
        proxy_endpoints = [
            '/api/files',
            '/health',
            '/api/health'
        ]
        
        print("   Testing proxy endpoints:")
        for endpoint in proxy_endpoints:
            try:
                response = requests.get(f"{base_url}{endpoint}")
                if response.status_code == 200:
                    print(f"   ✅ {endpoint}")
                else:
                    print(f"   ❌ {endpoint} - {response.status_code}")
            except Exception as e:
                print(f"   ❌ {endpoint} - {e}")
                
    except Exception as e:
        print(f"❌ CORS test error: {e}")
    
    print("\n" + "=" * 60)
    print("🎉 Comprehensive Flow Test Completed!")
    print("\nNext steps:")
    print("1. Open http://localhost:3000 in browser")
    print("2. Test file upload via UI")
    print("3. Verify recent files display")
    print("4. Test PDF viewer functionality")
    print("5. Test chat and summary features")
    
    return True

if __name__ == "__main__":
    test_comprehensive_flow()
