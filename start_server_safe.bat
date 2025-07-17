@echo off
echo.
echo ========================================
echo   Starting HandlersPDF Backend Server
echo ========================================
echo.

cd /d "f:\HandlersPDF\server"

echo Current directory: %cd%
echo.

echo Checking Python installation...
python --version
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    pause
    exit /b 1
)

echo.
echo Checking if port 8000 is available...
netstat -an | findstr :8000 > nul
if %errorlevel% equ 0 (
    echo WARNING: Port 8000 is already in use
    echo Trying to kill existing processes...
    for /f "tokens=5" %%i in ('netstat -ano ^| findstr :8000') do (
        echo Killing process %%i
        taskkill /f /pid %%i 2>nul
    )
    timeout /t 2 /nobreak >nul
)

echo.
echo Starting server...
echo Server will be available at: http://localhost:8000
echo Press Ctrl+C to stop the server
echo.

python main.py

echo.
echo Server stopped.
pause
