from fastapi import APIRouter, UploadFile, File, HTTPException
import os
from utils import pdf_utils  # Remove 'server.' prefix
from utils import pdf_memory  # Remove 'server.' prefix
from utils import docx_utils  # Remove 'server.' prefix
import openai
import os as osmod
from fastapi.responses import FileResponse, StreamingResponse
import json

router = APIRouter()

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), '../uploads')

@router.get("/health")
async def health_check():
    return {"status": "ok", "message": "PDF service is running"}

@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    import asyncio
    from concurrent.futures import ThreadPoolExecutor
    
    # Ensure upload directory exists
    if not os.path.exists(UPLOAD_DIR):
        os.makedirs(UPLOAD_DIR)
    
    file_location = os.path.join(UPLOAD_DIR, file.filename)
    
    # Save file first
    with open(file_location, "wb") as f:
        f.write(await file.read())
    
    # Extract text from PDF in a separate thread to avoid blocking
    def extract_text_sync():
        try:
            return pdf_utils.extract_text_from_pdf(file_location)
        except Exception as e:
            print(f"Error extracting text from {file.filename}: {e}")
            return f"Error extracting text: {str(e)}"
    
    # Run text extraction with timeout
    try:
        loop = asyncio.get_event_loop()
        with ThreadPoolExecutor() as executor:
            text = await asyncio.wait_for(
                loop.run_in_executor(executor, extract_text_sync),
                timeout=30.0  # 30 second timeout for text extraction
            )
    except asyncio.TimeoutError:
        text = f"Text extraction timed out for large file: {file.filename}"
    except Exception as e:
        text = f"Error during text extraction: {str(e)}"
    
    # Store in memory for chat
    pdf_memory.pdf_text_store[file.filename] = text
    
    # Generate PDF viewer URL
    pdf_url = f"/api/pdf/file?filename={file.filename}"
    
    return {
        "filename": file.filename, 
        "pdf_url": pdf_url,  # URL for PDF viewer
        "size": len(text),
        "status": "success",
        "message": "PDF uploaded successfully and ready for viewing"
    }

@router.post("/chat")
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
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="PDF file not found.")
    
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
