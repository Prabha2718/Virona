@echo off
echo ============================================================
echo  Installing Tesseract OCR (required for Image-to-Text tool)
echo ============================================================
echo.

:: Try winget first (Windows 10/11)
winget install UB-Mannheim.TesseractOCR --accept-source-agreements --accept-package-agreements
if %ERRORLEVEL% EQU 0 (
    echo.
    echo [OK] Tesseract installed successfully!
    echo      Restart the backend server for the OCR feature to work.
    echo.
    pause
    exit /b 0
)

:: Fallback: open download page
echo [INFO] winget not available. Opening Tesseract download page...
start https://github.com/UB-Mannheim/tesseract/releases/latest
echo.
echo Download and install the .exe installer, then restart the backend server.
echo.
pause
