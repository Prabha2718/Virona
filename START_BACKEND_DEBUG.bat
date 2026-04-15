@echo off
title Backend Server - HandlersPDF
color 0A

echo.
echo ========================================
echo   Starting HandlersPDF Backend Server
echo ========================================
echo.

cd /d "%~dp0\server"

echo Current directory: %CD%
echo.

echo Checking if main.py exists...
if not exist "main.py" (
    echo ERROR: main.py not found in server directory
    pause
    exit /b 1
)
echo main.py found!
echo.

echo Checking Python...
python --version
if %errorlevel% neq 0 (
    echo ERROR: Python not found
    pause
    exit /b 1
)
echo.

echo Checking required packages...
python -c "import fastapi, uvicorn; print('Required packages available')"
if %errorlevel% neq 0 (
    echo Installing required packages...
    pip install fastapi uvicorn python-multipart
)
echo.

echo Checking uploads directory...
if not exist "uploads" (
    echo Creating uploads directory...
    mkdir uploads
)
echo.

echo Starting server...
echo Server will be available at: http://localhost:8001
echo Health check: http://localhost:8001/health
echo File list: http://localhost:8001/api/files
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

python main.py

echo.
echo ========================================
echo Server has stopped
echo ========================================
pause
