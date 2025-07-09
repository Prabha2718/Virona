# Add this to your pdf.py routes file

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
        import fitz  # PyMuPDF
        import os
        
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
            from utils import pdf_utils
            updated_text = pdf_utils.extract_text_from_pdf(file_path)
            pdf_memory.pdf_text_store[filename] = updated_text
            
            return {"success": True, "message": f"Text replaced successfully in {filename}"}
        else:
            doc.close()
            return {"success": False, "error": f"Text '{old_text}' not found in the document"}
            
    except Exception as e:
        return {"success": False, "error": f"Failed to edit PDF: {str(e)}"}
