@echo off
echo.
echo ================================================
echo Starting Handlers AI PDF Backend Server
echo ================================================
echo.

cd /d "%~dp0server"

echo Checking Python installation...
python --version
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    pause
    exit /b 1
)

echo.
echo Checking required packages...
python -c "import uvicorn, fastapi, python_dotenv; print('✅ All packages available')"
if %errorlevel% neq 0 (
    echo ERROR: Missing required packages. Installing...
    pip install uvicorn fastapi python-dotenv requests PyPDF2 PyMuPDF
)

echo.
echo Starting server on http://localhost:8001...
echo Press Ctrl+C to stop the server
echo.

python main.py

echo.
echo Server stopped.
pause
