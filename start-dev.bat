@echo off
echo Starting Handlers AI Development Environment...

echo.
echo Starting Backend Server...
start "Backend Server" cmd /k "cd /d %~dp0server && python main.py"

echo.
echo Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo.
echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d %~dp0client && npm start"

echo.
echo Both servers are starting...
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo.
pause
