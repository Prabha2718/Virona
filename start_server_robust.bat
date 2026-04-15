@echo off
echo ========================================
echo   Starting HandlersPDF Backend Server
echo ========================================
echo.

cd /d "F:\HandlersPDF\server"
echo Current directory: %CD%
echo.

echo Checking Python virtual environment...
if exist "F:\HandlersPDF\.venv\Scripts\python.exe" (
    echo ✓ Virtual environment found
    echo Using Python: F:\HandlersPDF\.venv\Scripts\python.exe
) else (
    echo ✗ Virtual environment not found
    echo Please run: python -m venv .venv
    pause
    exit /b 1
)

echo.
echo Starting FastAPI server on port 8000...
echo Press Ctrl+C to stop the server
echo ========================================
echo.

"F:\HandlersPDF\.venv\Scripts\python.exe" -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload --log-level info

echo.
echo Server stopped.
pause
