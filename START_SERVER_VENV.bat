@echo off
echo Starting HandlersPDF Backend Server with Virtual Environment...
echo.

REM Navigate to the correct directory
cd /d "f:\HandlersPDF\server"

REM Use the virtual environment Python
echo Using Python: F:/HandlersPDF/.venv/Scripts/python.exe
echo Current directory: %CD%
echo.

REM Start the server
F:/HandlersPDF/.venv/Scripts/python.exe main.py

echo.
echo Server stopped. Press any key to exit...
pause > nul
