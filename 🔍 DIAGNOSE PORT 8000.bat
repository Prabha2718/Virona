@echo off
title Port 8000 Diagnostic Tool
color 0E

echo.
echo ═══════════════════════════════════════════════════════════════════
echo    HandlersPDF Port 8000 Diagnostic and Cleanup Tool
echo ═══════════════════════════════════════════════════════════════════
echo.

cd /d "%~dp0"

echo Running Python diagnostic tool...
echo.

python port_diagnostic.py

echo.
echo Diagnostic tool completed.
echo.

echo Additional manual checks:
echo.
echo 1. Check if any other web servers are running
echo 2. Look for other Python processes: tasklist | findstr python
echo 3. Check if IIS or Apache is using port 8000
echo 4. Restart your computer if problems persist
echo.

echo You can now try starting the server with "🚀 START SERVER.bat"
echo.

pause
