#!/usr/bin/env python3
"""Standalone test server for HandlersPDF"""

import os
import sys
from pathlib import Path
import traceback

print("=== HandlersPDF Test Server ===")
print(f"Python version: {sys.version}")
print(f"Working directory: {os.getcwd()}")

# Test basic imports
try:
    print("Testing imports...")
    from fastapi import FastAPI, File, UploadFile, HTTPException
    from fastapi.middleware.cors import CORSMiddleware
    from fastapi.responses import FileResponse
    import uvicorn
    print("✅ All imports successful")
except Exception as e:
    print(f"❌ Import error: {e}")
    print("Installing missing packages...")
    os.system("pip install fastapi uvicorn python-multipart")
    sys.exit(1)

# Create app
app = FastAPI(title="HandlersPDF Test Server")

# Add CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup directories
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

print(f"📁 Upload directory: {UPLOAD_DIR.absolute()}")
print(f"📁 Files in upload dir: {list(UPLOAD_DIR.glob('*.pdf'))[:5]}")

@app.get("/")
async def root():
    return {
        "message": "HandlersPDF Test Server Running",
        "status": "ok",
        "upload_dir": str(UPLOAD_DIR.absolute()),
        "files_count": len(list(UPLOAD_DIR.glob("*.pdf")))
    }

@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "server": "test-server",
        "upload_dir_exists": UPLOAD_DIR.exists(),
        "files_count": len(list(UPLOAD_DIR.glob("*.pdf")))
    }

@app.get("/api/health")
async def api_health():
    return await health()

@app.get("/api/files")
async def list_files():
    try:
        files = []
        for file_path in UPLOAD_DIR.glob("*.pdf"):
            if file_path.is_file():
                stat = file_path.stat()
                files.append({
                    "filename": file_path.name,
                    "size": stat.st_size,
                    "modified": stat.st_mtime
                })
        
        files.sort(key=lambda x: x['modified'], reverse=True)
        print(f"📋 Returning {len(files)} files")
        return files
        
    except Exception as e:
        print(f"❌ Error listing files: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/uploads/{filename}")
async def serve_file(filename: str):
    import urllib.parse
    
    try:
        decoded_filename = urllib.parse.unquote(filename)
        file_path = UPLOAD_DIR / decoded_filename
        
        print(f"🔍 Serving: {decoded_filename}")
        print(f"🔍 Path: {file_path}")
        print(f"🔍 Exists: {file_path.exists()}")
        
        if not file_path.exists():
            available = [f.name for f in UPLOAD_DIR.glob("*.pdf")]
            print(f"🔍 Available: {available[:10]}")
            raise HTTPException(status_code=404, detail=f"File not found: {decoded_filename}")
        
        return FileResponse(
            file_path,
            media_type="application/pdf",
            headers={"Content-Disposition": f"inline; filename={decoded_filename}"}
        )
        
    except Exception as e:
        print(f"❌ File serve error: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        if not file.filename.lower().endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files allowed")
        
        # Save file
        file_path = UPLOAD_DIR / file.filename
        content = await file.read()
        
        with open(file_path, "wb") as f:
            f.write(content)
        
        print(f"✅ Uploaded: {file.filename} ({len(content)} bytes)")
        
        return {
            "filename": file.filename,
            "size": len(content),
            "message": "Upload successful"
        }
        
    except Exception as e:
        print(f"❌ Upload error: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/upload-fast")
async def upload_fast(file: UploadFile = File(...)):
    return await upload_file(file)

if __name__ == "__main__":
    print("\n🚀 Starting test server...")
    print("📡 URL: http://localhost:8001")
    print("📡 Health: http://localhost:8001/health")
    print("📡 Files: http://localhost:8001/api/files")
    print("📡 Upload: POST http://localhost:8001/api/upload")
    print()
    
    try:
        uvicorn.run(
            app, 
            host="0.0.0.0", 
            port=8001, 
            log_level="info"
        )
    except Exception as e:
        print(f"❌ Server failed: {e}")
        traceback.print_exc()
        input("Press Enter to exit...")
