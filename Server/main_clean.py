import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, File, UploadFile, HTTPException, Form, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse, StreamingResponse
from typing import List, Dict, Optional
from models import User, Base
from db import SessionLocal, engine
import shutil
from pathlib import Path
import uuid
from datetime import datetime
import json
from pydantic import BaseModel
from routes.pdf import SummaryResponse, ChatResponse, ChatRequest, extract_pdf_text, get_pdf_summary, chat_about_pdf
from openai import OpenAI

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

# Include routers for each module
from routes import pdf, user  # Remove 'server.' prefix and unused imports
app.include_router(pdf.router, prefix="/api")
app.include_router(user.router, prefix="/user")

# Create tables if not exist
Base.metadata.create_all(bind=engine)

@app.get("/")
def root():
    return {"message": "Smart PDF Assistant Backend Running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "message": "Server is running properly"}

@app.get("/api/session/{session_id}")
async def get_session(session_id: str):
    """Get session information"""
    from routes.pdf import pdf_sessions
    if session_id not in pdf_sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session = pdf_sessions[session_id]
    return {
        "session_id": session_id,
        "filename": session["filename"],
        "summary": session["summary"],
        "chat_history": session["chat_history"],
        "created_at": session["created_at"]
    }

@app.delete("/api/session/{session_id}")
async def delete_session(session_id: str):
    """Delete session"""
    from routes.pdf import pdf_sessions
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
        return {"files": files}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list files: {str(e)}")

@app.get("/uploads/{filename}")
async def serve_uploaded_file(filename: str):
    """Serve uploaded PDF files"""
    import urllib.parse
    
    # URL decode the filename to handle spaces and special characters
    decoded_filename = urllib.parse.unquote(filename)
    file_path = UPLOAD_DIR / decoded_filename
    
    print(f"🔍 Requested filename: {filename}")
    print(f"🔍 Decoded filename: {decoded_filename}")
    print(f"🔍 File path: {file_path}")
    print(f"🔍 File exists: {file_path.exists()}")
    
    if file_path.exists():
        return FileResponse(file_path)
    else:
        raise HTTPException(status_code=404, detail="File not found")

@app.post("/api/upload-fast")
async def upload_pdf_fast(file: UploadFile = File(...)):
    """Fast PDF upload endpoint for FileUploader component"""
    try:
        # Validate file type
        if not file.filename.endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are supported")
        
        # Generate unique filename
        unique_filename = f"{uuid.uuid4()}_{file.filename}"
        file_path = UPLOAD_DIR / unique_filename
        
        # Save file
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        # Create session
        session_id = str(uuid.uuid4())
        pdf_sessions[session_id] = {
            "filename": unique_filename,
            "file_path": str(file_path),
            "summary": "",
            "chat_history": [],
            "created_at": datetime.now().isoformat()
        }
        
        return {
            "message": "File uploaded successfully",
            "filename": unique_filename,
            "session_id": session_id,
            "status": "uploaded"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@app.post("/api/process-pdf/{session_id}")
async def process_pdf_session(session_id: str, options: dict = {}):
    """Process uploaded PDF and generate summary"""
    try:
        if session_id not in pdf_sessions:
            raise HTTPException(status_code=404, detail="Session not found")
        
        session = pdf_sessions[session_id]
        file_path = session["file_path"]
        
        # Extract text from PDF
        try:
            text = extract_pdf_text(file_path)
            if len(text.strip()) < 10:
                raise HTTPException(status_code=400, detail="PDF appears to be empty or unreadable")
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to extract text: {str(e)}")
        
        # Generate summary
        try:
            summary = get_pdf_summary(text)
            session["summary"] = summary
            
            return {
                "session_id": session_id,
                "summary": summary,
                "filename": session["filename"],
                "status": "processed"
            }
        except Exception as e:
            # Return basic info if AI summary fails
            summary = f"Document processed successfully. Content length: {len(text)} characters."
            session["summary"] = summary
            
            return {
                "session_id": session_id,
                "summary": summary,
                "filename": session["filename"],
                "status": "processed_basic"
            }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
