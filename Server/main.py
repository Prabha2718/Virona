import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse, StreamingResponse
from openai import OpenAI
from typing import List
from models import User, Base
from db import SessionLocal, engine
import shutil
from pathlib import Path
import uuid

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000", "http://127.0.0.1:3001"],  # React dev server
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Create uploads directory if it doesn't exist
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# Include routers for each module
from routes import pdf, seo, legal, user  # Remove 'server.' prefix
app.include_router(pdf.router, prefix="/pdf")
app.include_router(seo.router, prefix="/seo")
app.include_router(legal.router, prefix="/legal")
app.include_router(user.router, prefix="/user")

# Create tables if not exist
Base.metadata.create_all(bind=engine)

@app.get("/")
def root():
    return {"message": "Smart PDF Assistant Backend Running"}

@app.post("/api/ai-pdf")
async def ai_pdf_endpoint(file: UploadFile = File(...), prompt: str = Form(...)):
    # Read the uploaded PDF file
    file_content = await file.read()
    # For demonstration, just use the first 3000 characters as context
    try:
        import PyPDF2
        from io import BytesIO
        pdf_reader = PyPDF2.PdfReader(BytesIO(await file.read()))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() or ""
        context = text[:3000]
    except Exception as e:
        context = "Could not extract text from PDF."

    # Set your DeepSeek API key here
    api_key = "sk-fdca74dfc9eb4e4191b9f91d4c0feb26"

    client = OpenAI(
        api_key=api_key,
        base_url="https://api.deepseek.com"
    )

    messages = [
        {"role": "system", "content": "You are a helpful assistant"},
        {"role": "user", "content": f"PDF Content: {context}\n\nUser prompt: {prompt}"}
    ]

    try:
        response = client.chat.completions.create(
            model="deepseek-chat",
            messages=messages,
            stream=False
        )
        answer = response.choices[0].message.content
    except Exception as e:
        answer = f"Error communicating with DeepSeek API: {str(e)}"

    return JSONResponse({
        "answer": answer
    })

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

@app.post("/pdf/upload")
async def upload_pdf(file: UploadFile = File(...)):
    """Upload a PDF file"""
    try:
        # Validate file type
        if not file.content_type == "application/pdf":
            raise HTTPException(status_code=400, detail="Only PDF files are allowed")
        
        # Generate unique filename
        file_extension = Path(file.filename).suffix
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = UPLOAD_DIR / unique_filename
        
        # Save the uploaded file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        return {
            "success": True,
            "filename": unique_filename,
            "original_name": file.filename,
            "size": file_path.stat().st_size,
            "message": "File uploaded successfully"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@app.get("/pdf/file")
async def get_pdf_file(filename: str):
    """Serve a PDF file"""
    file_path = UPLOAD_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        headers={"Content-Disposition": f"inline; filename={filename}"}
    )

@app.get("/pdf/download")
async def download_pdf(filename: str, as_docx: bool = False):
    """Download a PDF file, optionally converted to DOCX"""
    file_path = UPLOAD_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    if as_docx:
        # TODO: Implement PDF to DOCX conversion
        raise HTTPException(status_code=501, detail="DOCX conversion not implemented yet")
    
    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@app.post("/pdf/chat")
async def chat_with_pdf(request: dict):
    """Chat with PDF - non-streaming version"""
    filename = request.get("filename")
    question = request.get("question")
    
    if not filename or not question:
        raise HTTPException(status_code=400, detail="Filename and question are required")
    
    # TODO: Implement actual PDF chat functionality
    return {
        "answer": f"This is a mock response to: {question}. PDF analysis of {filename} would go here."
    }

@app.post("/pdf/chat/stream")
async def chat_with_pdf_stream(request: dict):
    """Chat with PDF - streaming version"""
    filename = request.get("filename")
    question = request.get("question")
    
    if not filename or not question:
        raise HTTPException(status_code=400, detail="Filename and question are required")
    
    def generate_response():
        # TODO: Implement actual streaming PDF chat
        response = f"This is a streaming mock response to: {question}. PDF analysis of {filename} would go here."
        for chunk in response.split():
            yield f"{chunk} "
    
    return StreamingResponse(generate_response(), media_type="text/plain")

@app.post("/pdf/edit")
async def edit_pdf(request: dict):
    """Edit PDF content"""
    # TODO: Implement PDF editing functionality
    return {"success": False, "error": "PDF editing not implemented yet"}

@app.post("/user/use_credit")
async def use_credit(username: str, feature: str):
    """Mock credit system"""
    # TODO: Implement actual credit system
    return {"credits": 100, "used": 1}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)