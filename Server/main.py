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
from routes import pdf, seo, legal, user  # Remove 'server.' prefix
app.include_router(pdf.router, prefix="/api")
app.include_router(seo.router, prefix="/seo")
app.include_router(legal.router, prefix="/legal")
app.include_router(user.router, prefix="/user")

# Create tables if not exist
Base.metadata.create_all(bind=engine)

@app.get("/")
def root():
    return {"message": "Smart PDF Assistant Backend Running"}

@app.get("/health")
def health_check():
    return {"status": "healthy", "message": "Smart PDF Assistant Backend Running"}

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

@app.post("/api/ai-pdf")
async def ai_pdf_endpoint(file: UploadFile = File(...), prompt: str = Form(...)):
    """Highly optimized PDF upload and processing endpoint"""
    
    # Validate file type
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    # Pre-check file size from headers if available
    content_length = file.size
    if content_length and content_length > 50 * 1024 * 1024:  # 50MB limit
        raise HTTPException(status_code=413, detail="File too large. Maximum size is 50MB.")
    
    # Generate unique filename
    unique_filename = f"{uuid.uuid4()}_{file.filename}"
    file_path = UPLOAD_DIR / unique_filename
    
    # Ensure upload directory exists
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    
    # Stream file to disk in chunks to handle large files efficiently
    file_size = 0
    chunk_size = 8192  # 8KB chunks
    
    try:
        with open(file_path, 'wb') as f:
            while True:
                chunk = await file.read(chunk_size)
                if not chunk:
                    break
                file_size += len(chunk)
                
                # Check size limit during streaming
                if file_size > 50 * 1024 * 1024:
                    # Clean up partial file
                    if os.path.exists(file_path):
                        os.remove(file_path)
                    raise HTTPException(status_code=413, detail="File too large. Maximum size is 50MB.")
                
                f.write(chunk)
    except Exception as e:
        # Clean up partial file on error
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"File upload failed: {str(e)}")
    
    # Extract text with optimization - use file path instead of memory
    try:
        import PyPDF2
        
        # Use file path for more efficient processing
        with open(file_path, 'rb') as pdf_file:
            pdf_reader = PyPDF2.PdfReader(pdf_file)
            text_chunks = []
            
            # Process only first 15 pages for better balance of speed and content
            max_pages = min(15, len(pdf_reader.pages))
            
            for i in range(max_pages):
                try:
                    page_text = pdf_reader.pages[i].extract_text() or ""
                    if page_text.strip():
                        text_chunks.append(page_text)
                except:
                    # Skip problematic pages
                    continue
        
        # Combine text and optimize length
        full_text = " ".join(text_chunks)
        context = full_text[:8000] if len(full_text) > 8000 else full_text  # Increased from 5000
        
        # Generate session ID
        session_id = str(uuid.uuid4())
        
        # Store session info efficiently
        pdf_sessions[session_id] = {
            "filename": unique_filename,
            "original_filename": file.filename,
            "upload_time": datetime.now().isoformat(),
            "file_size": file_size,
            "pages_processed": max_pages,
            "text_preview": context[:500]  # Store preview for quick access
        }
        
    except Exception as e:
        # Clean up file if text extraction fails
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Failed to process PDF: {str(e)}")
    
    # Generate quick summary using optimized prompt
    summary = await generate_quick_summary(context, file.filename)
    
    # Store session with summary
    pdf_sessions[session_id]["summary"] = summary
    pdf_sessions[session_id]["chat_history"] = []
    pdf_sessions[session_id]["created_at"] = datetime.now().isoformat()
    
    return JSONResponse({
        "session_id": session_id,
        "filename": unique_filename,
        "original_filename": file.filename,
        "summary": summary,
        "file_size": file_size,
        "pages_processed": max_pages,
        "processing_time": f"{datetime.now().isoformat()}",
        "message": "PDF processed successfully"
    })

async def generate_quick_summary(text: str, filename: str) -> str:
    """Generate a quick summary with highly optimized prompt"""
    # Set your DeepSeek API key here
    api_key = "sk-fdca74dfc9eb4e4191b9f91d4c0feb26"
    
    client = OpenAI(
        api_key=api_key,
        base_url="https://api.deepseek.com"
    )
    
    # Ultra-optimized prompt for fastest processing
    optimized_prompt = f"""Document: {filename}

Summarize this PDF in exactly 3 parts:
1. Type & Purpose: [1 sentence]
2. Key Points: [3 bullet points max]
3. Important Details: [dates, numbers, names - 1 line]

Content: {text[:4000]}"""  # Limit input for faster API processing
    
    try:
        response = client.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": "Provide ultra-concise document summaries. Be direct and factual."},
                {"role": "user", "content": optimized_prompt}
            ],
            max_tokens=250,  # Reduced from 300
            temperature=0.1,  # Lower temperature for faster, more predictable results
            stream=False
        )
        return response.choices[0].message.content
    except Exception as e:
        # Fallback to basic file info if AI fails
        return f"Document: {filename}\nSize: {len(text)} characters\nProcessed successfully. AI summary temporarily unavailable."

@app.post("/api/ai-pdf-questions")
async def ai_pdf_questions(file: UploadFile = File(...)):
    # Read the uploaded PDF file
    file_content = await file.read()
    filename = file.filename.lower()
    questions: List[str] = []

    # Try to extract text from PDF
    try:
        import PyPDF2
        from io import BytesIO
        pdf_reader = PyPDF2.PdfReader(BytesIO(file_content))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() or ""
    except Exception:
        text = ""

    # Use filename and content to generate questions
    if "contract" in filename or "contract" in text.lower():
        questions = [
            "What are the key obligations in this contract?",
            "Who are the parties involved?",
            "What is the contract duration?",
            "Are there any penalties for breach?",
            "What are the payment terms?"
        ]
    elif "report" in filename or "report" in text.lower():
        questions = [
            "What is the main finding of this report?",
            "Who authored the report?",
            "What data sources are referenced?",
            "Are there any recommendations?",
            "What is the time period covered?"
        ]
    elif "invoice" in filename or "invoice" in text.lower():
        questions = [
            "What is the total amount due?",
            "Who is the recipient of this invoice?",
            "What are the payment terms?",
            "What is the invoice date?",
            "Are there any late fees?"
        ]
    else:
        questions = [
            "What is the main topic of this document?",
            "Summarize the key points.",
            "List all important dates mentioned.",
            "Who are the main entities involved?",
            "Are there any action items?"
        ]

    import random
    random.shuffle(questions)
    return {"questions": questions[:3]}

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
async def fast_upload_endpoint(file: UploadFile = File(...)):
    """Ultra-fast file upload without immediate processing"""
    
    # Validate file type
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    # Generate unique filename
    unique_filename = f"{uuid.uuid4()}_{file.filename}"
    file_path = UPLOAD_DIR / unique_filename
    
    # Ensure upload directory exists
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    
    # Stream file to disk efficiently
    file_size = 0
    chunk_size = 16384  # 16KB chunks for faster streaming
    
    try:
        with open(file_path, 'wb') as f:
            while True:
                chunk = await file.read(chunk_size)
                if not chunk:
                    break
                file_size += len(chunk)
                
                # Check size limit during streaming
                if file_size > 50 * 1024 * 1024:
                    if os.path.exists(file_path):
                        os.remove(file_path)
                    raise HTTPException(status_code=413, detail="File too large. Maximum size is 50MB.")
                
                f.write(chunk)
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")
    
    # Generate session ID
    session_id = str(uuid.uuid4())
    
    # Store minimal session info
    pdf_sessions[session_id] = {
        "filename": unique_filename,
        "original_filename": file.filename,
        "upload_time": datetime.now().isoformat(),
        "file_size": file_size,
        "status": "uploaded",
        "processed": False
    }
    
    return JSONResponse({
        "session_id": session_id,
        "filename": unique_filename,
        "original_filename": file.filename,
        "file_size": file_size,
        "upload_time": datetime.now().isoformat(),
        "message": "File uploaded successfully"
    })

@app.post("/api/process-pdf/{session_id}")
async def process_uploaded_pdf(session_id: str, prompt: str = Form("Please analyze this PDF and provide a summary.")):
    """Process an already uploaded PDF file"""
    
    if session_id not in pdf_sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session = pdf_sessions[session_id]
    if session.get("processed", False):
        return JSONResponse({
            "session_id": session_id,
            "summary": session.get("summary", ""),
            "message": "PDF already processed"
        })
    
    file_path = UPLOAD_DIR / session["filename"]
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    
    # Process PDF text extraction
    try:
        import PyPDF2
        
        with open(file_path, 'rb') as pdf_file:
            pdf_reader = PyPDF2.PdfReader(pdf_file)
            text_chunks = []
            
            # Process only first 15 pages
            max_pages = min(15, len(pdf_reader.pages))
            
            for i in range(max_pages):
                try:
                    page_text = pdf_reader.pages[i].extract_text() or ""
                    if page_text.strip():
                        text_chunks.append(page_text)
                except:
                    continue
        
        # Combine text
        full_text = " ".join(text_chunks)
        context = full_text[:8000] if len(full_text) > 8000 else full_text
        
        # Generate summary
        summary = await generate_quick_summary(context, session["original_filename"])
        
        # Update session
        session["summary"] = summary
        session["chat_history"] = []
        session["processed"] = True
        session["pages_processed"] = max_pages
        session["text_preview"] = context[:500]
        
        return JSONResponse({
            "session_id": session_id,
            "summary": summary,
            "pages_processed": max_pages,
            "message": "PDF processed successfully"
        })
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    
    # Get port from environment variable or use 8001 as default
    port = int(os.getenv("PORT", 8001))
    host = os.getenv("HOST", "0.0.0.0")
    
    print(f"Starting server on {host}:{port}")
    
    try:
        uvicorn.run(app, host=host, port=port)
    except OSError as e:
        if "Address already in use" in str(e) or "10048" in str(e):
            # Try alternative ports
            for alt_port in [8001, 8002, 8003, 8004, 8005]:
                if alt_port != port:
                    try:
                        print(f"Port {port} is busy, trying port {alt_port}")
                        uvicorn.run(app, host=host, port=alt_port)
                        break
                    except OSError:
                        continue
            else:
                print(f"Error: All ports are busy. Please stop other services or set a custom PORT environment variable.")
                print(f"Original error: {e}")
        else:
            raise e