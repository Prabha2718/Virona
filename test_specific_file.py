import requests
import urllib.parse

def test_file_endpoint():
    base_url = "http://localhost:8000"
    
    # Test the exact filename from the error
    filename = "8c0e6068-034e-4f91-b028-7a7adb1286d3_Mani dec 27.pdf"
    encoded_filename = urllib.parse.quote(filename)
    url = f"{base_url}/api/file?filename={encoded_filename}"
    
    print(f"Testing: {filename}")
    print(f"URL: {url}")
    
    try:
        r = requests.get(url, timeout=10)
        print(f"Status: {r.status_code}")
        
        if r.status_code == 200:
            print("✅ SUCCESS: File served successfully")
            content_type = r.headers.get('content-type', 'Unknown')
            content_length = r.headers.get('content-length', 'Unknown')
            print(f"Content-Type: {content_type}")
            print(f"Content-Length: {content_length}")
        else:
            print(f"❌ FAILED: {r.status_code}")
            print(f"Error: {r.text}")
    except Exception as e:
        print(f"Exception: {e}")

if __name__ == "__main__":
    test_file_endpoint()
