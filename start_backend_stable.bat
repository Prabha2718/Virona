@echo off
cd /d f:\HandlersPDF\server
echo Starting backend server with virtual environment...
echo Python path: F:/HandlersPDF/.venv/Scripts/python.exe
echo Starting uvicorn server on port 8000...
F:/HandlersPDF/.venv/Scripts/python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
pause
