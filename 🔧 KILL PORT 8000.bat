@echo off
title Kill Port 8000 Processes
color 0C

echo.
echo ===============================================
echo   Killing all processes using port 8000
echo ===============================================
echo.

echo Checking for processes using port 8000...
echo.

netstat -ano | findstr :8000 > temp_port_check.txt

if %errorlevel% equ 0 (
    echo Found processes using port 8000:
    echo.
    type temp_port_check.txt
    echo.
    
    echo Killing processes...
    for /f "tokens=5" %%i in ('netstat -ano ^| findstr :8000') do (
        if "%%i" neq "0" (
            echo Killing process ID: %%i
            taskkill /f /pid %%i >nul 2>&1
            if !errorlevel! equ 0 (
                echo   ✅ Process %%i killed successfully
            ) else (
                echo   ❌ Failed to kill process %%i
            )
        )
    )
    
    echo.
    echo ✅ All processes on port 8000 have been terminated
    
) else (
    echo ✅ No processes found using port 8000
)

del temp_port_check.txt >nul 2>&1

echo.
echo You can now start the server using "🚀 START SERVER.bat"
echo.
pause
