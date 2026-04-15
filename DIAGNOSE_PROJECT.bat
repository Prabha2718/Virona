@echo off
title Project Diagnostic
echo.
echo ================================================
echo   HandlersPDF Project Diagnostic
echo ================================================
echo.

echo Current directory: %CD%
echo.

echo === Python Check ===
python --version
if %errorlevel% neq 0 (
    echo ERROR: Python not found in PATH
    goto :error
)
echo Python OK
echo.

echo === Node.js Check ===
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js not found in PATH
) else (
    echo Node.js OK
)
echo.

echo === Package Check ===
echo Checking Python packages...
python -c "import fastapi; print('FastAPI OK')" 2>nul || echo "FastAPI MISSING"
python -c "import uvicorn; print('Uvicorn OK')" 2>nul || echo "Uvicorn MISSING"
echo.

echo === Port Check ===
echo Checking ports...
netstat -ano | findstr :8001 && echo "Port 8001 IN USE" || echo "Port 8001 AVAILABLE"
netstat -ano | findstr :3000 && echo "Port 3000 IN USE" || echo "Port 3000 AVAILABLE"
echo.

echo === File Structure Check ===
if exist "server\main.py" (echo "server\main.py EXISTS") else (echo "server\main.py MISSING")
if exist "client\package.json" (echo "client\package.json EXISTS") else (echo "client\package.json MISSING")
if exist "server\uploads" (echo "server\uploads EXISTS") else (echo "server\uploads MISSING")
echo.

echo === Testing Minimal Server ===
echo Creating and testing minimal server...
echo from fastapi import FastAPI > minimal_test.py
echo import uvicorn >> minimal_test.py
echo. >> minimal_test.py
echo app = FastAPI() >> minimal_test.py
echo. >> minimal_test.py
echo @app.get("/") >> minimal_test.py
echo def root(): >> minimal_test.py
echo     return {"status": "ok"} >> minimal_test.py
echo. >> minimal_test.py
echo if __name__ == "__main__": >> minimal_test.py
echo     print("Starting test server...") >> minimal_test.py
echo     uvicorn.run(app, host="0.0.0.0", port=8001) >> minimal_test.py

echo.
echo TEST COMMANDS:
echo 1. To test backend: python minimal_test.py
echo 2. To test frontend: cd client ^&^& npm start
echo 3. To install backend deps: pip install fastapi uvicorn python-multipart
echo 4. To install frontend deps: cd client ^&^& npm install
echo.

:error
echo.
echo Press any key to continue...
pause >nul
