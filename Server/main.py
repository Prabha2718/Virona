import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import pdf, seo, legal  # Remove 'server.' prefix
from fastapi import UploadFile, File, Form
from fastapi.responses import JSONResponse
from openai import OpenAI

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