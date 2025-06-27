from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
from PyPDF2 import PdfMerger, PdfReader, PdfWriter
from werkzeug.utils import secure_filename
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from PIL import Image
import tempfile
import os

app = Flask(__name__)
# Allow all localhost ports for development
CORS(app, origins=[r"http://localhost:*", r"http://127.0.0.1:*"])
# For production, use your real frontend domain(s):
# CORS(app, origins=["https://your-production-frontend.com"])

@app.route('/api/merge', methods=['POST'])
def merge_pdfs():
    if 'pdfs' not in request.files:
        return jsonify({'error': 'No files uploaded'}), 400

    files = request.files.getlist('pdfs')
    if not files or len(files) == 0:
        return jsonify({'error': 'No files uploaded'}), 400

    merger = PdfMerger()
    temp_files = []
    try:
        for file in files:
            temp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
            file.save(temp.name)
            temp.close()  # Close the file so it can be accessed by PyPDF2 and deleted later
            temp_files.append(temp.name)
            merger.append(temp.name)
        output_temp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
        merger.write(output_temp.name)
        merger.close()
        output_temp.close()  # Close before sending on Windows
        return send_file(output_temp.name, as_attachment=True, download_name='merged.pdf', mimetype='application/pdf')
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        for f in temp_files:
            if os.path.exists(f):
                os.remove(f)
        if 'output_temp' in locals() and os.path.exists(output_temp.name):
            os.remove(output_temp.name)

@app.route('/api/split', methods=['POST'])
def split_pdf():
    if 'pdf' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    file = request.files['pdf']
    temp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
    file.save(temp.name)
    output_files = []
    try:
        reader = PdfReader(temp.name)
        for i, page in enumerate(reader.pages):
            writer = PdfWriter()
            writer.add_page(page)
            output_temp = tempfile.NamedTemporaryFile(delete=False, suffix=f'_page_{i+1}.pdf')
            with open(output_temp.name, 'wb') as f:
                writer.write(f)
            output_files.append(output_temp.name)
        # For simplicity, return the first page (extend to zip for all pages if needed)
        return send_file(output_files[0], as_attachment=True, download_name=f'split_page_1.pdf', mimetype='application/pdf')
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if os.path.exists(temp.name):
            os.remove(temp.name)
        # Only remove output files if not sending them

@app.route('/api/compress', methods=['POST'])
def compress_pdf():
    if 'pdf' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    file = request.files['pdf']
    temp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
    file.save(temp.name)
    output_temp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
    try:
        reader = PdfReader(temp.name)
        writer = PdfWriter()
        for page in reader.pages:
            writer.add_page(page)
        # PyPDF2 does not truly compress, but we can remove metadata and unused objects
        writer.add_metadata({})
        with open(output_temp.name, 'wb') as f:
            writer.write(f)
        return send_file(output_temp.name, as_attachment=True, download_name='compressed.pdf', mimetype='application/pdf')
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if os.path.exists(temp.name):
            os.remove(temp.name)
        if os.path.exists(output_temp.name):
            os.remove(output_temp.name)

@app.route('/api/convert', methods=['POST'])
def convert_pdf():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    file = request.files['file']
    filename = secure_filename(file.filename)
    ext = os.path.splitext(filename)[1].lower()
    output_temp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
    try:
        if ext in ['.jpg', '.jpeg', '.png', '.bmp', '.gif']:
            image = Image.open(file.stream)
            image = image.convert('RGB')
            image.save(output_temp.name, 'PDF', resolution=100.0)
            return send_file(output_temp.name, as_attachment=True, download_name='converted.pdf', mimetype='application/pdf')
        else:
            return jsonify({'error': 'Unsupported file type for conversion'}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if os.path.exists(output_temp.name):
            os.remove(output_temp.name)

@app.route('/api/rotate', methods=['POST'])
def rotate_pdf():
    # TODO: Implement PDF rotation logic
    return jsonify({'message': 'Rotate PDF feature not implemented yet.'}), 501

@app.route('/api/watermark', methods=['POST'])
def watermark_pdf():
    # TODO: Implement PDF watermarking logic
    return jsonify({'message': 'Watermark PDF feature not implemented yet.'}), 501

@app.route('/api/sign', methods=['POST'])
def sign_pdf():
    # TODO: Implement PDF signing logic
    return jsonify({'message': 'Sign PDF feature not implemented yet.'}), 501

@app.route('/api/unlock', methods=['POST'])
def unlock_pdf():
    # TODO: Implement PDF unlocking logic
    return jsonify({'message': 'Unlock PDF feature not implemented yet.'}), 501

@app.route('/api/protect', methods=['POST'])
def protect_pdf():
    # TODO: Implement PDF protection logic
    return jsonify({'message': 'Protect PDF feature not implemented yet.'}), 501

@app.route('/api/organize', methods=['POST'])
def organize_pdf():
    # TODO: Implement PDF organizing logic (reorder, delete pages, etc.)
    return jsonify({'message': 'Organize PDF feature not implemented yet.'}), 501

@app.route('/api/repair', methods=['POST'])
def repair_pdf():
    # TODO: Implement PDF repair logic
    return jsonify({'message': 'Repair PDF feature not implemented yet.'}), 501

@app.route('/api/page_numbers', methods=['POST'])
def add_page_numbers():
    # TODO: Implement adding page numbers to PDF
    return jsonify({'message': 'Add page numbers feature not implemented yet.'}), 501

@app.route('/api/scan', methods=['POST'])
def scan_to_pdf():
    # TODO: Implement scan to PDF logic
    return jsonify({'message': 'Scan to PDF feature not implemented yet.'}), 501

@app.route('/api/crop', methods=['POST'])
def crop_pdf():
    # TODO: Implement PDF cropping logic
    return jsonify({'message': 'Crop PDF feature not implemented yet.'}), 501

@app.route('/api/compare', methods=['POST'])
def compare_pdf():
    # TODO: Implement PDF comparison logic
    return jsonify({'message': 'Compare PDF feature not implemented yet.'}), 501

@app.route('/api/redact', methods=['POST'])
def redact_pdf():
    # TODO: Implement PDF redaction logic
    return jsonify({'message': 'Redact PDF feature not implemented yet.'}), 501

@app.route('/api/edit', methods=['POST'])
def edit_pdf():
    # TODO: Implement PDF editing logic (add text, images, annotations, etc.)
    return jsonify({'message': 'Edit PDF feature not implemented yet.'}), 501

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
