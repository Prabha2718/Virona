"""
Virona – PDF Tools API
FastAPI backend exposing merge, split, compress, convert and rotate endpoints.
"""
# ── Python 3.8 compatibility: patch hashlib before any library imports ──────
import sys
if sys.version_info < (3, 9):
    import hashlib as _hashlib
    _orig_new = _hashlib.new
    def _patched_new(name, *args, usedforsecurity=True, **kwargs):
        return _orig_new(name, *args, **kwargs)
    _hashlib.new = _patched_new
    # Also patch the direct md5/sha* functions if they exist as C extensions
    for _algo in ("md5", "sha1", "sha256", "sha512"):
        _orig_fn = getattr(_hashlib, _algo, None)
        if _orig_fn is not None:
            def _make_patched(fn):
                def _p(*a, usedforsecurity=True, **kw):
                    return fn(*a, **kw)
                return _p
            setattr(_hashlib, _algo, _make_patched(_orig_fn))
# ─────────────────────────────────────────────────────────────────────────────

import logging
import os
from pathlib import Path

# Load .env before anything else reads os.getenv()
try:
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).parent / ".env")
except ImportError:
    pass
import uuid
import zipfile
from typing import List

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from starlette.responses import Response

# Tool modules
from tools.merge import merge_pdfs
from tools.split import split_pdf
from tools.compress import compress_pdf
from tools.convert import pdf_to_word, word_to_pdf
from tools.rotate import rotate_pdf
from tools.images import images_to_pdf, pdf_to_images
from tools.powerpoint import pptx_to_pdf, pdf_to_pptx
from tools.excel import excel_to_pdf, pdf_to_excel
from tools.ocr import image_to_text, image_to_docx
from tools.bg_remove import remove_background

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger("virona")

# ---------------------------------------------------------------------------
# Directories
# ---------------------------------------------------------------------------
BASE_DIR = Path(__file__).parent
UPLOADS_DIR = BASE_DIR / "uploads"
OUTPUTS_DIR = BASE_DIR / "outputs"
UPLOADS_DIR.mkdir(exist_ok=True)
OUTPUTS_DIR.mkdir(exist_ok=True)

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_MB", "50")) * 1024 * 1024  # default 50 MB

# Allowed MIME types per endpoint category
ALLOWED_PDF   = {"application/pdf"}
ALLOWED_WORD  = {"application/pdf",
                 "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                 "application/msword"}
ALLOWED_IMAGE = {"image/jpeg", "image/png", "image/webp", "image/gif", "image/bmp", "image/tiff"}
ALLOWED_PPTX  = {"application/vnd.openxmlformats-officedocument.presentationml.presentation",
                 "application/vnd.ms-powerpoint", "application/pdf"}
ALLOWED_EXCEL = {"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                 "application/vnd.ms-excel", "application/pdf"}

# ---------------------------------------------------------------------------
# App + Rate limiter
# ---------------------------------------------------------------------------
def _rate_limit_key(request: Request) -> str:
    """Skip rate-limiting for OPTIONS preflight requests."""
    if request.method == "OPTIONS":
        return "OPTIONS_EXEMPT"
    return get_remote_address(request)

limiter = Limiter(key_func=_rate_limit_key, default_limits=["60/minute"])
app = FastAPI(title="Virona PDF Tools", version="1.0.0")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ---------------------------------------------------------------------------
# CORS
# ---------------------------------------------------------------------------
_raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:3001")
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    max_age=600,  # cache preflight for 10 minutes
)

# ---------------------------------------------------------------------------
# Security headers middleware
# ---------------------------------------------------------------------------
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    # Let CORS middleware handle OPTIONS preflight — don't interfere
    if request.method == "OPTIONS":
        return await call_next(request)
    try:
        response = await call_next(request)
    except Exception:
        logger.exception("Unhandled error in middleware")
        return Response("Internal Server Error", status_code=500)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"]        = "DENY"
    response.headers["X-XSS-Protection"]       = "1; mode=block"
    response.headers["Referrer-Policy"]        = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"]     = "camera=(), microphone=(), geolocation=()"
    # Uncomment once HTTPS/nginx is enabled:
    # response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains"
    if "server" in response.headers:
        del response.headers["server"]
    return response

# Serve processed output files
app.mount("/outputs", StaticFiles(directory=str(OUTPUTS_DIR)), name="outputs")


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _validate(file: UploadFile, allowed_mimes: set) -> bytes:
    """Read file bytes, enforce size limit and MIME type."""
    data = file.file.read()
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum size is {MAX_UPLOAD_BYTES // (1024*1024)} MB.",
        )
    ct = (file.content_type or "").split(";")[0].strip()
    if allowed_mimes and ct not in allowed_mimes:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type '{ct}'. Allowed: {', '.join(sorted(allowed_mimes))}",
        )
    return data


def save_upload(file: UploadFile, dest_dir: Path, allowed_mimes: set = None) -> Path:
    data = _validate(file, allowed_mimes or set())
    uid = uuid.uuid4().hex
    suffix = Path(file.filename or "file").suffix or ".bin"
    # Sanitise: keep only the extension, never trust the full filename
    safe_suffix = suffix if suffix.startswith(".") and len(suffix) <= 10 else ".bin"
    dest = dest_dir / f"{uid}{safe_suffix}"
    dest.write_bytes(data)
    return dest


def output_path(suffix: str) -> Path:
    return OUTPUTS_DIR / f"{uuid.uuid4().hex}{suffix}"


# ---------------------------------------------------------------------------
# Health
# ---------------------------------------------------------------------------
@app.get("/api/health")
def health():
    return {"status": "ok", "app": "Virona"}


# ---------------------------------------------------------------------------
# Serve uploaded/output files
# ---------------------------------------------------------------------------
@app.get("/uploads/{filename}")
@app.head("/uploads/{filename}")
async def serve_upload(filename: str):
    path = UPLOADS_DIR / filename
    if not path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(str(path), media_type="application/pdf")


# ---------------------------------------------------------------------------
# /api/merge — POST multiple PDFs → one PDF
# ---------------------------------------------------------------------------
@app.post("/api/merge")
@limiter.limit("20/minute")
async def api_merge(request: Request, files: List[UploadFile] = File(...)):
    if len(files) < 2:
        raise HTTPException(status_code=400, detail="Provide at least 2 PDF files to merge.")
    try:
        saved = [save_upload(f, UPLOADS_DIR, ALLOWED_PDF) for f in files]
        out = output_path(".pdf")
        merge_pdfs([str(p) for p in saved], str(out))
        return {"filename": out.name, "download_url": f"/outputs/{out.name}"}
    except Exception as e:
        logger.exception("Merge failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# /api/split — POST one PDF → ZIP of pages
# ---------------------------------------------------------------------------
@app.post("/api/split")
@limiter.limit("20/minute")
async def api_split(request: Request, file: UploadFile = File(...)):
    try:
        saved = save_upload(file, UPLOADS_DIR, ALLOWED_PDF)
        split_dir = OUTPUTS_DIR / saved.stem
        split_dir.mkdir(exist_ok=True)
        pages = split_pdf(str(saved), str(split_dir))
        # Pack all pages into a single ZIP
        zip_path = output_path(".zip")
        with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
            for p in pages:
                zf.write(p, Path(p).name)
        return {
            "pages": len(pages),
            "filename": zip_path.name,
            "download_url": f"/outputs/{zip_path.name}",
        }
    except Exception as e:
        logger.exception("Split failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# /api/compress — POST one PDF → compressed PDF
# ---------------------------------------------------------------------------
@app.post("/api/compress")
@limiter.limit("20/minute")
async def api_compress(request: Request, file: UploadFile = File(...), level: str = Form("recommended")):
    try:
        if level not in ("low", "recommended", "high"):
            level = "recommended"
        saved = save_upload(file, UPLOADS_DIR, ALLOWED_PDF)
        out = output_path(".pdf")
        compress_pdf(str(saved), str(out), level=level)
        original_size = saved.stat().st_size
        compressed_size = out.stat().st_size
        return {
            "filename": out.name,
            "download_url": f"/outputs/{out.name}",
            "original_size": original_size,
            "compressed_size": compressed_size,
            "reduction_pct": round((1 - compressed_size / original_size) * 100, 1),
            "level": level,
        }
    except Exception as e:
        logger.exception("Compress failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# /api/convert — POST PDF or DOCX → converted file
# ---------------------------------------------------------------------------
@app.post("/api/convert")
@limiter.limit("20/minute")
async def api_convert(request: Request, file: UploadFile = File(...), direction: str = Form("pdf_to_word")):
    try:
        saved = save_upload(file, UPLOADS_DIR, ALLOWED_WORD)
        if direction == "pdf_to_word":
            out = output_path(".docx")
            pdf_to_word(str(saved), str(out))
            media = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        elif direction == "word_to_pdf":
            out = output_path(".pdf")
            word_to_pdf(str(saved), str(out))
            media = "application/pdf"
        else:
            raise HTTPException(status_code=400, detail="direction must be pdf_to_word or word_to_pdf")
        return {"filename": out.name, "download_url": f"/outputs/{out.name}"}
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Convert failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# /api/rotate — POST one PDF + degrees → rotated PDF
# ---------------------------------------------------------------------------
@app.post("/api/rotate")
@limiter.limit("20/minute")
async def api_rotate(request: Request, file: UploadFile = File(...), degrees: int = Form(90)):
    try:
        saved = save_upload(file, UPLOADS_DIR, ALLOWED_PDF)
        out = output_path(".pdf")
        rotate_pdf(str(saved), str(out), degrees=degrees)
        return {"filename": out.name, "download_url": f"/outputs/{out.name}"}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.exception("Rotate failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# /api/jpg-to-pdf — POST image files → single PDF
# ---------------------------------------------------------------------------
@app.post("/api/jpg-to-pdf")
@limiter.limit("20/minute")
async def api_jpg_to_pdf(request: Request, files: List[UploadFile] = File(...)):
    try:
        saved = [save_upload(f, UPLOADS_DIR, ALLOWED_IMAGE) for f in files]
        out = output_path(".pdf")
        images_to_pdf([str(p) for p in saved], str(out))
        return {"filename": out.name, "download_url": f"/outputs/{out.name}"}
    except Exception as e:
        logger.exception("JPG→PDF failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# /api/pdf-to-jpg — POST PDF → ZIP of JPG images
# ---------------------------------------------------------------------------
@app.post("/api/pdf-to-jpg")
@limiter.limit("20/minute")
async def api_pdf_to_jpg(request: Request, file: UploadFile = File(...)):
    try:
        saved = save_upload(file, UPLOADS_DIR, ALLOWED_PDF)
        out_dir = OUTPUTS_DIR / saved.stem
        out_dir.mkdir(exist_ok=True)
        pages = pdf_to_images(str(saved), str(out_dir), fmt="jpg", dpi=150)
        zip_out = output_path(".zip")
        with zipfile.ZipFile(zip_out, "w", zipfile.ZIP_DEFLATED) as zf:
            for p in pages:
                zf.write(p, Path(p).name)
        return {
            "pages": len(pages),
            "filename": zip_out.name,
            "download_url": f"/outputs/{zip_out.name}",
        }
    except Exception as e:
        logger.exception("PDF→JPG failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# /api/pptx-to-pdf — POST .pptx → PDF
# ---------------------------------------------------------------------------
@app.post("/api/pptx-to-pdf")
@limiter.limit("20/minute")
async def api_pptx_to_pdf(request: Request, file: UploadFile = File(...)):
    try:
        saved = save_upload(file, UPLOADS_DIR, ALLOWED_PPTX)
        out = output_path(".pdf")
        pptx_to_pdf(str(saved), str(out))
        return {"filename": out.name, "download_url": f"/outputs/{out.name}"}
    except Exception as e:
        logger.exception("PPTX→PDF failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# /api/pdf-to-pptx — POST PDF → .pptx
# ---------------------------------------------------------------------------
@app.post("/api/pdf-to-pptx")
@limiter.limit("20/minute")
async def api_pdf_to_pptx(request: Request, file: UploadFile = File(...)):
    try:
        saved = save_upload(file, UPLOADS_DIR, ALLOWED_PDF)
        out = output_path(".pptx")
        pdf_to_pptx(str(saved), str(out))
        return {"filename": out.name, "download_url": f"/outputs/{out.name}"}
    except Exception as e:
        logger.exception("PDF→PPTX failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# /api/excel-to-pdf — POST .xlsx → PDF
# ---------------------------------------------------------------------------
@app.post("/api/excel-to-pdf")
@limiter.limit("20/minute")
async def api_excel_to_pdf(request: Request, file: UploadFile = File(...)):
    try:
        saved = save_upload(file, UPLOADS_DIR, ALLOWED_EXCEL)
        out = output_path(".pdf")
        excel_to_pdf(str(saved), str(out))
        return {"filename": out.name, "download_url": f"/outputs/{out.name}"}
    except Exception as e:
        logger.exception("Excel→PDF failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# /api/pdf-to-excel — POST PDF → .xlsx
# ---------------------------------------------------------------------------
@app.post("/api/pdf-to-excel")
@limiter.limit("20/minute")
async def api_pdf_to_excel(request: Request, file: UploadFile = File(...)):
    try:
        saved = save_upload(file, UPLOADS_DIR, ALLOWED_PDF)
        out = output_path(".xlsx")
        pdf_to_excel(str(saved), str(out))
        return {"filename": out.name, "download_url": f"/outputs/{out.name}"}
    except Exception as e:
        logger.exception("PDF→Excel failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# /api/image-to-text — POST image(s) → OCR text (.txt or .docx)
# ---------------------------------------------------------------------------
@app.post("/api/image-to-text")
@limiter.limit("15/minute")
async def api_image_to_text(
    request: Request,
    files: List[UploadFile] = File(...),
    output_format: str = Form("txt"),   # "txt" or "docx"
    language: str = Form("eng"),        # tesseract language code(s), e.g. "eng+fra"
):
    try:
        saved = [save_upload(f, UPLOADS_DIR, ALLOWED_IMAGE) for f in files]
        if output_format == "docx":
            out = output_path(".docx")
            image_to_docx([str(p) for p in saved], str(out), language=language)
            media = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        else:
            out = output_path(".txt")
            image_to_text([str(p) for p in saved], str(out), language=language)
            media = "text/plain"
        return {
            "filename": out.name,
            "download_url": f"/outputs/{out.name}",
            "format": output_format,
        }
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        logger.exception("OCR failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# /api/remove-background — POST one image → PNG with transparent background
# ---------------------------------------------------------------------------
@app.post("/api/remove-background")
@limiter.limit("10/minute")
async def api_remove_background(
    request: Request,
    file: UploadFile = File(...),
):
    try:
        saved = save_upload(file, UPLOADS_DIR, ALLOWED_IMAGE)
        out = output_path(".png")
        remove_background(str(saved), str(out))
        return {
            "filename": out.name,
            "download_url": f"/outputs/{out.name}",
        }
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        logger.exception("BG remove failed")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# Direct execution
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
