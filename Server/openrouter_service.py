import os
import requests
import json
import io
from typing import List, Dict, Optional
from PyPDF2 import PdfReader

class OpenRouterService:
    def __init__(self, api_key: str = None):
        self.api_key = api_key or os.getenv("OPENROUTER_API_KEY")
        self.base_url = "https://openrouter.ai/api/v1/chat/completions"
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "PDF Chat Assistant"
        }
    
    def extract_pdf_text(self, pdf_file) -> str:
        """Extract text from PDF file"""
        try:
            # If pdf_file is bytes, wrap it in BytesIO
            if isinstance(pdf_file, bytes):
                pdf_file = io.BytesIO(pdf_file)
            
            reader = PdfReader(pdf_file)
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            return text
        except Exception as e:
            raise Exception(f"Failed to extract PDF text: {str(e)}")
    
    def ask_ai(self, messages: List[Dict], model: str = "tngtech/deepseek-r1t2-chimera:free") -> Dict:
        """Send messages to OpenRouter AI"""
        try:
            data = {
                "model": model,
                "messages": messages,
                "max_tokens": 4000,
                "temperature": 0.7
            }
            
            response = requests.post(
                self.base_url,
                headers=self.headers,
                data=json.dumps(data),
                timeout=30
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                raise Exception(f"API request failed: {response.status_code} - {response.text}")
                
        except Exception as e:
            raise Exception(f"AI request failed: {str(e)}")
    
    def get_pdf_summary(self, pdf_text: str) -> str:
        """Get summary of PDF content"""
        # Truncate text if too long (keeping first 6000 chars for context)
        truncated_text = pdf_text[:6000] if len(pdf_text) > 6000 else pdf_text
        
        messages = [
            {
                "role": "user",
                "content": f"Please provide a comprehensive summary of this document:\n\n{truncated_text}"
            }
        ]
        
        response = self.ask_ai(messages)
        return response["choices"][0]["message"]["content"]
    
    def chat_about_pdf(self, pdf_text: str, user_question: str, chat_history: List[Dict] = None) -> str:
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
        
        response = self.ask_ai(messages)
        return response["choices"][0]["message"]["content"]
