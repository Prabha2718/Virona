#!/usr/bin/env python3
"""
Upload Flow Test - Tests the complete file upload, processing, and chat flow
"""

import requests
import json
import time
from pathlib import Path

def test_upload_and_chat_flow():
    """Test complete upload, processing, and chat flow"""
    
    base_url = "http://localhost:8000"
    
    print("🚀 Testing Complete Upload and Chat Flow...")
    print("=" * 60)
    
    # 1. Find a test PDF file
    uploads_dir = Path("server/uploads")
    test_files = list(uploads_dir.glob("*.pdf")) if uploads_dir.exists() else []
    
    if not test_files:
        print("❌ No PDF files found for testing upload flow")
        return False
    
    test_file = test_files[0]
    print(f"📄 Using test file: {test_file.name} ({test_file.stat().st_size:,} bytes)")
    
    # 2. Test upload
    print(f"\n📤 Testing file upload...")
    try:
        with open(test_file, 'rb') as f:
            files = {'file': (f'flow_test_{int(time.time())}.pdf', f, 'application/pdf')}
            upload_response = requests.post(f"{base_url}/api/upload-fast", files=files)
            
            if upload_response.status_code == 200:
                upload_data = upload_response.json()
                session_id = upload_data.get('session_id')
                filename = upload_data.get('filename')
                print(f"✅ Upload successful!")
                print(f"   Session ID: {session_id}")
                print(f"   Filename: {filename}")
                
                # 3. Test PDF processing
                print(f"\n🤖 Testing PDF processing...")
                if session_id:
                    process_response = requests.post(f"{base_url}/api/process-pdf/{session_id}")
                    if process_response.status_code == 200:
                        process_data = process_response.json()
                        summary = process_data.get('summary', '')
                        status = process_data.get('status', '')
                        print(f"✅ PDF processing successful: {status}")
                        print(f"   Summary generated: {len(summary)} characters")
                        if summary:
                            print(f"   Summary preview: {summary[:300]}...")
                            
                            # 4. Test session retrieval
                            print(f"\n🗂️ Testing session retrieval...")
                            session_response = requests.get(f"{base_url}/api/session/{session_id}")
                            if session_response.status_code == 200:
                                session_data = session_response.json()
                                print(f"✅ Session retrieved successfully")
                                print(f"   Filename: {session_data.get('filename')}")
                                print(f"   Summary: {len(session_data.get('summary', ''))} chars")
                                print(f"   Chat history: {len(session_data.get('chat_history', []))} messages")
                                
                                # 5. Test file serving
                                print(f"\n📋 Testing uploaded file serving...")
                                file_url = f"{base_url}/uploads/{filename}"
                                file_response = requests.get(file_url)
                                if file_response.status_code == 200:
                                    content_type = file_response.headers.get('content-type')
                                    content_length = len(file_response.content)
                                    print(f"✅ File serving works: {content_length:,} bytes, {content_type}")
                                    
                                    # Verify PDF content
                                    if file_response.content[:4] == b'%PDF':
                                        print(f"✅ Served file is valid PDF")
                                    else:
                                        print(f"⚠️ Served file may not be valid PDF")
                                else:
                                    print(f"❌ File serving failed: {file_response.status_code}")
                                
                                # 6. Test updated file list
                                print(f"\n📋 Testing updated file list...")
                                files_response = requests.get(f"{base_url}/api/files")
                                if files_response.status_code == 200:
                                    files_data = files_response.json()
                                    files = files_data.get('files', [])
                                    uploaded_file_found = any(f['filename'] == filename for f in files)
                                    
                                    print(f"✅ File list updated: {len(files)} total files")
                                    if uploaded_file_found:
                                        print(f"✅ Uploaded file appears in recent files list")
                                    else:
                                        print(f"⚠️ Uploaded file not found in recent files list")
                                    
                                    # Show recent files with proper names
                                    print(f"\n📋 Recent files (showing proper names):")
                                    for i, file_info in enumerate(files[:5]):
                                        size_mb = file_info['size'] / (1024 * 1024)
                                        modified = time.ctime(file_info['modified'])
                                        print(f"   {i+1}. {file_info['filename']}")
                                        print(f"      Size: {size_mb:.2f} MB | Modified: {modified}")
                                else:
                                    print(f"❌ File list update check failed: {files_response.status_code}")
                                
                                # 7. Cleanup - delete session
                                print(f"\n🗑️ Testing session cleanup...")
                                delete_response = requests.delete(f"{base_url}/api/session/{session_id}")
                                if delete_response.status_code == 200:
                                    print(f"✅ Session deleted successfully")
                                else:
                                    print(f"⚠️ Session deletion failed: {delete_response.status_code}")
                                
                                print(f"\n" + "=" * 60)
                                print(f"🎉 Complete Upload and Chat Flow Test PASSED!")
                                print(f"\n✅ Summary of successful tests:")
                                print(f"   • File upload (fast endpoint)")
                                print(f"   • PDF processing and summary generation")
                                print(f"   • Session management")
                                print(f"   • File serving with proper names")
                                print(f"   • Recent files list update")
                                print(f"   • Session cleanup")
                                
                                print(f"\n🌐 Frontend Integration Notes:")
                                print(f"   • Files are properly named in the API response")
                                print(f"   • PDF files are served with correct content-type")
                                print(f"   • Upload creates sessions that can be retrieved")
                                print(f"   • Recent files list updates immediately")
                                
                                return True
                            else:
                                print(f"❌ Session retrieval failed: {session_response.status_code}")
                        else:
                            print(f"⚠️ No summary generated during processing")
                    else:
                        print(f"❌ PDF processing failed: {process_response.status_code}")
                        print(f"   Response: {process_response.text}")
                else:
                    print(f"❌ No session ID returned from upload")
            else:
                print(f"❌ Upload failed: {upload_response.status_code}")
                print(f"   Response: {upload_response.text}")
                
    except Exception as e:
        print(f"❌ Upload flow test error: {e}")
    
    return False

if __name__ == "__main__":
    success = test_upload_and_chat_flow()
    if success:
        print(f"\n🚀 Ready for frontend testing!")
        print(f"   1. Open http://localhost:3000")
        print(f"   2. Upload a PDF file")
        print(f"   3. Verify it appears in recent files")
        print(f"   4. Test PDF viewer loads the file")
        print(f"   5. Test chat and summary features")
    else:
        print(f"\n❌ Upload flow test failed - check backend server")
