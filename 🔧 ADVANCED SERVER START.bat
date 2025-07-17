@echo off
setlocal enabledelayedexpansion
title HandlersPDF Server - Advanced Startup
color 0A

echo.
echo ███████████████████████████████████████████████████████████████
echo     HandlersPDF Server - Advanced Startup with Error Handling
echo ███████████████████████████████████████████████████████████████
echo.

REM Change to the correct directory
cd /d "%~dp0"

REM Check if we're in the right directory
if not exist "server\main.py" (
    echo ❌ ERROR: main.py not found in server directory
    echo Current directory: %cd%
    echo Please run this batch file from the HandlersPDF root directory
    pause
    exit /b 1
)

echo ✅ Found server directory
echo.

REM Check Python installation
echo 🔍 Checking Python installation...
python --version >nul 2>&1
if !errorlevel! neq 0 (
    echo ❌ ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://python.org
    echo Make sure to check "Add Python to PATH" during installation
    pause
    exit /b 1
)

python --version
echo ✅ Python is available
echo.

REM Check dependencies
echo 🔍 Checking required dependencies...
cd server
python -c "import fastapi, uvicorn, PyPDF2, openai" >nul 2>&1
if !errorlevel! neq 0 (
    echo ⚠️  Missing dependencies detected
    echo Installing required packages...
    echo.
    pip install -r requirements.txt
    if !errorlevel! neq 0 (
        echo ❌ Failed to install dependencies
        pause
        exit /b 1
    )
    echo ✅ Dependencies installed successfully
) else (
    echo ✅ All dependencies are available
)
echo.

REM Check and handle port 8000
echo 🔍 Checking port 8000...
netstat -an | findstr :8000 >nul 2>&1
if !errorlevel! equ 0 (
    echo ⚠️  Port 8000 is currently in use
    echo 🔧 Attempting to free up port 8000...
    echo.
    
    REM Show what's using the port
    echo Processes using port 8000:
    for /f "tokens=2,5" %%a in ('netstat -ano ^| findstr :8000') do (
        if "%%b" neq "0" (
            echo   Process ID: %%b ^(Local Address: %%a^)
        )
    )
    echo.
    
    REM Kill processes using port 8000
    for /f "tokens=5" %%i in ('netstat -ano ^| findstr :8000') do (
        if "%%i" neq "0" (
            echo Terminating process ID: %%i
            taskkill /f /pid %%i >nul 2>&1
            if !errorlevel! equ 0 (
                echo   ✅ Process %%i terminated successfully
            ) else (
                echo   ⚠️  Could not terminate process %%i ^(may not be ours^)
            )
        )
    )
    
    echo.
    echo ✅ Port cleanup completed
    echo ⏳ Waiting 3 seconds for port to be released...
    timeout /t 3 /nobreak >nul
) else (
    echo ✅ Port 8000 is available
)
echo.

REM Start the server
echo 🚀 Starting HandlersPDF Server...
echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║  Server URL: http://localhost:8000                             ║
echo ║  Frontend:   http://localhost:3000                             ║
echo ║  Health:     http://localhost:8000/health                      ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.
echo ⚠️  IMPORTANT: Keep this window open while using the application!
echo ⚠️  Press Ctrl+C to stop the server
echo.
echo ═══════════════════════════════════════════════════════════════════
echo.

:start_server
python main.py

REM Check exit code
if !errorlevel! equ 0 (
    echo.
    echo ✅ Server stopped normally
) else (
    echo.
    echo ❌ Server exited with error code: !errorlevel!
    echo.
    echo Common solutions:
    echo 1. Port 8000 might still be in use
    echo 2. Check if all dependencies are installed
    echo 3. Verify Python version compatibility
    echo.
    echo Would you like to try again? ^(Y/N^)
    set /p retry=
    if /i "!retry!"=="Y" (
        echo.
        echo Retrying server startup...
        echo.
        goto start_server
    )
)

echo.
echo Press any key to exit...
pause > nul
