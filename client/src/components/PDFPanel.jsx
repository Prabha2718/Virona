import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';

// Add CSS for spinner animation
const spinnerCSS = `
@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}
`;

// Inject CSS if not already present
if (!document.querySelector('#pdf-spinner-styles')) {
    const style = document.createElement('style');
    style.id = 'pdf-spinner-styles';
    style.textContent = spinnerCSS;
    document.head.appendChild(style);
}

console.log('📄 PDFPanel - PDF.js version:', pdfjs.version);
console.log('📄 PDFPanel - PDF.js worker source:', pdfjs.GlobalWorkerOptions.workerSrc);

// PDFPanel - Robust PDF Viewer
const PDFPanel = ({
    filename,
    pdfUrl,
    pdfLoading,
    onDocumentLoadSuccess,
    onDocumentLoadError,
    selectedPage,
    setSelectedPage,
    pdfPanelRef,
    scale,
    setScale,
    rotation,
    setRotation,
    numPages,
    handleDownload
}) => {
    // State management
    const [error, setError] = useState(null);
    const [isDocumentLoaded, setIsDocumentLoaded] = useState(false);
    const [containerDimensions, setContainerDimensions] = useState({ width: 0, height: 0 });
    const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
    const isMountedRef = useRef(true);
    // Diagnostics for PDF fetch
    const [pdfFetchDiagnostics, setPdfFetchDiagnostics] = useState({ status: null, contentType: null, size: null, error: null, blob: null });

    // Fetch PDF as Blob for PDF.js
    useEffect(() => {
        if (!pdfUrl) return;
        let cancelled = false;
        setPdfFetchDiagnostics({ status: null, contentType: null, size: null, error: null, blob: null });
        fetch(pdfUrl, { method: 'GET', headers: { 'Cache-Control': 'no-cache' } })
            .then(async response => {
                const contentType = response.headers.get('content-type');
                let blob = null, error = null;
                if (response.ok) {
                    blob = await response.blob();
                    if (blob.size === 0) error = new Error('PDF file is zero bytes');
                } else {
                    error = new Error('PDF fetch failed: ' + response.status + ' ' + response.statusText);
                }
                if (!cancelled) setPdfFetchDiagnostics({
                    status: response.status,
                    contentType,
                    size: blob ? blob.size : null,
                    error,
                    blob: blob && blob.size > 0 ? blob : null
                });
            })
            .catch(err => {
                if (!cancelled) setPdfFetchDiagnostics({ status: null, contentType: null, size: null, error: err, blob: null });
            });
        return () => { cancelled = true; };
    }, [pdfUrl]);

    // PDF.js file source - only use Blob if valid
    const documentFileOptions = useMemo(() => {
        if (
            pdfFetchDiagnostics.blob &&
            pdfFetchDiagnostics.size > 0 &&
            pdfFetchDiagnostics.contentType && pdfFetchDiagnostics.contentType.includes('pdf')
        ) {
            return pdfFetchDiagnostics.blob;
        }
        if (pdfUrl) {
            return { url: pdfUrl, httpHeaders: { 'Cache-Control': 'no-cache' }, withCredentials: false };
        }
        return null;
    }, [pdfUrl, pdfFetchDiagnostics.blob, pdfFetchDiagnostics.size, pdfFetchDiagnostics.contentType]);

    // Error handler
    const handleDocumentLoadError = useCallback((error) => {
        if (!isMountedRef.current) return;
        setIsDocumentLoaded(false);
        setError(error);
        if (onDocumentLoadError) onDocumentLoadError(error);
    }, [onDocumentLoadError]);

    // Success handler
    const handleDocumentLoadSuccess = useCallback((pdf) => {
        if (!isMountedRef.current) return;
        setIsDocumentLoaded(true);
        setError(null);
        if (!selectedPage && setSelectedPage) setSelectedPage(1);
        if (onDocumentLoadSuccess) onDocumentLoadSuccess(pdf);
    }, [onDocumentLoadSuccess, selectedPage, setSelectedPage]);

    // Page load handler
    const handlePageLoadSuccess = useCallback((page) => {
        setPageSize({ width: page.width, height: page.height });
    }, []);

    // Container dimensions
    useEffect(() => {
        const updateDimensions = () => {
            if (pdfPanelRef.current) {
                const rect = pdfPanelRef.current.getBoundingClientRect();
                setContainerDimensions({ width: rect.width, height: rect.height });
            }
        };
        updateDimensions();
        window.addEventListener('resize', updateDimensions);
        return () => window.removeEventListener('resize', updateDimensions);
    }, []);

    // Navigation and controls
    const goToPage = (page) => { if (page >= 1 && page <= numPages) setSelectedPage(page); };
    const zoomIn = () => setScale(Math.min(scale * 1.2, 3));
    const zoomOut = () => setScale(Math.max(scale / 1.2, 0.3));
    const fitToWidth = useCallback(() => {
        if (containerDimensions.width && pageSize.width) {
            const availableWidth = containerDimensions.width - 40;
            setScale(Math.max((availableWidth / pageSize.width) * 0.95, 0.1));
        }
    }, [containerDimensions.width, pageSize.width]);
    const fitToPage = useCallback(() => {
        if (containerDimensions.width && containerDimensions.height && pageSize.width && pageSize.height) {
            const scaleX = (containerDimensions.width - 40) / pageSize.width;
            const scaleY = (containerDimensions.height - 80) / pageSize.height;
            setScale(Math.min(scaleX, scaleY) * 0.95);
        }
    }, [containerDimensions, pageSize]);
    const rotateLeft = () => setRotation((rotation - 90) % 360);
    const rotateRight = () => setRotation((rotation + 90) % 360);

    // PDF.js options
    const documentOptions = useMemo(() => ({
        cMapUrl: 'https://unpkg.com/pdfjs-dist@' + pdfjs.version + '/cmaps/',
        cMapPacked: true,
        standardFontDataUrl: 'https://unpkg.com/pdfjs-dist@' + pdfjs.version + '/standard_fonts/',
        withCredentials: false
    }), []);

    // Cleanup
    useEffect(() => { return () => { isMountedRef.current = false; }; }, []);

    // Main render
    return (
        <div ref={pdfPanelRef} style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#f5f5f5', position: 'relative' }}>
            {/* Toolbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: '#fff', borderBottom: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', zIndex: 100, position: 'sticky', top: 0 }}>
                {/* Navigation Controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button onClick={() => goToPage(selectedPage - 1)} disabled={selectedPage <= 1} style={buttonStyle(selectedPage <= 1)}>{'<'}</button>
                    <div style={{ display: 'flex', alignItems: 'center', background: '#f9fafb', borderRadius: 6, padding: '4px 8px' }}>
                        <span style={{ fontWeight: 500, color: '#374151' }}>{selectedPage}</span>
                        <span style={{ color: '#9ca3af', margin: '0 4px' }}>/</span>
                        <span style={{ color: '#6b7280' }}>{numPages || '-'}</span>
                    </div>
                    <button onClick={() => goToPage(selectedPage + 1)} disabled={selectedPage >= numPages} style={buttonStyle(selectedPage >= numPages)}>{'>'}</button>
                </div>
                {/* Zoom Controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button onClick={zoomOut} style={buttonStyle()}>-</button>
                    <div style={{ padding: '4px 12px', background: '#f9fafb', borderRadius: 6, fontWeight: 500, color: '#374151', minWidth: 60, textAlign: 'center' }}>{Math.round(scale * 100)}%</div>
                    <button onClick={zoomIn} style={buttonStyle()}>+</button>
                    <button onClick={fitToWidth} style={buttonStyle()}>Fit Width</button>
                    <button onClick={fitToPage} style={buttonStyle()}>Fit Page</button>
                </div>
                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button onClick={rotateLeft} style={buttonStyle()}>⟲</button>
                    <button onClick={rotateRight} style={buttonStyle()}>⟳</button>
                    <button onClick={handleDownload} style={{ ...buttonStyle(), backgroundColor: '#3b82f6', color: 'white', padding: '8px 16px' }}>Download</button>
                </div>
            </div>
            {/* Diagnostics/Error Overlay */}
            <div style={{ position: 'absolute', top: 8, left: 8, zIndex: 200, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 12, fontSize: 12, color: '#374151', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div><b>PDF Diagnostics</b></div>
                <div>Status: {pdfFetchDiagnostics.status}</div>
                <div>Content-Type: {pdfFetchDiagnostics.contentType}</div>
                <div>Size: {pdfFetchDiagnostics.size} bytes</div>
                {pdfFetchDiagnostics.size === 0 && <div style={{ color: '#dc2626' }}>Warning: PDF file is zero bytes</div>}
                {pdfFetchDiagnostics.contentType && !pdfFetchDiagnostics.contentType.includes('pdf') && <div style={{ color: '#dc2626' }}>Warning: Content-Type is not PDF</div>}
                {pdfFetchDiagnostics.error && <div style={{ color: '#dc2626' }}>Error: {pdfFetchDiagnostics.error.message}</div>}
                {error && <div style={{ color: '#dc2626' }}>PDF.js Error: {error.message}</div>}
            </div>
            {/* PDF Viewer Area */}
            <div style={{ flex: 1, position: 'relative', overflow: 'hidden', background: '#f5f5f5' }}>
                {/* PDF Document */}
                <div style={{ width: '100%', height: '100%', overflow: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: 20 }}>
                    {documentFileOptions ? (
                        <Document
                            file={documentFileOptions}
                            onLoadSuccess={handleDocumentLoadSuccess}
                            onLoadError={handleDocumentLoadError}
                            options={documentOptions}
                            loading={<div style={overlayStyle}><div style={spinnerStyle} /><p style={{ color: '#4b5563', fontSize: 16, marginTop: 16 }}>Loading PDF...</p></div>}
                            error={<div style={{ ...overlayStyle, background: 'rgba(255,255,255,0.97)' }}><div style={{ color: '#dc2626', fontWeight: 500 }}>Failed to load document</div></div>}
                        >
                            {isDocumentLoaded && selectedPage && numPages > 0 && selectedPage <= numPages ? (
                                <Page
                                    pageNumber={selectedPage}
                                    scale={scale}
                                    rotate={rotation}
                                    onLoadSuccess={handlePageLoadSuccess}
                                    renderTextLayer={false}
                                    renderAnnotationLayer={false}
                                    loading={<div style={{ width: pageSize.width * scale || 800, height: pageSize.height * scale || 600, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5' }}><div style={spinnerStyle} /><p style={{ marginLeft: 16 }}>Loading page {selectedPage}...</p></div>}
                                />
                            ) : (
                                <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>
                                    <p>Waiting for document to load...</p>
                                    <p style={{ fontSize: 12, marginTop: 8 }}>isDocumentLoaded: {isDocumentLoaded ? 'true' : 'false'}, selectedPage: {selectedPage || 'null'}, numPages: {numPages || 'null'}</p>
                                </div>
                            )}
                        </Document>
                    ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#6b7280' }}>
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ opacity: 0.5 }}>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <p style={{ marginTop: 16, fontWeight: 500 }}>No valid PDF loaded</p>
                            <p style={{ fontSize: 14, marginTop: 4 }}>Select or upload a valid PDF file</p>
                            {pdfFetchDiagnostics.size === 0 && <p style={{ color: '#dc2626' }}>PDF file is zero bytes</p>}
                            {pdfFetchDiagnostics.contentType && !pdfFetchDiagnostics.contentType.includes('pdf') && <p style={{ color: '#dc2626' }}>Content-Type is not PDF</p>}
                            {pdfFetchDiagnostics.error && <p style={{ color: '#dc2626' }}>Error: {pdfFetchDiagnostics.error.message}</p>}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Style helpers
const buttonStyle = (disabled = false) => ({
    padding: '8px',
    background: disabled ? '#f3f4f6' : '#ffffff',
    color: disabled ? '#9ca3af' : '#374151',
    border: '1px solid #d1d5db',
    borderRadius: 6,
    cursor: disabled ? 'not-allowed' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
    ':hover': {
        borderColor: disabled ? '#d1d5db' : '#9ca3af'
    }
});

const primaryButtonStyle = {
    padding: '8px 16px',
    background: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    fontWeight: 500,
    fontSize: 14
};

const secondaryButtonStyle = {
    padding: '8px 16px',
    background: 'white',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: 6,
    cursor: 'pointer',
    fontWeight: 500,
    fontSize: 14
};

const overlayStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(255,255,255,0.9)',
    zIndex: 50,
    backdropFilter: 'blur(4px)'
};

const spinnerStyle = {
    width: 48,
    height: 48,
    border: '4px solid rgba(102, 126, 234, 0.2)',
    borderTop: '4px solid #667eea',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
};

// Inject spinner animation CSS if not already present
if (typeof document !== 'undefined' && !document.querySelector('#spinner-animation-css')) {
    const style = document.createElement('style');
    style.id = 'spinner-animation-css';
    style.textContent = `
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
}

export default PDFPanel;