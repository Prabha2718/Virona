@echo off
cd /d f:\HandlersPDF\server
echo Starting backend server with virtual environment...
echo Using Python: F:\HandlersPDF\.venv\Scripts\python.exe
F:\HandlersPDF\.venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
pause
