import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import pdf, seo, legal  # Remove 'server.' prefix
from fastapi import UploadFile, File, Form
from fastapi.responses import JSONResponse
from openai import OpenAI
from typing import List

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers for each module
app.include_router(pdf.router, prefix="/pdf")
app.include_router(seo.router, prefix="/seo")
app.include_router(legal.router, prefix="/legal")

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

    import os
    from openai import OpenAI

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