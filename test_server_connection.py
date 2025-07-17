import requests
import time
import json

def test_server_connection():
    """Test if the server is running and responding"""
    server_url = "http://localhost:8000"
    
    print("🔍 Testing HandlersPDF Server Connection...")
    print(f"🌐 Server URL: {server_url}")
    print("=" * 50)
    
    # Test 1: Basic health check
    try:
        print("📊 Testing health endpoint...")
        response = requests.get(f"{server_url}/health", timeout=5)
        
        if response.status_code == 200:
            print("✅ Health check passed")
            data = response.json()
            print(f"   Status: {data.get('status', 'unknown')}")
            print(f"   Message: {data.get('message', 'No message')}")
        else:
            print(f"❌ Health check failed: HTTP {response.status_code}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to server - server is not running")
        return False
    except requests.exceptions.Timeout:
        print("❌ Server connection timed out")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return False
    
    # Test 2: Root endpoint
    try:
        print("\n📋 Testing root endpoint...")
        response = requests.get(f"{server_url}/", timeout=5)
        
        if response.status_code == 200:
            print("✅ Root endpoint working")
            data = response.json()
            print(f"   Message: {data.get('message', 'No message')}")
        else:
            print(f"⚠️  Root endpoint returned: HTTP {response.status_code}")
            
    except Exception as e:
        print(f"❌ Root endpoint error: {e}")
    
    # Test 3: CORS headers
    try:
        print("\n🌐 Testing CORS headers...")
        response = requests.options(f"{server_url}/health", 
                                  headers={'Origin': 'http://localhost:3000'}, 
                                  timeout=5)
        
        if 'Access-Control-Allow-Origin' in response.headers:
            print("✅ CORS headers present")
            print(f"   Allow-Origin: {response.headers.get('Access-Control-Allow-Origin')}")
        else:
            print("⚠️  CORS headers not found")
            
    except Exception as e:
        print(f"❌ CORS test error: {e}")
    
    print("\n" + "=" * 50)
    print("✅ Server connection test completed successfully!")
    print("🚀 The server is running and ready to accept requests")
    return True

if __name__ == "__main__":
    success = test_server_connection()
    if success:
        print("\n💡 You can now use the application at:")
        print("   Frontend: http://localhost:3000")
        print("   Backend:  http://localhost:8000")
    else:
        print("\n❌ Server is not running. Please start the server using:")
        print("   start_server_safe.bat")
    
    input("\nPress Enter to exit...")
