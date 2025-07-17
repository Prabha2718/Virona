@echo off
title HandlersPDF Server - KEEP THIS WINDOW OPEN
color 02

echo.
echo ===============================================
echo   HandlersPDF Server - Starting...
echo ===============================================
echo.

REM Change to the correct directory
cd /d "%~dp0"

REM Check if we're in the right directory
if not exist "server\main.py" (
    echo ERROR: main.py not found in server directory
    echo Current directory: %cd%
    echo Please run this batch file from the HandlersPDF root directory
    pause
    exit /b 1
)

REM Change to server directory
cd server

echo Checking if port 8000 is available...
echo.

REM Check if port 8000 is in use
netstat -an | findstr :8000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️  Port 8000 is already in use
    echo 🔧 Attempting to free up port 8000...
    echo.
    
    REM Find and kill processes using port 8000
    for /f "tokens=5" %%i in ('netstat -ano ^| findstr :8000') do (
        if "%%i" neq "0" (
            echo    Stopping process ID: %%i
            taskkill /f /pid %%i >nul 2>&1
        )
    )
    
    echo ✅ Port 8000 should now be available
    echo.
    
    REM Wait a moment for the port to be released
    timeout /t 3 /nobreak >nul
) else (
    echo ✅ Port 8000 is available
    echo.
)

echo Starting server...
echo.
echo ✅ Server starting on http://localhost:8000
echo ✅ Frontend available at http://localhost:3000
echo.
echo ⚠️  IMPORTANT: Keep this window open while using the app!
echo ⚠️  Press Ctrl+C to stop the server
echo.
echo ===============================================
echo.

python main.py

if %errorlevel% neq 0 (
    echo.
    echo ❌ Server failed to start with error code: %errorlevel%
    echo.
    echo Common solutions:
    echo 1. Check if Python is installed: python --version
    echo 2. Install dependencies: pip install -r requirements.txt
    echo 3. Check if port 8000 is still in use
    echo.
    echo Press any key to retry or close this window to exit...
    pause > nul
    goto :retry_server
)

echo.
echo Server has stopped normally.
echo Press any key to exit...
pause > nul
goto :end

:retry_server
echo.
echo Retrying server startup...
echo.
python main.py
goto :end

:end
