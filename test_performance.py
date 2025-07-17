"""
Performance test script for HandlersPDF upload optimization
"""
import requests
import time
import os
from pathlib import Path

def test_upload_performance():
    """Test upload performance with different approaches"""
    
    server_url = "http://localhost:8000"
    
    # Test server health first
    try:
        response = requests.get(f"{server_url}/health", timeout=5)
        print(f"✅ Server health check: {response.json()}")
    except Exception as e:
        print(f"❌ Server not responding: {e}")
        return
    
    # Find test PDF files
    uploads_dir = Path("server/uploads")
    test_files = list(uploads_dir.glob("*.pdf"))
    
    if not test_files:
        print("❌ No test PDF files found in server/uploads/")
        return
    
    test_file = test_files[0]
    print(f"📄 Testing with file: {test_file.name} ({test_file.stat().st_size / 1024 / 1024:.1f} MB)")
    
    # Test 1: Original endpoint
    print("\n🔍 Testing original endpoint (/api/ai-pdf)...")
    start_time = time.time()
    try:
        with open(test_file, 'rb') as f:
            files = {'file': f}
            data = {'prompt': 'Please analyze this PDF and provide a summary.'}
            response = requests.post(f"{server_url}/api/ai-pdf", files=files, data=data, timeout=300)
        
        end_time = time.time()
        total_time = end_time - start_time
        
        if response.status_code == 200:
            print(f"✅ Original endpoint: {total_time:.2f}s")
            result = response.json()
            print(f"   📊 Pages processed: {result.get('pages_processed', 'N/A')}")
            print(f"   📝 Summary length: {len(result.get('summary', ''))}")
        else:
            print(f"❌ Original endpoint failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Original endpoint error: {e}")
    
    # Test 2: Fast upload endpoint
    print("\n🚀 Testing fast upload endpoint (/api/upload-fast + /api/process-pdf)...")
    start_time = time.time()
    try:
        # Step 1: Upload
        upload_start = time.time()
        with open(test_file, 'rb') as f:
            files = {'file': f}
            upload_response = requests.post(f"{server_url}/api/upload-fast", files=files, timeout=120)
        upload_end = time.time()
        
        if upload_response.status_code != 200:
            print(f"❌ Fast upload failed: {upload_response.status_code}")
            return
        
        upload_result = upload_response.json()
        session_id = upload_result['session_id']
        
        # Step 2: Process
        process_start = time.time()
        data = {'prompt': 'Please analyze this PDF and provide a summary.'}
        process_response = requests.post(f"{server_url}/api/process-pdf/{session_id}", data=data, timeout=180)
        process_end = time.time()
        
        total_time = process_end - start_time
        upload_time = upload_end - upload_start
        process_time = process_end - process_start
        
        if process_response.status_code == 200:
            print(f"✅ Fast endpoint total: {total_time:.2f}s")
            print(f"   📤 Upload time: {upload_time:.2f}s")
            print(f"   ⚡ Processing time: {process_time:.2f}s")
            
            process_result = process_response.json()
            print(f"   📊 Pages processed: {process_result.get('pages_processed', 'N/A')}")
            print(f"   📝 Summary length: {len(process_result.get('summary', ''))}")
            
            # Calculate upload speed
            file_size = test_file.stat().st_size
            upload_speed = file_size / upload_time / 1024 / 1024  # MB/s
            print(f"   🚀 Upload speed: {upload_speed:.1f} MB/s")
        else:
            print(f"❌ Fast processing failed: {process_response.status_code}")
    except Exception as e:
        print(f"❌ Fast endpoint error: {e}")
    
    print("\n📈 Performance test completed!")

if __name__ == "__main__":
    print("🔬 HandlersPDF Performance Test")
    print("=" * 40)
    test_upload_performance()
