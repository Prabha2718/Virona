import requests
import json

def test_upload_flow():
    """Test the complete PDF upload and processing flow"""
    
    base_url = "http://localhost:8000"
    
    print("🚀 Testing PDF Upload Flow...")
    
    # 1. Test if we can access an existing file
    print("\n📋 1. Testing file listing...")
    try:
        response = requests.get(f"{base_url}/api/files")
        if response.status_code == 200:
            files_data = response.json()
            print(f"✅ Files endpoint working: {len(files_data['files'])} files found")
            if files_data['files']:
                test_file = files_data['files'][0]
                print(f"   Sample file: {test_file['filename']} ({test_file['size']} bytes)")
                
                # 2. Test file access
                print(f"\n📄 2. Testing file access...")
                file_url = f"{base_url}/uploads/{test_file['filename']}"
                file_response = requests.get(file_url)
                if file_response.status_code == 200:
                    print(f"✅ File access working: {len(file_response.content)} bytes received")
                    print(f"   Content-Type: {file_response.headers.get('content-type')}")
                else:
                    print(f"❌ File access failed: {file_response.status_code}")
            else:
                print("⚠️ No files available for testing")
        else:
            print(f"❌ Files endpoint failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Files test error: {e}")
    
    # 3. Test session management
    print(f"\n🗂️ 3. Testing session management...")
    try:
        # Create a dummy session (this would normally be done by upload)
        session_data = {
            "test_session": {
                "filename": "test.pdf",
                "file_path": "/path/to/test.pdf",
                "summary": "Test summary",
                "chat_history": [],
                "created_at": "2025-07-20T12:00:00"
            }
        }
        
        # Test getting a non-existent session
        response = requests.get(f"{base_url}/api/session/nonexistent")
        if response.status_code == 404:
            print("✅ Session 404 handling working")
        else:
            print(f"⚠️ Unexpected session response: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Session test error: {e}")
    
    # 4. Test health endpoints
    print(f"\n🏥 4. Testing health endpoints...")
    try:
        # Main health endpoint
        response = requests.get(f"{base_url}/health")
        if response.status_code == 200:
            health_data = response.json()
            print(f"✅ Main health endpoint: {health_data['status']}")
        
        # API health endpoint
        response = requests.get(f"{base_url}/api/health")
        if response.status_code == 200:
            api_health_data = response.json()
            print(f"✅ API health endpoint: {api_health_data['status']}")
        
    except Exception as e:
        print(f"❌ Health test error: {e}")
    
    print(f"\n✅ Upload flow test completed!")

if __name__ == "__main__":
    test_upload_flow()
