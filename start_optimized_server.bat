@echo off
echo Starting optimized HandlersPDF server...
echo.
echo Performance optimizations enabled:
echo - Streaming file uploads
echo - Optimized PDF processing
echo - Reduced AI processing time
echo - Better connection handling
echo - Memory efficient file handling
echo.
echo Server will be available at: http://localhost:8000
echo Frontend should be available at: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo ================================================
echo.

cd /d "%~dp0"
python run_optimized_server.py

pause
