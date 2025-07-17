# 🚀 HandlersPDF Server Startup Guide

## ⚠️ IMPORTANT: Server Must Be Running First!

The "timeout of 5000ms exceeded" error means the backend server is not running. You MUST start the server before using the application.

## Quick Start (Choose One Method)

### Method 1: Double-Click Batch File (Easiest)
1. Double-click `START_SERVER.bat` in the main HandlersPDF directory
2. Wait for the message "Server will be available at: http://localhost:8000"
3. Keep this window open while using the app

### Method 2: Command Prompt
1. Open Command Prompt (cmd) or PowerShell
2. Navigate to the HandlersPDF directory:
   ```cmd
   cd f:\HandlersPDF
   ```
3. Run the server startup script:
   ```cmd
   python start_server_now.py
   ```

### Method 3: Direct Server Start
1. Open Command Prompt
2. Navigate to the server directory:
   ```cmd
   cd f:\HandlersPDF\server
   ```
3. Start the server:
   ```cmd
   python main.py
   ```

## ✅ How to Know the Server is Running

You should see output similar to:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [12345]
INFO:     Started server process [12346]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

## 🧪 Testing the Server

After starting the server, you can test it by:

1. **Run the connection test:**
   ```bash
   python test_server_connection.py
   ```

2. **Open in browser:**
   - Backend: http://localhost:8000
   - Health check: http://localhost:8000/health
   - Frontend: http://localhost:3000

3. **Use the test HTML file:**
   - Open `test_connection.html` in a browser

## Troubleshooting

### Error: "[Errno 10048] error while attempting to bind on address" (Port Already in Use)
This means port 8000 is already being used by another process.

**Solution:**
1. **Use the fixed batch file** - `🚀 START SERVER.bat` now automatically handles this
2. **Manual fix** - Double-click `🔧 KILL PORT 8000.bat` to kill existing processes
3. **Check what's using the port:**
   ```cmd
   netstat -ano | findstr :8000
   ```
4. **Kill specific process:**
   ```cmd
   taskkill /f /pid [PROCESS_ID]
   ```

### Error: "timeout of 5000ms exceeded" (Most Common)
This means the backend server is NOT running. 

**Solution:**
1. **Start the server first** using any method above
2. Wait for the server startup message
3. Then try using the frontend application
4. **Do NOT close the server window** - keep it running

### Error: "Cannot connect to the server"
- **Solution 1:** Make sure the server is running
  - Run `START_SERVER.bat`
  - Look for "Server will be available at: http://localhost:8000"
  - **Keep the server window open**

- **Solution 2:** Check if port 8000 is blocked
  - Run `netstat -an | findstr :8000`
  - If port is in use, run `START_SERVER.bat` (it will kill existing processes)

- **Solution 3:** Check Python installation
  - Run `python --version`
  - If Python is not found, install Python 3.8+ from python.org

### Error: "ModuleNotFoundError"
- **Solution:** Install dependencies
  ```bash
  cd server
  pip install -r requirements.txt
  ```

### Frontend shows "Cannot connect to server"
- **Solution:** The server is not running
  - Start the server using `START_SERVER.bat`
  - Wait for the startup message
  - Refresh the frontend page
  - Check browser console for specific errors

## Server Status Indicators

### ✅ Server Running Successfully
- Shows: "Smart PDF Assistant Backend Running"
- Port 8000 is listening
- Health endpoint returns HTTP 200

### ❌ Server Not Running
- Connection refused errors
- Port 8000 not in use
- No response from health endpoint

### ⚠️ Server Issues
- Server starts but crashes
- CORS errors in browser
- Timeout errors

## Performance Notes

The server has been optimized for:
- Fast file uploads (streaming in 8KB chunks)
- Efficient PDF processing (first 15 pages only)
- Quick AI summaries (optimized prompts)
- Better connection handling

## Next Steps

1. Start the server using `start_server_safe.bat`
2. Test connection with `test_server_connection.py`
3. Open the frontend at http://localhost:3000
4. Upload a PDF file to test the optimized upload process

---

🔧 **Need Help?** 
- Check the server logs in the terminal
- Run the connection test script
- Verify all dependencies are installed
