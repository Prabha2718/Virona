// API Configuration
// Use direct backend URL to avoid proxy issues

export const API_BASE_URL = process.env.REACT_APP_API_URL ?? 'http://localhost:8000';

// Helper function to build full API URLs
export const getApiUrl = (path) => `${API_BASE_URL}${path}`;

// Endpoint paths
export const API_ENDPOINTS = {
    HEALTH: '/api/health',
    UPLOAD: '/api/upload',
    UPLOAD_FAST: '/api/upload-fast',
    ANALYZE: '/api/analyze',
    MERGE: '/api/merge',
    SPLIT: '/api/split',
    COMPRESS: '/api/compress',
    CONVERT: '/api/convert',
    ROTATE: '/api/rotate',
    JPG_TO_PDF: '/api/jpg-to-pdf',
    PDF_TO_JPG: '/api/pdf-to-jpg',
    PPTX_TO_PDF: '/api/pptx-to-pdf',
    PDF_TO_PPTX: '/api/pdf-to-pptx',
    EXCEL_TO_PDF: '/api/excel-to-pdf',
    PDF_TO_EXCEL: '/api/pdf-to-excel',
    IMAGE_TO_TEXT: '/api/image-to-text',
    REMOVE_BACKGROUND: '/api/remove-background',
};

export default API_BASE_URL;
