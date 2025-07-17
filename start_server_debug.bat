@echo off
echo Starting Handlers PDF Backend Server...
echo.

cd /d "f:\HandlersPDF\server"
echo Current directory: %cd%
echo.

echo Checking Python installation...
python --version
echo.

echo Installing/updating dependencies...
python -m pip install -r requirements.txt
echo.

echo Starting FastAPI server...
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload

echo.
echo Server stopped. Press any key to exit...
pause
