import React from 'react';
import { Document, Page } from 'react-pdf';

const PDFPanel = ({
    filename,
    pdfUrl,
    pdfLoading,
    onDocumentLoadSuccess,
    onDocumentLoadStart,
    selectedPage,
    setSelectedPage,
    pdfPanelRef,
    pdfPanelWidth,
    scale,
    setScale,
    rotation,
    setRotation,
    numPages,
    handleDownload
}) => {
    return (
        <div
            ref={pdfPanelRef}
            className="pdf-panel"
            style={{
                flex: '0 1 58%',
                minWidth: 0,
                maxWidth: '100%',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                background: 'rgba(255, 255, 255, 0.98)',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(20px)'
            }}
        >
            {/* PDF Viewer */}
            <div className="pdf-viewer" style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                minHeight: 0,
                background: '#f8fafc'
            }}>
                {pdfLoading && (
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(255,255,255,0.95)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 20,
                        backdropFilter: 'blur(5px)'
                    }}>
                        <div className="loading-spinner" style={{
                            width: 32,
                            height: 32,
                            border: '3px solid #e5e7eb',
                            borderTop: '3px solid #667eea',
                            borderRadius: '50%',
                            animation: 'spin 1s linear infinite',
                            marginBottom: 12
                        }}></div>
                        <div style={{
                            fontSize: 14,
                            color: '#667eea',
                            fontWeight: 600
                        }}>Loading PDF...</div>
                    </div>
                )}

                {/* PDF Document Container */}
                <div style={{
                    flex: 1,
                    minHeight: 0,
                    overflow: 'auto',
                    padding: '10px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'flex-start'
                }}>
                    {pdfUrl ? (
                        <Document
                            file={pdfUrl}
                            onLoadSuccess={onDocumentLoadSuccess}
                            onLoadStart={onDocumentLoadStart}
                            onLoadError={(error) => {
                                console.error('PDF load error:', error);
                                console.log('Failed URL:', pdfUrl);
                                console.log('Filename:', filename);
                            }}
                            loading={
                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '40px',
                                    color: '#667eea',
                                    fontSize: 14,
                                    fontWeight: 600
                                }}>
                                    <div style={{
                                        width: 24,
                                        height: 24,
                                        border: '3px solid #e5e7eb',
                                        borderTop: '3px solid #667eea',
                                        borderRadius: '50%',
                                        animation: 'spin 1s linear infinite',
                                        marginBottom: 12
                                    }}></div>
                                    Loading PDF...
                                </div>
                            }
                            error={
                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '40px',
                                    color: '#ef4444',
                                    fontSize: 14,
                                    fontWeight: 600,
                                    textAlign: 'center'
                                }}>
                                    <svg style={{ width: 48, height: 48, marginBottom: 16, color: '#ef4444' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.992-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                    </svg>
                                    <div>Failed to load PDF</div>
                                    <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>
                                        Check console for details
                                    </div>
                                </div>
                            }
                            options={{
                                cMapUrl: 'https://unpkg.com/pdfjs-dist@3.4.120/cmaps/',
                                cMapPacked: true,
                            }}
                        >
                            {selectedPage && pdfPanelWidth > 0 && (
                                <Page
                                    pageNumber={selectedPage}
                                    width={Math.min(pdfPanelWidth * 0.85 * scale, window.innerWidth * 0.5)}
                                    rotation={rotation}
                                    loading={
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            padding: '20px',
                                            color: '#667eea'
                                        }}>
                                            Loading page...
                                        </div>
                                    }
                                    renderTextLayer={false}
                                    renderAnnotationLayer={false}
                                />
                            )}
                        </Document>
                    ) : (
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '60px 40px',
                            color: '#9ca3af',
                            textAlign: 'center'
                        }}>
                            <svg style={{ width: 64, height: 64, marginBottom: 24, color: '#d1d5db' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <div style={{ fontSize: 16, fontWeight: 600, color: '#6b7280', marginBottom: 8 }}>
                                No PDF loaded
                            </div>
                            <div style={{ fontSize: 14, color: '#9ca3af' }}>
                                Upload a PDF file to start viewing and analyzing
                            </div>
                        </div>
                    )}
                </div>

                {/* PDF Controls */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 20px',
                    background: 'rgba(255, 255, 255, 0.98)',
                    borderTop: '1px solid rgba(102, 126, 234, 0.15)',
                    backdropFilter: 'blur(15px)',
                    gap: 20,
                    flexWrap: 'wrap',
                    flexShrink: 0
                }}>
                    {/* Left: View Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {/* Fit Controls */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            background: 'rgba(102, 126, 234, 0.08)',
                            padding: '2px',
                            borderRadius: '8px',
                            border: '1px solid rgba(102, 126, 234, 0.15)'
                        }}>
                            <button
                                onClick={() => setScale(1)}
                                style={{
                                    padding: '8px 12px',
                                    background: scale === 1 ? '#667eea' : 'transparent',
                                    color: scale === 1 ? '#fff' : '#667eea',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: 11,
                                    fontWeight: 600,
                                    transition: 'all 0.2s ease'
                                }}
                                title="Actual size (100%)"
                            >
                                100%
                            </button>
                            <button
                                onClick={() => setScale(0.8)}
                                style={{
                                    padding: '8px 10px',
                                    background: 'transparent',
                                    color: '#667eea',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: 11,
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center'
                                }}
                                title="Fit to width"
                            >
                                <svg style={{ width: 14, height: 14 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                </svg>
                            </button>
                        </div>

                        {/* Rotation Controls */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            background: 'rgba(102, 126, 234, 0.08)',
                            padding: '2px',
                            borderRadius: '8px',
                            border: '1px solid rgba(102, 126, 234, 0.15)'
                        }}>
                            <button
                                onClick={() => setRotation(r => (r - 90 + 360) % 360)}
                                style={{
                                    padding: '8px',
                                    background: 'transparent',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    color: '#667eea',
                                    display: 'flex',
                                    alignItems: 'center',
                                    transition: 'all 0.2s ease'
                                }}
                                title="Rotate left"
                                onMouseEnter={(e) => e.target.style.background = 'rgba(102, 126, 234, 0.1)'}
                                onMouseLeave={(e) => e.target.style.background = 'transparent'}
                            >
                                <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9" />
                                </svg>
                            </button>
                            <button
                                onClick={() => setRotation(r => (r + 90) % 360)}
                                style={{
                                    padding: '8px',
                                    background: 'transparent',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    color: '#667eea',
                                    display: 'flex',
                                    alignItems: 'center',
                                    transition: 'all 0.2s ease'
                                }}
                                title="Rotate right"
                                onMouseEnter={(e) => e.target.style.background = 'rgba(102, 126, 234, 0.1)'}
                                onMouseLeave={(e) => e.target.style.background = 'transparent'}
                            >
                                <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 4v5h-.582m0 0a8.001 8.001 0 00-15.356 2m15.356-2H15" />
                                </svg>
                            </button>
                        </div>

                        {/* Additional Tools */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            background: 'rgba(102, 126, 234, 0.08)',
                            padding: '2px',
                            borderRadius: '8px',
                            border: '1px solid rgba(102, 126, 234, 0.15)'
                        }}>
                            <button
                                onClick={() => window.print()}
                                style={{
                                    padding: '8px',
                                    background: 'transparent',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    color: '#667eea',
                                    display: 'flex',
                                    alignItems: 'center',
                                    transition: 'all 0.2s ease'
                                }}
                                title="Print document"
                                onMouseEnter={(e) => e.target.style.background = 'rgba(102, 126, 234, 0.1)'}
                                onMouseLeave={(e) => e.target.style.background = 'transparent'}
                            >
                                <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                            </button>
                            <button
                                onClick={() => {
                                    if (navigator.share && filename) {
                                        navigator.share({
                                            title: filename,
                                            text: 'Check out this PDF document',
                                            url: window.location.href
                                        });
                                    }
                                }}
                                style={{
                                    padding: '8px',
                                    background: 'transparent',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    color: '#667eea',
                                    display: 'flex',
                                    alignItems: 'center',
                                    transition: 'all 0.2s ease'
                                }}
                                title="Share document"
                                onMouseEnter={(e) => e.target.style.background = 'rgba(102, 126, 234, 0.1)'}
                                onMouseLeave={(e) => e.target.style.background = 'transparent'}
                            >
                                <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Center: Page Navigation */}
                    {numPages && (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            background: 'rgba(102, 126, 234, 0.08)',
                            padding: '6px',
                            borderRadius: '10px',
                            border: '1px solid rgba(102, 126, 234, 0.15)',
                            boxShadow: '0 2px 8px rgba(102, 126, 234, 0.1)'
                        }}>
                            <button
                                onClick={() => setSelectedPage(Math.max(1, selectedPage - 1))}
                                disabled={selectedPage <= 1}
                                style={{
                                    padding: '8px 12px',
                                    background: selectedPage <= 1 ? 'transparent' : '#667eea',
                                    color: selectedPage <= 1 ? '#d1d5db' : '#fff',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: selectedPage <= 1 ? 'not-allowed' : 'pointer',
                                    fontSize: 11,
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    transition: 'all 0.2s ease'
                                }}
                                title="Previous page"
                            >
                                <svg style={{ width: 12, height: 12 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                                </svg>
                                Prev
                            </button>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                padding: '0 12px',
                                fontSize: 12,
                                color: '#374151',
                                fontWeight: 600,
                                background: 'rgba(255, 255, 255, 0.8)',
                                borderRadius: '6px',
                                border: '1px solid rgba(102, 126, 234, 0.1)'
                            }}>
                                <input
                                    type="number"
                                    min={1}
                                    max={numPages}
                                    value={selectedPage}
                                    onChange={e => {
                                        let val = parseInt(e.target.value, 10);
                                        if (!isNaN(val) && val >= 1 && val <= numPages) setSelectedPage(val);
                                    }}
                                    style={{
                                        width: 45,
                                        fontSize: 11,
                                        textAlign: 'center',
                                        border: 'none',
                                        borderRadius: '4px',
                                        padding: '4px 6px',
                                        background: 'transparent',
                                        color: '#374151',
                                        fontWeight: 700,
                                        outline: 'none'
                                    }}
                                />
                                <span style={{ color: '#6b7280', fontSize: 11 }}>of {numPages}</span>
                            </div>

                            <button
                                onClick={() => setSelectedPage(Math.min(numPages, selectedPage + 1))}
                                disabled={selectedPage >= numPages}
                                style={{
                                    padding: '8px 12px',
                                    background: selectedPage >= numPages ? 'transparent' : '#667eea',
                                    color: selectedPage >= numPages ? '#d1d5db' : '#fff',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: selectedPage >= numPages ? 'not-allowed' : 'pointer',
                                    fontSize: 11,
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    transition: 'all 0.2s ease'
                                }}
                                title="Next page"
                            >
                                Next
                                <svg style={{ width: 12, height: 12 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                    )}

                    {/* Right: Zoom Controls */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: 'rgba(102, 126, 234, 0.08)',
                        padding: '6px',
                        borderRadius: '10px',
                        border: '1px solid rgba(102, 126, 234, 0.15)',
                        boxShadow: '0 2px 8px rgba(102, 126, 234, 0.1)'
                    }}>
                        <button
                            onClick={() => setScale(s => Math.max(0.3, s - 0.1))}
                            disabled={scale <= 0.3}
                            style={{
                                padding: '8px',
                                background: scale <= 0.3 ? 'transparent' : '#667eea',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: scale <= 0.3 ? 'not-allowed' : 'pointer',
                                color: scale <= 0.3 ? '#d1d5db' : '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.2s ease'
                            }}
                            title="Zoom out"
                        >
                            <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M20 12H4" />
                            </svg>
                        </button>

                        <div style={{
                            fontSize: 12,
                            color: '#374151',
                            minWidth: '55px',
                            textAlign: 'center',
                            fontWeight: 700,
                            padding: '4px 8px',
                            background: 'rgba(255, 255, 255, 0.8)',
                            borderRadius: '6px',
                            border: '1px solid rgba(102, 126, 234, 0.1)'
                        }}>
                            {(scale * 100).toFixed(0)}%
                        </div>

                        <button
                            onClick={() => setScale(s => Math.min(3, s + 0.1))}
                            disabled={scale >= 3}
                            style={{
                                padding: '8px',
                                background: scale >= 3 ? 'transparent' : '#667eea',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: scale >= 3 ? 'not-allowed' : 'pointer',
                                color: scale >= 3 ? '#d1d5db' : '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.2s ease'
                            }}
                            title="Zoom in"
                        >
                            <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PDFPanel;
