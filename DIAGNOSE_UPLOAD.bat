@echo off
title HandlersPDF Upload Diagnostic
echo.
echo ============================================
echo    HandlersPDF Upload Issue Diagnostic
echo ============================================
echo.

echo 1. Checking if backend server is running...
netstat -an | findstr :8001 >nul
if %errorlevel% == 0 (
    echo    ✅ Port 8001 is in use
) else (
    echo    ❌ Port 8001 is not in use
    echo    💡 Backend server is not running
    goto :start_server
)

echo.
echo 2. Testing backend health endpoint...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:8001/health' -TimeoutSec 5; if($response.StatusCode -eq 200) { Write-Host '    ✅ Health endpoint responding' } else { Write-Host '    ❌ Health endpoint failed' } } catch { Write-Host '    ❌ Cannot reach health endpoint' }"

echo.
echo 3. Testing files endpoint...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:8001/api/files' -TimeoutSec 5; if($response.StatusCode -eq 200) { Write-Host '    ✅ Files endpoint responding' } else { Write-Host '    ❌ Files endpoint failed' } } catch { Write-Host '    ❌ Cannot reach files endpoint' }"

echo.
echo 4. Checking upload directory...
if exist "server\uploads" (
    echo    ✅ Upload directory exists
    dir "server\uploads\*.pdf" /b 2>nul | find /c /v "" > temp_count.txt
    set /p filecount=<temp_count.txt
    del temp_count.txt
    echo    📁 Found %filecount% PDF files in uploads
) else (
    echo    ❌ Upload directory missing
    echo    💡 Creating upload directory...
    mkdir "server\uploads"
    echo    ✅ Upload directory created
)

echo.
echo 5. Checking Python environment...
if exist ".venv\Scripts\python.exe" (
    echo    ✅ Virtual environment found
    ".venv\Scripts\python.exe" -c "import fastapi, uvicorn; print('    ✅ Required packages available')" 2>nul || echo "    ❌ Missing required packages"
) else (
    echo    ❌ Virtual environment not found
    echo    💡 Please set up Python environment first
)

echo.
echo ============================================
echo                SUMMARY
echo ============================================
echo.
echo If all checks passed (✅), the backend should work.
echo If any failed (❌), follow the solutions below:
echo.
echo 🚀 TO START BACKEND:
echo    Double-click START_SERVER_VENV.bat
echo.
echo 🧪 TO TEST UPLOADS:
echo    Open test_upload_debug.html in browser
echo.
echo 📖 FOR DETAILED HELP:
echo    Read UPLOAD_FIX_GUIDE.md
echo.
goto :end

:start_server
echo.
echo 🚀 STARTING BACKEND SERVER...
echo.
echo The server will start in a new window.
echo Keep that window open while using the app.
echo.
start "HandlersPDF Backend" START_SERVER_VENV.bat
echo ✅ Server starting in new window...
echo.
echo Wait 5-10 seconds for server to start, then:
echo 1. Run this diagnostic again to verify
echo 2. Test uploads with test_upload_debug.html
echo.

:end
echo Press any key to exit...
pause >nul
