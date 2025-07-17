# PDF Viewer Component - Complete Implementation Guide

## Overview
This document provides comprehensive guidance for implementing and configuring the modernized PDF viewer component with error handling, retry logic, and responsive design.

## Component Features

### ✅ Implemented Features
- **Error Boundary**: Catches and displays component-level errors with retry functionality
- **Retry Logic**: Automatic retry with exponential backoff for failed PDF loads
- **Responsive Design**: Adapts to different screen sizes and orientations
- **Modern UI**: Clean, accessible interface with smooth animations
- **CORS Handling**: Proper cross-origin request configuration
- **Debug Logging**: Comprehensive console logging for troubleshooting
- **Loading States**: Visual feedback during PDF loading and page rendering
- **Zoom Controls**: Fit to width, fit to page, and manual zoom controls
- **Keyboard Navigation**: Arrow keys for page navigation, Ctrl+scroll for zoom
- **Accessibility**: Focus management and screen reader support

### 🎨 UI Improvements
- Sticky toolbar with responsive layout
- Loading spinners with animations
- Error messages with retry buttons
- Hover effects and smooth transitions
- Mobile-friendly controls
- High DPI display support

## Backend Requirements

### Required HTTP Headers
Your backend API must set these headers for PDF endpoints:

```http
# CORS Headers (required for cross-origin requests)
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, HEAD, OPTIONS
Access-Control-Allow-Headers: Range, Content-Type, Accept
Access-Control-Expose-Headers: Content-Length, Content-Range, Content-Type

# Content Headers
Content-Type: application/pdf
Content-Length: <file-size>
Accept-Ranges: bytes

# Caching Headers (optional but recommended)
Cache-Control: public, max-age=3600
ETag: "<file-hash>"
Last-Modified: <timestamp>
```

### API Endpoint Requirements

1. **Support GET Requests**: The endpoint must handle GET requests for PDF files
2. **Support HEAD Requests**: For URL validation and file size checking
3. **Support Range Requests**: For efficient loading of large PDFs
4. **Proper Error Responses**: Return appropriate HTTP status codes

### Example Backend Implementation (Node.js/Express)

```javascript
app.get('/api/pdf/:filename', (req, res) => {
    const { filename } = req.params;
    const filepath = path.join(__dirname, 'uploads', filename);
    
    // Set CORS headers
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Range, Content-Type, Accept');
    res.header('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Content-Type');
    
    // Check if file exists
    if (!fs.existsSync(filepath)) {
        return res.status(404).json({ error: 'File not found' });
    }
    
    // Set content headers
    res.header('Content-Type', 'application/pdf');
    res.header('Accept-Ranges', 'bytes');
    
    // Handle range requests for efficient streaming
    const stat = fs.statSync(filepath);
    const fileSize = stat.size;
    const range = req.headers.range;
    
    if (range) {
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const chunksize = (end - start) + 1;
        
        res.status(206);
        res.header('Content-Range', `bytes ${start}-${end}/${fileSize}`);
        res.header('Content-Length', chunksize);
        
        const stream = fs.createReadStream(filepath, { start, end });
        stream.pipe(res);
    } else {
        res.header('Content-Length', fileSize);
        const stream = fs.createReadStream(filepath);
        stream.pipe(res);
    }
});

// Handle OPTIONS requests for CORS preflight
app.options('/api/pdf/:filename', (req, res) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Range, Content-Type, Accept');
    res.status(200).send();
});
```

### Python/FastAPI Example

```python
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
import os
import re

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "HEAD", "OPTIONS"],
    allow_headers=["Range", "Content-Type", "Accept"],
    expose_headers=["Content-Length", "Content-Range", "Content-Type"]
)

@app.get("/api/pdf/{filename}")
async def serve_pdf(filename: str, request: Request):
    filepath = os.path.join("uploads", filename)
    
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="File not found")
    
    file_size = os.path.getsize(filepath)
    range_header = request.headers.get('range')
    
    if range_header:
        # Handle range requests
        range_match = re.search(r'bytes=(\d+)-(\d*)', range_header)
        if range_match:
            start = int(range_match.group(1))
            end = int(range_match.group(2)) if range_match.group(2) else file_size - 1
            
            def generate():
                with open(filepath, 'rb') as f:
                    f.seek(start)
                    remaining = end - start + 1
                    while remaining:
                        chunk_size = min(8192, remaining)
                        chunk = f.read(chunk_size)
                        if not chunk:
                            break
                        remaining -= len(chunk)
                        yield chunk
            
            return StreamingResponse(
                generate(),
                status_code=206,
                headers={
                    'Content-Range': f'bytes {start}-{end}/{file_size}',
                    'Content-Length': str(end - start + 1),
                    'Content-Type': 'application/pdf',
                    'Accept-Ranges': 'bytes'
                }
            )
    
    # Regular file response
    return FileResponse(
        filepath,
        media_type='application/pdf',
        headers={'Accept-Ranges': 'bytes'}
    )
```

## Component Usage

### Basic Usage

```jsx
import PDFPanel from './components/PDFPanel';

function App() {
    const [pdfUrl, setPdfUrl] = useState('');
    const [selectedPage, setSelectedPage] = useState(1);
    const [numPages, setNumPages] = useState(0);
    const [scale, setScale] = useState(1);
    const [rotation, setRotation] = useState(0);
    
    return (
        <PDFPanel
            filename="document.pdf"
            pdfUrl="/api/pdf/document.pdf"
            selectedPage={selectedPage}
            setSelectedPage={setSelectedPage}
            numPages={numPages}
            scale={scale}
            setScale={setScale}
            rotation={rotation}
            setRotation={setRotation}
            onDocumentLoadSuccess={(pdf) => setNumPages(pdf.numPages)}
            handleDownload={() => window.open(pdfUrl, '_blank')}
            // ... other props
        />
    );
}
```

### Advanced Configuration

```jsx
import PDFPanel from './components/PDFPanel';
import { toast } from 'react-toastify';

function PDFViewer() {
    const pdfPanelRef = useRef(null);
    
    const handleError = (error) => {
        console.error('PDF Error:', error);
        toast.error('Failed to load PDF. Please try again.');
    };
    
    return (
        <div style={{ width: '100vw', height: '100vh' }}>
            <PDFPanel
                pdfPanelRef={pdfPanelRef}
                filename="document.pdf"
                pdfUrl="/api/pdf/document.pdf"
                pdfLoading={false}
                onDocumentLoadError={handleError}
                // Enable debugging
                debug={process.env.NODE_ENV === 'development'}
                // ... other props
            />
        </div>
    );
}
```

## Troubleshooting

### Common Issues and Solutions

1. **CORS Errors**
   - Ensure your backend sets proper CORS headers
   - Check that the API endpoint allows cross-origin requests
   - Verify that the domain is whitelisted in CORS configuration

2. **PDF Not Loading**
   - Check browser console for detailed error messages
   - Verify the PDF URL is accessible
   - Ensure the file is a valid PDF format
   - Check network connectivity

3. **Performance Issues**
   - Implement range request support for large files
   - Use proper caching headers
   - Consider PDF optimization/compression
   - Enable CDN for better distribution

4. **Mobile Responsiveness**
   - Test on different screen sizes
   - Ensure touch gestures work properly
   - Check that buttons are adequately sized for touch

### Debug Information

The component logs extensive debug information to the console:
- PDF.js worker configuration
- Document loading progress
- Page rendering status
- Error details with stack traces
- Network request information

### Browser Compatibility

- **Modern Browsers**: Full support (Chrome 80+, Firefox 75+, Safari 13+)
- **PDF.js Version**: Uses latest stable version from unpkg CDN
- **Mobile Support**: Responsive design with touch support

## Performance Optimization

### Recommended Settings

1. **PDF.js Configuration**
   - Use web workers for better performance
   - Disable text and annotation layers if not needed
   - Enable canvas rendering for better compatibility

2. **Network Optimization**
   - Implement HTTP/2 for better multiplexing
   - Use compression (gzip/brotli) for responses
   - Enable keep-alive connections

3. **Caching Strategy**
   - Set appropriate cache headers
   - Use CDN for static assets
   - Implement browser-side caching

## Security Considerations

1. **File Access Control**
   - Implement proper authentication/authorization
   - Validate file permissions before serving
   - Use signed URLs for sensitive documents

2. **Input Validation**
   - Validate filename parameters
   - Sanitize file paths to prevent directory traversal
   - Check file types and sizes

3. **CORS Configuration**
   - Restrict origins in production
   - Use specific headers instead of wildcards
   - Implement proper preflight handling

## Deployment Checklist

- [ ] Backend CORS headers configured
- [ ] PDF endpoints support GET/HEAD/OPTIONS methods
- [ ] Range request support implemented
- [ ] Proper error handling in place
- [ ] Security measures implemented
- [ ] Performance optimization applied
- [ ] Mobile responsiveness tested
- [ ] Browser compatibility verified

## Support and Maintenance

For ongoing support:
1. Monitor console logs for errors
2. Track performance metrics
3. Update PDF.js version regularly
4. Test with various PDF formats
5. Gather user feedback for improvements
