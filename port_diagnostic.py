#!/usr/bin/env python3
"""
Port 8000 diagnostic and cleanup tool for HandlersPDF
"""
import subprocess
import sys
import os
import re
import time

def run_command(cmd, shell=True):
    """Run a command and return output"""
    try:
        result = subprocess.run(cmd, shell=shell, capture_output=True, text=True)
        return result.stdout, result.stderr, result.returncode
    except Exception as e:
        return "", str(e), 1

def check_port_usage():
    """Check what processes are using port 8000"""
    print("🔍 Checking port 8000 usage...")
    
    # Use netstat to find processes using port 8000
    stdout, stderr, code = run_command("netstat -ano | findstr :8000")
    
    if code == 0 and stdout.strip():
        print("⚠️  Port 8000 is currently in use:")
        print()
        
        processes = []
        for line in stdout.strip().split('\n'):
            if ':8000' in line:
                parts = line.split()
                if len(parts) >= 5:
                    protocol = parts[0]
                    local_addr = parts[1]
                    foreign_addr = parts[2]
                    state = parts[3]
                    pid = parts[4]
                    
                    if pid != '0':
                        processes.append({
                            'protocol': protocol,
                            'local_addr': local_addr,
                            'foreign_addr': foreign_addr,
                            'state': state,
                            'pid': pid
                        })
                        
                        print(f"  Protocol: {protocol}")
                        print(f"  Local Address: {local_addr}")
                        print(f"  State: {state}")
                        print(f"  Process ID: {pid}")
                        
                        # Try to get process name
                        proc_stdout, _, proc_code = run_command(f"tasklist /FI \"PID eq {pid}\" /FO CSV")
                        if proc_code == 0:
                            lines = proc_stdout.strip().split('\n')
                            if len(lines) > 1:
                                # Parse CSV output
                                process_line = lines[1].replace('"', '').split(',')
                                if len(process_line) > 0:
                                    print(f"  Process Name: {process_line[0]}")
                        print()
        
        return processes
    else:
        print("✅ Port 8000 is not in use")
        return []

def kill_processes_on_port(processes):
    """Kill processes using port 8000"""
    if not processes:
        print("✅ No processes to kill")
        return True
    
    print(f"🔧 Attempting to terminate {len(processes)} process(es)...")
    
    success = True
    for proc in processes:
        pid = proc['pid']
        print(f"  Terminating process ID: {pid}")
        
        stdout, stderr, code = run_command(f"taskkill /f /pid {pid}")
        
        if code == 0:
            print(f"    ✅ Process {pid} terminated successfully")
        else:
            print(f"    ❌ Failed to terminate process {pid}")
            print(f"       Error: {stderr}")
            success = False
    
    return success

def test_port_availability():
    """Test if port 8000 is now available"""
    print("🧪 Testing port availability...")
    
    try:
        import socket
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(1)
        result = sock.connect_ex(('localhost', 8000))
        sock.close()
        
        if result == 0:
            print("⚠️  Port 8000 is still in use")
            return False
        else:
            print("✅ Port 8000 is available")
            return True
            
    except Exception as e:
        print(f"❌ Error testing port: {e}")
        return False

def main():
    """Main function"""
    print("🔧 HandlersPDF Port 8000 Diagnostic Tool")
    print("=" * 50)
    print()
    
    # Step 1: Check current port usage
    processes = check_port_usage()
    
    if processes:
        print("Would you like to terminate these processes? (y/n): ", end="")
        choice = input().strip().lower()
        
        if choice in ['y', 'yes']:
            if kill_processes_on_port(processes):
                print("✅ Process termination completed")
                
                # Wait a moment for processes to fully terminate
                print("⏳ Waiting 3 seconds for processes to fully terminate...")
                time.sleep(3)
                
                # Test port availability
                if test_port_availability():
                    print("🚀 Port 8000 is now ready for the HandlersPDF server!")
                else:
                    print("⚠️  Port may still be in use. You may need to wait or restart your computer.")
            else:
                print("❌ Some processes could not be terminated. You may need administrator privileges.")
        else:
            print("ℹ️  Process termination cancelled")
    
    print()
    print("Next steps:")
    print("1. Use '🚀 START SERVER.bat' to start the HandlersPDF server")
    print("2. If you still get port errors, try restarting your computer")
    print("3. Check if any other web servers are running on port 8000")
    print()
    
    input("Press Enter to exit...")

if __name__ == "__main__":
    main()
