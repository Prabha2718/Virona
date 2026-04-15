import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Skip problematic imports for now
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    print("Warning: python-dotenv not available")

from fastapi import FastAPI, File, UploadFile, HTTPException, Form, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse, StreamingResponse
from typing import List, Dict, Optional
from pathlib import Path
import uuid
from datetime import datetime
import json
from pydantic import BaseModel

# Skip problematic imports temporarily
# from models import User, Base
# from db import SessionLocal, engine
# from routes.pdf import SummaryResponse, ChatResponse, ChatRequest, extract_pdf_text, get_pdf_summary, chat_about_pdf
# from openai import OpenAI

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

# Skip problematic router includes temporarily
# from routes import pdf, user  # Remove 'server.' prefix and unused imports
# app.include_router(pdf.router, prefix="/api")
# app.include_router(user.router, prefix="/user")

# Skip database setup temporarily
# Base.metadata.create_all(bind=engine)

@app.get("/")
def root():
    return {"message": "Smart PDF Assistant Backend Running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "message": "Server is running properly"}

@app.get("/api/session/{session_id}")
async def get_session(session_id: str):
    """Get session information"""
    # from routes.pdf import pdf_sessions
    if session_id not in pdf_sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session = pdf_sessions[session_id]
    return {
        "session_id": session_id,
        "filename": session.get("filename", ""),
        "summary": session.get("summary", ""),
        "chat_history": session.get("chat_history", []),
        "created_at": session.get("created_at", "")
    }

@app.delete("/api/session/{session_id}")
async def delete_session(session_id: str):
    """Delete session"""
    # from routes.pdf import pdf_sessions
    if session_id not in pdf_sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    
    del pdf_sessions[session_id]
    return {"message": "Session deleted successfully"}

@app.api_route("/uploads/{filename}", methods=["GET", "HEAD"])
async def serve_uploaded_file(request: Request, filename: str):
    """Serve uploaded PDF files"""
    import urllib.parse
    import traceback
    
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
        
        # For HEAD requests, just return headers without file content
        if request.method == "HEAD":
            from fastapi.responses import Response
            return Response(
                status_code=200,
                media_type="application/pdf",
                headers={
                    "Content-Disposition": f"inline; filename={decoded_filename}",
                    "Content-Length": str(file_path.stat().st_size)
                }
            )
            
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

@app.post("/api/upload-fast")
async def upload_pdf_fast(file: UploadFile = File(...)):
    """Fast PDF upload endpoint for FileUploader component"""
    try:
        # Validate file type
        if not file.filename.endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are supported")
        
        # Generate unique filename for storage but keep original name
        unique_filename = f"{uuid.uuid4()}_{file.filename}"
        file_path = UPLOAD_DIR / unique_filename
        
        # Save file
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        # Create session
        session_id = str(uuid.uuid4())
        pdf_sessions[session_id] = {
            "filename": unique_filename,  # Stored filename with UUID
            "original_filename": file.filename,  # Original filename for display
            "file_path": str(file_path),
            "summary": "",
            "chat_history": [],
            "created_at": datetime.now().isoformat()
        }
        
        return {
            "message": "File uploaded successfully",
            "filename": unique_filename,  # Backend storage name
            "original_filename": file.filename,  # Original name for frontend display
            "display_name": file.filename,  # What to show in UI
            "session_id": session_id,
            "status": "uploaded"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    """Standard PDF upload endpoint"""
    return await upload_pdf_fast(file)

# Import legal_analysis router
from routes.legal_analysis import router as legal_analysis_router

# Include routers
# app.include_router(pdf.router, prefix="/api")
# app.include_router(user.router, prefix="/user")
app.include_router(legal_analysis_router)

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting HandlersPDF Backend Server...")
    print(f"📁 Upload directory: {UPLOAD_DIR.absolute()}")
    print(f"📡 Server will be available at: http://localhost:8001")
    print(f"📡 Health check: http://localhost:8001/health")
    print(f"� Upload endpoint: http://localhost:8001/api/upload")
    print("💡 Press Ctrl+C to stop the server")
    print("=" * 50)
    
    try:
        uvicorn.run(app, host="0.0.0.0", port=8001, log_level="info")
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
    except Exception as e:
        print(f"❌ Server error: {e}")
        import traceback
        traceback.print_exc()
