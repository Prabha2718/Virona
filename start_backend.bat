@echo off
cd /d f:\HandlersPDF\server
echo Starting backend server...
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
pause
