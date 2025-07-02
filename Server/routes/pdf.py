from fastapi import APIRouter, UploadFile, File, HTTPException
import os
from utils import pdf_utils  # Remove 'server.' prefix
from utils import pdf_memory  # Remove 'server.' prefix
from utils import docx_utils  # Remove 'server.' prefix
import openai
import os as osmod
from fastapi.responses import FileResponse

router = APIRouter()

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), '../uploads')

@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    file_location = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_location, "wb") as f:
        f.write(await file.read())
    # Extract text from PDF
    text = pdf_utils.extract_text_from_pdf(file_location)
    # Store in memory for chat
    pdf_memory.pdf_text_store[file.filename] = text
    return {"filename": file.filename, "text": text[:500]}  # Return first 500 chars for preview

@router.post("/chat")
async def chat_with_pdf(filename: str, question: str):
    text = pdf_memory.pdf_text_store.get(filename)
    if not text:
        raise HTTPException(status_code=404, detail="PDF not found. Upload first.")
    prompt = f"You are a helpful assistant. The following is the content of a PDF document.\n\n{text[:3000]}\n\nUser question: {question}\n\nAnswer:"

    openai.api_key = osmod.getenv("OPENAI_API_KEY")
    openai.base_url = osmod.getenv("OPENAI_BASE_URL", "https://api.deepseek.com/v1")
    response = openai.Completion.create(
        model="deepseek-chat",
        prompt=prompt,
        max_tokens=256,
        temperature=0.2
    )
    answer = response.choices[0].text.strip()
    return {"answer": answer}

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
