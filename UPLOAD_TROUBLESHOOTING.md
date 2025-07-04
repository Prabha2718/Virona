# Upload Troubleshooting Guide

## Common Upload Issues and Solutions

### 1. Upload Stuck at 0%
**Symptoms:** Upload progress shows "Uploading...(0%)" and doesn't progress

**Solutions:**
- **Automatic Retry:** The app now automatically retries stuck uploads up to 3 times
- **Manual Retry:** Click the "Retry" button if available
- **Cancel and Restart:** Click "Cancel" and try uploading again
- **Check File Size:** Large files (>50MB) may take longer to start uploading
- **Check Network:** Ensure stable internet connection

### 2. Backend Server Not Running
**Symptoms:** Upload fails immediately with connection error

**Solutions:**
- Run `start-dev.bat` to start both servers
- Or manually start backend: `cd server && python main.py`
- Check if port 8000 is available: `netstat -an | Select-String ":8000"`

### 3. Frontend Server Not Running
**Symptoms:** Can't access the web application

**Solutions:**
- Run `start-dev.bat` to start both servers
- Or manually start frontend: `cd client && npm start`
- Check if port 3000 is available: `netstat -an | Select-String ":3000"`

### 4. File Type Not Supported
**Symptoms:** Upload fails with "Invalid file type" error

**Solutions:**
- Ensure file is PDF format
- Check file is not corrupted
- Try with a different PDF file

### 5. File Too Large
**Symptoms:** Upload fails with "File too large" error

**Solutions:**
- Compress the PDF file
- Split large documents into smaller files
- Check server upload limits

## Debug Information
The FileUploader now includes detailed console logging. Open browser developer tools (F12) and check the Console tab for detailed upload information.

## Quick Fix Commands

### Restart Backend Server:
```powershell
cd f:\HandlersPDF\server
python main.py
```

### Restart Frontend Server:
```powershell
cd f:\HandlersPDF\client
npm start
```

### Check Running Services:
```powershell
netstat -an | Select-String ":8000|:3000"
```
