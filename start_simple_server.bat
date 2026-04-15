@echo off
title Simple HandlersPDF Server
echo Starting simplified server...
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
echo Installing/checking dependencies...
pip install fastapi uvicorn python-multipart

echo.
echo Starting server on port 8001...
python simple_server.py

echo.
echo Server stopped.
pause
