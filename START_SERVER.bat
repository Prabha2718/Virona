@echo off
title HandlersPDF Server
color 0A

echo.
echo  ██╗  ██╗ █████╗ ███╗   ██╗██████╗ ██╗     ███████╗██████╗ ███████╗
echo  ██║  ██║██╔══██╗████╗  ██║██╔══██╗██║     ██╔════╝██╔══██╗██╔════╝
echo  ███████║███████║██╔██╗ ██║██║  ██║██║     █████╗  ██████╔╝███████╗
echo  ██╔══██║██╔══██║██║╚██╗██║██║  ██║██║     ██╔══╝  ██╔══██╗╚════██║
echo  ██║  ██║██║  ██║██║ ╚████║██████╔╝███████╗███████╗██║  ██║███████║
echo  ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝╚═════╝ ╚══════╝╚══════╝╚═╝  ╚═╝╚══════╝
echo.
echo                           PDF AI Assistant
echo                        Optimized Server v2.0
echo.
echo ========================================================================
echo.

cd /d "%~dp0\server"

echo 🔍 Checking Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ERROR: Python is not installed or not in PATH
    echo.
    echo Please install Python 3.8+ from https://python.org
    echo Make sure to check "Add Python to PATH" during installation
    echo.
    pause
    exit /b 1
)

echo ✅ Python is installed
echo.

echo 🔍 Checking dependencies...
python -c "import fastapi, uvicorn, PyPDF2" >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  Installing missing dependencies...
    pip install -r requirements.txt
)

echo ✅ Dependencies are ready
echo.

echo 🔍 Checking port 8000...
netstat -an | findstr :8000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️  Port 8000 is already in use
    echo 🔧 Attempting to free up the port...
    
    for /f "tokens=5" %%i in ('netstat -ano ^| findstr :8000') do (
        echo    Stopping process %%i
        taskkill /f /pid %%i >nul 2>&1
    )
    
    echo ✅ Port 8000 should now be available
    timeout /t 2 /nobreak >nul
)

echo.
echo 🚀 Starting HandlersPDF Server...
echo.
echo    Server URL: http://localhost:8000
echo    Frontend:   http://localhost:3000
echo.
echo    Features:
echo    ✅ Optimized PDF upload (streaming)
echo    ✅ Fast AI processing
echo    ✅ 3-column layout
echo    ✅ Performance monitoring
echo.
echo 💡 Press Ctrl+C to stop the server
echo ========================================================================
echo.

python main.py

echo.
echo 🛑 Server has stopped
echo.
pause
