#!/usr/bin/env python3
"""Simplified HandlersPDF Server for Testing"""

import os
import sys
from pathlib import Path
import urllib.parse
from typing import List
import traceback

# Ensure we can import FastAPI
try:
    from fastapi import FastAPI, File, UploadFile, HTTPException
    from fastapi.middleware.cors import CORSMiddleware
    from fastapi.responses import JSONResponse, FileResponse
    from fastapi.staticfiles import StaticFiles
    import uvicorn
except ImportError as e:
    print(f"Missing dependencies: {e}")
    print("Please run: pip install fastapi uvicorn python-multipart")
    sys.exit(1)

# Create FastAPI app
app = FastAPI(title="HandlersPDF Server", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, be more specific
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup upload directory
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

print(f"📁 Upload directory: {UPLOAD_DIR.absolute()}")
print(f"📁 Directory exists: {UPLOAD_DIR.exists()}")

@app.get("/")
async def root():
    """Root endpoint"""
    return {"message": "HandlersPDF Server is running", "status": "ok"}

@app.get("/health")
async def health():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "upload_dir": str(UPLOAD_DIR.absolute()),
        "upload_dir_exists": UPLOAD_DIR.exists()
    }

@app.get("/api/files")
async def list_files():
    """List all PDF files in uploads directory"""
    try:
        files = []
        if UPLOAD_DIR.exists():
            for file_path in UPLOAD_DIR.iterdir():
                if file_path.is_file() and file_path.suffix.lower() == '.pdf':
                    stat = file_path.stat()
                    files.append({
                        "filename": file_path.name,
                        "size": stat.st_size,
                        "modified": stat.st_mtime
                    })
        
        # Sort by modification time (newest first)
        files.sort(key=lambda x: x['modified'], reverse=True)
        
        print(f"📋 Listed {len(files)} files")
        return files
        
    except Exception as e:
        print(f"❌ Error listing files: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/uploads/{filename}")
async def serve_file(filename: str):
    """Serve uploaded PDF files"""
    try:
        # URL decode the filename
        decoded_filename = urllib.parse.unquote(filename)
        file_path = UPLOAD_DIR / decoded_filename
        
        print(f"🔍 Requested: {filename}")
        print(f"🔍 Decoded: {decoded_filename}")
        print(f"🔍 Path: {file_path}")
        print(f"🔍 Exists: {file_path.exists()}")
        
        if not file_path.exists():
            # List available files for debugging
            available = [f.name for f in UPLOAD_DIR.iterdir() if f.is_file()]
            print(f"🔍 Available files: {available}")
            raise HTTPException(status_code=404, detail=f"File not found: {decoded_filename}")
        
        if not file_path.is_file():
            raise HTTPException(status_code=404, detail=f"Not a file: {decoded_filename}")
        
        return FileResponse(
            file_path,
            media_type="application/pdf",
            headers={"Content-Disposition": f"inline; filename={decoded_filename}"}
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ File serve error: {e}")
        print(f"❌ Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    """Upload a PDF file"""
    try:
        # Check if it's a PDF
        if not file.filename.lower().endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are allowed")
        
        # Save the file
        file_path = UPLOAD_DIR / file.filename
        
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        print(f"✅ Uploaded: {file.filename} ({len(content)} bytes)")
        
        return {
            "filename": file.filename,
            "size": len(content),
            "message": "File uploaded successfully"
        }
        
    except Exception as e:
        print(f"❌ Upload error: {e}")
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

if __name__ == "__main__":
    print("🚀 Starting HandlersPDF Server...")
    print("📡 Server URL: http://localhost:8001")
    print("📡 Health Check: http://localhost:8001/health")
    print("📡 File List: http://localhost:8001/api/files")
    print("")
    
    try:
        uvicorn.run(
            app, 
            host="0.0.0.0", 
            port=8001, 
            log_level="info",
            reload=False
        )
    except Exception as e:
        print(f"❌ Server failed to start: {e}")
        traceback.print_exc()
