import requests
import os

# Test the PDF endpoint
def test_pdf_endpoint():
    try:
        # Test /api/file endpoint
        response = requests.get('http://localhost:8000/api/file?filename=10099654496204004.pdf')
        print(f"Status: {response.status_code}")
        print(f"Headers: {dict(response.headers)}")
        print(f"Content-Type: {response.headers.get('content-type')}")
        print(f"Content-Length: {response.headers.get('content-length')}")
        
        if response.status_code == 200:
            print("✅ PDF endpoint is working correctly!")
            print(f"Response size: {len(response.content)} bytes")
        else:
            print(f"❌ PDF endpoint returned status {response.status_code}")
            print(f"Response: {response.text}")
            
    except Exception as e:
        print(f"❌ Error testing PDF endpoint: {e}")

def test_pdf_endpoint2():
    try:
        # Test /api/pdf/file endpoint (in case there's a different route)
        response = requests.get('http://localhost:8000/api/pdf/file?filename=10099654496204004.pdf')
        print(f"Status: {response.status_code}")
        print(f"Headers: {dict(response.headers)}")
        print(f"Content-Type: {response.headers.get('content-type')}")
        print(f"Content-Length: {response.headers.get('content-length')}")
        
        if response.status_code == 200:
            print("✅ PDF endpoint (with /pdf prefix) is working correctly!")
            print(f"Response size: {len(response.content)} bytes")
        else:
            print(f"❌ PDF endpoint (with /pdf prefix) returned status {response.status_code}")
            print(f"Response: {response.text}")
            
    except Exception as e:
        print(f"❌ Error testing PDF endpoint (with /pdf prefix): {e}")

if __name__ == "__main__":
    print("Testing /api/file endpoint:")
    test_pdf_endpoint()
    print("\nTesting /api/pdf/file endpoint:")
    test_pdf_endpoint2()
