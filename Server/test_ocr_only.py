"""Standalone test: OCR with auto-path detection"""
import sys, os, shutil
sys.path.insert(0, os.path.dirname(__file__))

import pytesseract

# Auto-locate tesseract
for p in [r'C:\Program Files\Tesseract-OCR\tesseract.exe',
          r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe']:
    if os.path.exists(p):
        pytesseract.pytesseract.tesseract_cmd = p
        print(f'Tesseract found: {p}')
        break
else:
    tess = shutil.which('tesseract')
    if tess:
        print(f'Tesseract on PATH: {tess}')
    else:
        print('ERROR: Tesseract binary not found.')
        print('Install: winget install UB-Mannheim.TesseractOCR')
        sys.exit(1)

from tools.ocr import image_to_text, image_to_docx

img  = os.path.join(os.path.dirname(__file__), 'test_ocr.png')
txt  = os.path.join(os.path.dirname(__file__), 'test_ocr_result.txt')
docx = os.path.join(os.path.dirname(__file__), 'test_ocr_result.docx')

print('Running OCR -> TXT...')
image_to_text([img], txt)
with open(txt, encoding='utf-8') as f:
    content = f.read()
print('Extracted:', repr(content[:150]))

words = ['Hello', 'Virona', 'Image', 'Text', 'extracted']
hit = any(w in content for w in words)
print('OCR TXT:', 'PASSED' if hit else 'No keywords found (try better test image)')

print()
print('Running OCR -> DOCX...')
image_to_docx([img], docx)
print(f'DOCX size: {os.path.getsize(docx):,} bytes')
print('OCR DOCX: PASSED' if os.path.getsize(docx) > 1000 else 'Too small - check')
