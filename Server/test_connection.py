#!/usr/bin/env python3
"""Quick server test"""

import requests
import time
import sys

def test_server():
    print("Testing server connection...")
    
    for attempt in range(5):
        try:
            print(f"Attempt {attempt + 1}/5: Testing http://localhost:8001/")
            response = requests.get('http://localhost:8001/', timeout=10)
            
            if response.status_code == 200:
                print(f"✅ Server is running!")
                print(f"✅ Response: {response.json()}")
                return True
            else:
                print(f"❌ Server returned status {response.status_code}")
                
        except requests.exceptions.Timeout:
            print(f"⏱️  Timeout on attempt {attempt + 1}")
            
        except requests.exceptions.ConnectionError:
            print(f"🔌 Connection refused on attempt {attempt + 1}")
            
        except Exception as e:
            print(f"❌ Error on attempt {attempt + 1}: {e}")
            
        if attempt < 4:
            print("Waiting 2 seconds before retry...")
            time.sleep(2)
    
    print("❌ Server is not responding after 5 attempts")
    return False

if __name__ == "__main__":
    success = test_server()
    sys.exit(0 if success else 1)
