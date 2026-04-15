Write-Host "=== Virona Project Cleanup ===" -ForegroundColor Cyan

function Remove-IfExists($path) {
    if (Test-Path $path) {
        Remove-Item -Recurse -Force $path
        Write-Host "  DEL $path" -ForegroundColor Red
    }
}

# ── 1. SERVER — unused backend files ─────────────────────────────────────────
Write-Host "`n[Server] Removing unused files..." -ForegroundColor Yellow

Remove-IfExists "f:\HandlersPDF\server\routes\legal_analysis.py"
Remove-IfExists "f:\HandlersPDF\server\routes\pdf.py"
Remove-IfExists "f:\HandlersPDF\server\routes\pdf_edit_endpoint.py"
Remove-IfExists "f:\HandlersPDF\server\routes\user.py"
Remove-IfExists "f:\HandlersPDF\server\routes\__init__.py"
Remove-IfExists "f:\HandlersPDF\server\routes"

Remove-IfExists "f:\HandlersPDF\server\utils\docx_utils.py"
Remove-IfExists "f:\HandlersPDF\server\utils\legal_parser.py"
Remove-IfExists "f:\HandlersPDF\server\utils\pdf_memory.py"
Remove-IfExists "f:\HandlersPDF\server\utils\pdf_utils.py"
Remove-IfExists "f:\HandlersPDF\server\utils\__init__.py"
Remove-IfExists "f:\HandlersPDF\server\utils"

Remove-IfExists "f:\HandlersPDF\server\db.py"
Remove-IfExists "f:\HandlersPDF\server\models.py"
Remove-IfExists "f:\HandlersPDF\server\openrouter_service.py"
Remove-IfExists "f:\HandlersPDF\server\prompts"
Remove-IfExists "f:\HandlersPDF\server\exports"
Remove-IfExists "f:\HandlersPDF\server\test.db"

# all __pycache__ dirs
Get-ChildItem -Recurse -Path "f:\HandlersPDF\server" -Filter "__pycache__" -Directory -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force
Write-Host "  DEL all __pycache__ dirs" -ForegroundColor Red

# ── 2. CLIENT — unused frontend files ────────────────────────────────────────
Write-Host "`n[Client] Removing unused files..." -ForegroundColor Yellow

Remove-IfExists "f:\HandlersPDF\client\src\styles\App.css"
Remove-IfExists "f:\HandlersPDF\client\src\styles"
Remove-IfExists "f:\HandlersPDF\client\src\utils\pdfWorkerSetup.js"
Remove-IfExists "f:\HandlersPDF\client\src\utils"
Remove-IfExists "f:\HandlersPDF\client\public\pdf.worker.js"
Remove-IfExists "f:\HandlersPDF\client\public\pdf.worker.min.mjs"
Remove-IfExists "f:\HandlersPDF\client\build"
Remove-IfExists "f:\HandlersPDF\client\src\App.js.bak"

# ── 3. ROOT — test / debug / bat / old markdown files ────────────────────────
Write-Host "`n[Root] Removing junk files..." -ForegroundColor Yellow

$rootJunk = @(
    "f:\HandlersPDF\debug_files.py",
    "f:\HandlersPDF\debug_server.py",
    "f:\HandlersPDF\port_diagnostic.py",
    "f:\HandlersPDF\run_optimized_server.py",
    "f:\HandlersPDF\server_launcher.py",
    "f:\HandlersPDF\simple_test.py",
    "f:\HandlersPDF\start_server_direct.py",
    "f:\HandlersPDF\start_server_now.py",
    "f:\HandlersPDF\start_server_test.py",
    "f:\HandlersPDF\start_server.py",
    "f:\HandlersPDF\test_connection.html",
    "f:\HandlersPDF\test_endpoint.html",
    "f:\HandlersPDF\test_file_endpoint.py",
    "f:\HandlersPDF\test_file_serving.py",
    "f:\HandlersPDF\test_pdf_access.html",
    "f:\HandlersPDF\test_pdf_endpoint.py",
    "f:\HandlersPDF\test_performance.py",
    "f:\HandlersPDF\test_server_connection.py",
    "f:\HandlersPDF\test_server_startup.py",
    "f:\HandlersPDF\test_specific_file.py",
    "f:\HandlersPDF\quick_pdf_debug.html",
    "f:\HandlersPDF\quick_pdf_test.html",
    "f:\HandlersPDF\pdf_worker_test.html",
    "f:\HandlersPDF\test.db",
    "f:\HandlersPDF\start_backend.bat",
    "f:\HandlersPDF\start_optimized_server.bat",
    "f:\HandlersPDF\start_server_debug.bat",
    "f:\HandlersPDF\start_server_safe.bat",
    "f:\HandlersPDF\start-dev.bat",
    "f:\HandlersPDF\start-server.bat",
    "f:\HandlersPDF\IMPLEMENTATION_SUMMARY.md",
    "f:\HandlersPDF\INTEGRATION_COMPLETE.md",
    "f:\HandlersPDF\OPENROUTER_SETUP.md",
    "f:\HandlersPDF\OPTIMIZATION_SUMMARY.md",
    "f:\HandlersPDF\PDF_VIEWER_GUIDE.md",
    "f:\HandlersPDF\SERVER_STARTUP_GUIDE.md",
    "f:\HandlersPDF\UPLOAD_TROUBLESHOOTING.md",
    "f:\HandlersPDF\node_modules",
    "f:\HandlersPDF\package.json"
)
foreach ($f in $rootJunk) { Remove-IfExists $f }

Write-Host "`n=== Cleanup complete ===" -ForegroundColor Green
