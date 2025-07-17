from fastapi import APIRouter, UploadFile, File, HTTPException
import os
from utils import pdf_utils  # Remove 'server.' prefix
from utils import pdf_memory  # Remove 'server.' prefix
from utils import docx_utils  # Remove 'server.' prefix
import openai
import os as osmod
from fastapi.responses import FileResponse, StreamingResponse
import json
import fitz  # PyMuPDF for PDF editing
import requests
import io
from typing import List, Dict, Optional
from PyPDF2 import PdfReader
import uuid
from datetime import datetime
from pydantic import BaseModel
import os
from pathlib import Path

# Get UPLOAD_DIR directly to avoid import issues
UPLOAD_DIR = Path(os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads"))

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

router = APIRouter()

# OpenRouter configuration
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1/chat/completions"

# Import memory storage
from utils import pdf_memory

# Global storage for PDF sessions (in production, use database)
pdf_sessions = {}

# Pydantic models for OpenRouter
class ChatMessageModel(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    session_id: str
    message: str
    chat_history: Optional[List[ChatMessageModel]] = []

class ChatResponse(BaseModel):
    response: str
    session_id: str
    timestamp: str

class SummaryResponse(BaseModel):
    summary: str
    session_id: str
    filename: str
    timestamp: str

# OpenRouter helper functions
def extract_pdf_text(pdf_file) -> str:
    """Extract text from PDF file using multiple methods"""
    try:
        # Method 1: PyPDF2
        if isinstance(pdf_file, bytes):
            pdf_file = io.BytesIO(pdf_file)
        
        try:
            reader = PdfReader(pdf_file)
            text = ""
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
            
            if text.strip():
                return text
        except Exception as e:
            print(f"⚠️  PyPDF2 failed: {e}")
        
        # Method 2: PyMuPDF (fitz) as fallback
        try:
            if isinstance(pdf_file, io.BytesIO):
                pdf_file.seek(0)
                pdf_bytes = pdf_file.read()
            else:
                pdf_bytes = pdf_file
            
            doc = fitz.open(stream=pdf_bytes, filetype="pdf")
            text = ""
            for page in doc:
                text += page.get_text() + "\n"
            doc.close()
            
            if text.strip():
                return text
        except Exception as e:
            print(f"⚠️  PyMuPDF failed: {e}")
        
        # If both methods fail, return an error message
        return "Could not extract text from PDF. The PDF might be image-based or corrupted."
        
    except Exception as e:
        raise Exception(f"Failed to extract PDF text: {str(e)}")

def ask_openrouter_ai(messages: List[Dict], model: str = "tngtech/deepseek-r1t2-chimera:free") -> Dict:
    """Send messages to OpenRouter AI"""
    
    # Check if API key is available and valid
    if not OPENROUTER_API_KEY:
        raise Exception("OpenRouter API key not configured. Please set OPENROUTER_API_KEY in .env file.")
    
    if OPENROUTER_API_KEY == "YOUR_OPENROUTER_API_KEY_HERE":
        raise Exception("Please replace the placeholder API key with your actual OpenRouter API key from https://openrouter.ai/keys")
    
    if not OPENROUTER_API_KEY.startswith("sk-or-"):
        raise Exception("OpenRouter API key should start with 'sk-or-'. Please get a valid key from https://openrouter.ai/keys")
    
    try:
        print(f"🤖 Making AI request with model: {model}")
        
        headers = {
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "PDF Chat Assistant"
        }
        
        data = {
            "model": model,
            "messages": messages,
            "max_tokens": 4000,
            "temperature": 0.7
        }
        
        print(f"🌐 Sending request to: {OPENROUTER_BASE_URL}")
        response = requests.post(
            OPENROUTER_BASE_URL,
            headers=headers,
            data=json.dumps(data),
            timeout=30
        )
        
        print(f"📡 Response status: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ AI response successful")
            return result
        elif response.status_code == 401:
            error_msg = "Invalid API key or authentication failed. Please check your OpenRouter API key."
            print(f"❌ {error_msg}")
            raise Exception(error_msg)
        else:
            error_msg = f"API request failed: {response.status_code} - {response.text}"
            print(f"❌ {error_msg}")
            raise Exception(error_msg)
            
    except Exception as e:
        error_msg = f"AI request failed: {str(e)}"
        print(f"❌ {error_msg}")
        raise Exception(error_msg)

def get_pdf_summary(pdf_text: str) -> str:
    """Get summary of PDF content"""
    print(f"📝 Getting summary for text with {len(pdf_text)} characters")
    
    # Check if API key is available and valid
    if not OPENROUTER_API_KEY:
        print("❌ OPENROUTER_API_KEY is not set")
        return "Summary generation failed: OpenRouter API key not configured. Please set OPENROUTER_API_KEY in .env file."
    
    if OPENROUTER_API_KEY == "YOUR_OPENROUTER_API_KEY_HERE":
        print("❌ OPENROUTER_API_KEY is placeholder")
        return "Summary generation failed: Please replace the placeholder API key with your actual OpenRouter API key from https://openrouter.ai/keys"
    
    if not OPENROUTER_API_KEY.startswith("sk-or-"):
        print("❌ OPENROUTER_API_KEY has wrong format")
        return "Summary generation failed: OpenRouter API key should start with 'sk-or-'. Please get a valid key from https://openrouter.ai/keys"
    
    # Truncate text if too long (keeping first 6000 chars for context)
    truncated_text = pdf_text[:6000] if len(pdf_text) > 6000 else pdf_text
    print(f"📝 Using {len(truncated_text)} characters for summary")
    
    messages = [
        {
            "role": "user",
            "content": f"Please provide a comprehensive summary of this document:\n\n{truncated_text}"
        }
    ]
    
    try:
        response = ask_openrouter_ai(messages)
        print("✅ AI response received")
        return response["choices"][0]["message"]["content"]
    except Exception as e:
        print(f"❌ AI request failed: {e}")
        return f"Summary generation failed: {str(e)}"

def chat_about_pdf(pdf_text: str, user_question: str, chat_history: List[Dict] = None) -> str:
    """Chat about PDF content with context"""
    # Truncate PDF text if too long
    truncated_text = pdf_text[:5000] if len(pdf_text) > 5000 else pdf_text
    
    messages = [
        {
            "role": "system",
            "content": f"You are a helpful assistant analyzing this document:\n\n{truncated_text}\n\nAnswer questions based on the document content."
        }
    ]
    
    # Add chat history if provided
    if chat_history:
        messages.extend(chat_history[-5:])  # Keep last 5 messages for context
    
    # Add current user question
    messages.append({
        "role": "user",
        "content": user_question
    })
    
    response = ask_openrouter_ai(messages)
    return response["choices"][0]["message"]["content"]

@router.get("/health")
async def health_check():
    return {"status": "ok", "message": "PDF service is running"}

@router.post("/upload", response_model=SummaryResponse)
async def upload_pdf_openrouter(file: UploadFile = File(...)):
    """Upload PDF and get summary using OpenRouter"""
    try:
        print(f"📁 Upload started for file: {file.filename}")
        
        # Validate file type
        if not file.filename.endswith('.pdf'):
            print(f"❌ Invalid file type: {file.filename}")
            raise HTTPException(status_code=400, detail="Only PDF files are supported")
        
        # Read file content
        content = await file.read()
        print(f"📄 File content read: {len(content)} bytes")
        
        # Extract text from PDF
        try:
            pdf_text = extract_pdf_text(content)
            print(f"📝 Text extracted: {len(pdf_text)} characters")
        except Exception as e:
            print(f"❌ Text extraction failed: {e}")
            raise HTTPException(status_code=400, detail=f"Could not extract text from PDF: {str(e)}")
        
        if not pdf_text.strip() or pdf_text.startswith("Could not extract text"):
            print(f"⚠️  Limited text extraction: {pdf_text[:100]}...")
            # If we can't extract text, provide a generic summary
            summary = "PDF uploaded successfully. The document may contain images or be in a format that requires manual review."
            
            # Generate session ID
            session_id = str(uuid.uuid4())
            print(f"🔑 Session ID generated: {session_id}")
            
            # Save uploaded file for preview (overwrite if exists)
            file_path = os.path.join(UPLOAD_DIR, file.filename)
            with open(file_path, "wb") as f:
                f.write(content)
            print(f"💾 File saved to: {file_path}")
            
            # Store session data with limited text
            pdf_sessions[session_id] = {
                "filename": file.filename,
                "pdf_text": pdf_text,
                "summary": summary,
                "chat_history": [],
                "created_at": datetime.now().isoformat()
            }
            print(f"💾 Session data stored for: {session_id}")
            
            # Also store in memory for backward compatibility
            pdf_memory.pdf_text_store[file.filename] = pdf_text
            print("💾 PDF text stored in memory")
            
            return SummaryResponse(
                summary=summary,
                session_id=session_id,
                filename=file.filename,
                timestamp=datetime.now().isoformat()
            )
        
        # Generate session ID
        session_id = str(uuid.uuid4())
        print(f"🔑 Session ID generated: {session_id}")
        
        # Save uploaded file for preview (overwrite if exists)
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as f:
            f.write(content)
        print(f"💾 File saved to: {file_path}")
        
        # Get summary
        try:
            print("🤖 Requesting AI summary...")
            summary = get_pdf_summary(pdf_text)
            print(f"📋 Summary generated: {len(summary)} characters")
        except Exception as e:
            print(f"❌ Summary generation failed: {e}")
            raise HTTPException(status_code=500, detail=f"Could not generate summary: {str(e)}")
        
        # Store session data
        pdf_sessions[session_id] = {
            "filename": file.filename,
            "pdf_text": pdf_text,
            "summary": summary,
            "chat_history": [],
            "created_at": datetime.now().isoformat()
        }
        print(f"💾 Session data stored for: {session_id}")
        
        # Also store in memory for backward compatibility
        pdf_memory.pdf_text_store[file.filename] = pdf_text
        print("💾 PDF text stored in memory")
        
        return SummaryResponse(
            summary=summary,
            session_id=session_id,
            filename=file.filename,
            timestamp=datetime.now().isoformat()
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Unexpected error in upload: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error processing PDF: {str(e)}")

@router.post("/chat", response_model=ChatResponse)
async def chat_with_pdf_openrouter(request: ChatRequest):
    """Chat about uploaded PDF using OpenRouter"""
    try:
        # Check if session exists
        if request.session_id not in pdf_sessions:
            raise HTTPException(status_code=404, detail="Session not found")
        
        session = pdf_sessions[request.session_id]
        pdf_text = session["pdf_text"]
        
        # Convert chat history to dict format
        chat_history = [{"role": msg.role, "content": msg.content} for msg in request.chat_history]
        
        # Get AI response
        ai_response = chat_about_pdf(pdf_text, request.message, chat_history)
        
        # Update session chat history
        session["chat_history"].extend([
            {"role": "user", "content": request.message},
            {"role": "assistant", "content": ai_response}
        ])
        
        return ChatResponse(
            response=ai_response,
            session_id=request.session_id,
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error in chat: {str(e)}")

@router.post("/chat-legacy")
async def chat_with_pdf(payload: dict):
    filename = payload.get("filename")
    question = payload.get("question")
    if not filename or not question:
        raise HTTPException(status_code=422, detail="filename and question are required.")
    text = pdf_memory.pdf_text_store.get(filename)
    if not text:
        raise HTTPException(status_code=404, detail="PDF not found. Upload first.")
    prompt = f"The following is the content of a PDF document.\n\n{text[:3000]}\n\nUser question: {question}\n\nAnswer:"

    api_key = osmod.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="OPENAI_API_KEY environment variable is not set. Please set your DeepSeek API key.")
    client = openai.OpenAI(
        api_key=api_key,
        base_url=osmod.getenv("OPENAI_BASE_URL", "https://api.deepseek.com/v1")
    )
    response = client.chat.completions.create(
        model="deepseek-chat",
        messages=[
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": prompt}
        ],
        max_tokens=256,
        temperature=0.2
    )
    answer = response.choices[0].message.content.strip()
    return {"question": question, "answer": answer}

@router.post("/chat/stream")
async def chat_with_pdf_stream(payload: dict):
    filename = payload.get("filename")
    question = payload.get("question")
    if not filename or not question:
        raise HTTPException(status_code=422, detail="filename and question are required.")
    text = pdf_memory.pdf_text_store.get(filename)
    if not text:
        raise HTTPException(status_code=404, detail="PDF not found. Upload first.")
    prompt = f"The following is the content of a PDF document.\n\n{text[:3000]}\n\nUser question: {question}\n\nAnswer:"

    api_key = osmod.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="OPENAI_API_KEY environment variable is not set. Please set your DeepSeek API key.")
    client = openai.OpenAI(
        api_key=api_key,
        base_url=osmod.getenv("OPENAI_BASE_URL", "https://api.deepseek.com/v1")
    )
    def event_stream():
        response = client.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=256,
            temperature=0.2,
            stream=True
        )
        answer = ""
        for chunk in response:
            if chunk.choices and chunk.choices[0].delta and chunk.choices[0].delta.content:
                answer += chunk.choices[0].delta.content
                yield json.dumps({"question": question, "answer": answer}) + "\n"
    return StreamingResponse(event_stream(), media_type="application/json")

@router.post("/download")
async def download_pdf_content(filename: str, as_docx: bool = False):
    text = pdf_memory.pdf_text_store.get(filename)
    if not text:
        raise HTTPException(status_code=404, detail="PDF not found. Upload first.")
    if as_docx:
        export_dir = os.path.join(os.path.dirname(__file__), '../exports')
        docx_filename = filename.rsplit('.', 1)[0] + '.docx'
        export_path = docx_utils.save_text_as_docx(text, docx_filename, export_dir)
        return FileResponse(export_path, media_type='application/vnd.openxmlformats-officedocument.wordprocessingml.document', filename=docx_filename)
    else:
        export_dir = os.path.join(os.path.dirname(__file__), '../exports')
        txt_filename = filename.rsplit('.', 1)[0] + '.txt'
        export_path = os.path.join(export_dir, txt_filename)
        with open(export_path, 'w', encoding='utf-8') as f:
            f.write(text)
        return FileResponse(export_path, media_type='text/plain', filename=txt_filename)

@router.get("/file")
def get_pdf_file(filename: str):
    print(f"📁 Serving file: {filename}")
    print(f"📁 UPLOAD_DIR: {UPLOAD_DIR}")
    print(f"📁 UPLOAD_DIR type: {type(UPLOAD_DIR)}")
    print(f"📁 UPLOAD_DIR exists: {os.path.exists(UPLOAD_DIR)}")
    
    # Convert Path to string for os.path.join compatibility
    upload_dir_str = str(UPLOAD_DIR)
    file_path = os.path.join(upload_dir_str, filename)
    print(f"📁 Full file path: {file_path}")
    print(f"📁 File exists: {os.path.exists(file_path)}")
    
    # If file doesn't exist, try multiple fallback strategies
    if not os.path.exists(file_path):
        found_file = None
        
        # Strategy 1: Try without UUID prefix
        parts = filename.split('_', 1)
        if len(parts) > 1:
            potential_filename = parts[1]
            potential_path = os.path.join(upload_dir_str, potential_filename)
            print(f"📁 Trying without UUID prefix: {potential_filename}")
            print(f"📁 Potential path: {potential_path}")
            
            if os.path.exists(potential_path):
                print(f"✅ Found file without UUID prefix: {potential_filename}")
                found_file = potential_path
                filename = potential_filename
        
        # Strategy 2: Search for similar filenames in directory
        if not found_file:
            import glob
            base_name = filename.split('_', 1)[-1] if '_' in filename else filename
            # Remove file extension for pattern matching
            name_without_ext = os.path.splitext(base_name)[0]
            
            print(f"📁 Searching for files containing: {name_without_ext}")
            
            # Look for any file containing the base name
            for file in os.listdir(upload_dir_str):
                if name_without_ext.lower() in file.lower() and file.endswith('.pdf'):
                    found_file = os.path.join(upload_dir_str, file)
                    filename = file
                    print(f"✅ Found similar file: {file}")
                    break
        
        if not found_file:
            print(f"❌ File not found after all attempts: {filename}")
            raise HTTPException(status_code=404, detail="PDF file not found.")
        
        file_path = found_file
    
    print(f"✅ Serving file: {filename}")
    # Return PDF with headers optimized for viewing in browser
    return FileResponse(
        file_path, 
        media_type="application/pdf", 
        filename=filename,
        headers={
            "Content-Disposition": "inline",  # Display in browser instead of download
            "Cache-Control": "no-cache"
        }
    )

@router.post("/edit")
async def edit_pdf_text(payload: dict):
    """
    Edit text in PDF by replacing old text with new text
    """
    filename = payload.get("filename")
    old_text = payload.get("old_text")
    new_text = payload.get("new_text")
    page = payload.get("page")  # Optional: specific page number
    
    if not all([filename, old_text, new_text]):
        raise HTTPException(status_code=422, detail="filename, old_text, and new_text are required")
    
    try:
        # Path to the PDF file
        file_path = os.path.join(UPLOAD_DIR, filename)
        if not os.path.exists(file_path):
            raise HTTPException(status_code=404, detail="PDF file not found")
        
        # Open the PDF
        doc = fitz.open(file_path)
        text_replaced = False
        
        # Determine which pages to process
        pages_to_process = [page - 1] if page else range(len(doc))
        
        for page_num in pages_to_process:
            if page_num >= len(doc):
                continue
                
            page_obj = doc[page_num]
            
            # Search for the old text
            text_instances = page_obj.search_for(old_text)
            
            if text_instances:
                for inst in text_instances:
                    # Add redaction annotation (this will remove the old text)
                    redact_annot = page_obj.add_redact_annot(inst)
                    
                    # Apply redaction
                    page_obj.apply_redactions()
                    
                    # Add new text at the same location
                    page_obj.insert_text(
                        inst.tl,  # top-left corner of the original text
                        new_text,
                        fontsize=12,
                        color=(0, 0, 0)  # black color
                    )
                    
                    text_replaced = True
                    break  # Only replace first occurrence per page
        
        if text_replaced:
            # Save the modified PDF
            doc.save(file_path, incremental=False)
            doc.close()
            
            # Update the text in memory for chat functionality
            updated_text = pdf_utils.extract_text_from_pdf(file_path)
            pdf_memory.pdf_text_store[filename] = updated_text
            
            return {"success": True, "message": f"Text replaced successfully in {filename}"}
        else:
            doc.close()
            return {"success": False, "error": f"Text '{old_text}' not found in the document"}
            
    except Exception as e:
        return {"success": False, "error": f"Failed to edit PDF: {str(e)}"}
