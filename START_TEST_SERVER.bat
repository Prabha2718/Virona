@echo off
title HandlersPDF Test Server
echo.
echo ==============================================
echo   HandlersPDF Test Server
echo ==============================================
echo.

cd /d "%~dp0"

echo Checking Python...
python --version
if %errorlevel% neq 0 (
    echo ERROR: Python not found
    pause
    exit /b 1
)

echo.
echo Installing required packages...
pip install fastapi uvicorn python-multipart

echo.
echo Starting test server...
python test_server_standalone.py

echo.
echo Server stopped.
pause
