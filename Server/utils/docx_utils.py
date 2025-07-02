from docx import Document
import os

def save_text_as_docx(text, filename, export_dir):
    doc = Document()
    doc.add_paragraph(text)
    export_path = os.path.join(export_dir, filename)
    doc.save(export_path)
    return export_path
