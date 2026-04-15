import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Skip dotenv for now - it's optional
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    print("Warning: python-dotenv not installed, skipping .env loading")

from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from typing import List, Dict, Optional
from pathlib import Path
import uuid
from datetime import datetime
import json
from pydantic import BaseModel
import urllib.parse
import traceback

app = FastAPI()

# Add CORS middleware with optimized settings
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://127.0.0.1:3000", "http://127.0.0.1:3001", "http://127.0.0.1:3002"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    max_age=3600,  # Cache preflight requests for 1 hour
)

# Global storage for PDF sessions (in production, use database)
pdf_sessions = {}

# Upload directory
UPLOAD_DIR = Path(os.path.join(os.path.dirname(__file__), "uploads"))
UPLOAD_DIR.mkdir(exist_ok=True)

print(f"📁 Upload directory: {UPLOAD_DIR.absolute()}")
print(f"📁 Directory exists: {UPLOAD_DIR.exists()}")

@app.get("/")
async def root():
    return {"message": "HandlersPDF Backend API", "status": "running"}

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "upload_dir": str(UPLOAD_DIR.absolute()),
        "upload_dir_exists": UPLOAD_DIR.exists(),
        "active_sessions": len(pdf_sessions)
    }

@app.get("/api/health")
async def api_health():
    return await health_check()

@app.post("/api/upload-fast")
async def upload_file_fast(file: UploadFile = File(...)):
    """Fast PDF upload endpoint"""
    try:
        if not file.filename.lower().endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are allowed")
        
        # Generate unique filename
        session_id = str(uuid.uuid4())
        file_extension = Path(file.filename).suffix
        unique_filename = f"{session_id}_{file.filename}"
        file_path = UPLOAD_DIR / unique_filename
        
        # Save file
        content = await file.read()
        with open(file_path, "wb") as buffer:
            buffer.write(content)
        
        # Store session info
        pdf_sessions[session_id] = {
            "filename": file.filename,
            "file_path": str(file_path),
            "unique_filename": unique_filename,
            "upload_time": datetime.now(),
            "size": len(content)
        }
        
        print(f"✅ Uploaded: {file.filename} -> {unique_filename} ({len(content)} bytes)")
        
        return {
            "session_id": session_id,
            "filename": file.filename,
            "unique_filename": unique_filename,
            "size": len(content),
            "status": "uploaded"
        }
        
    except Exception as e:
        print(f"❌ Upload error: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    """Standard PDF upload endpoint"""
    return await upload_file_fast(file)

@app.delete("/api/session/{session_id}")
async def delete_session(session_id: str):
    if session_id not in pdf_sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    
    del pdf_sessions[session_id]
    return {"message": "Session deleted successfully"}

@app.get("/api/files")
async def list_uploaded_files():
    """List all uploaded PDF files"""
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
async def serve_uploaded_file(filename: str):
    """Serve uploaded PDF files"""
    try:
        # URL decode the filename to handle spaces and special characters
        decoded_filename = urllib.parse.unquote(filename)
        file_path = UPLOAD_DIR / decoded_filename
        
        print(f"🔍 Requested filename: {filename}")
        print(f"🔍 Decoded filename: {decoded_filename}")
        print(f"🔍 File path: {file_path}")
        print(f"🔍 File exists: {file_path.exists()}")
        print(f"🔍 Upload directory: {UPLOAD_DIR}")
        
        if not file_path.exists():
            # List available files for debugging
            available_files = [f.name for f in UPLOAD_DIR.iterdir() if f.is_file()]
            print(f"🔍 Available files: {available_files}")
            raise HTTPException(status_code=404, detail=f"File not found: {decoded_filename}")
        
        # Check if it's actually a file (not a directory)
        if not file_path.is_file():
            raise HTTPException(status_code=404, detail=f"Path is not a file: {decoded_filename}")
            
        return FileResponse(
            file_path,
            media_type="application/pdf",
            headers={"Content-Disposition": f"inline; filename={decoded_filename}"}
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error serving file {filename}: {str(e)}")
        print(f"❌ Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting HandlersPDF Server (Simplified)...")
    print("📡 Server URL: http://localhost:8001")
    print("📡 Health Check: http://localhost:8001/health")
    print("📡 File List: http://localhost:8001/api/files")
    print("")
    uvicorn.run(app, host="0.0.0.0", port=8001)
