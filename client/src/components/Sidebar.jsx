import React from 'react';

const Sidebar = ({
    sidebarCollapsed = false,
    setSidebarCollapsed = () => { },
    pdfSearch = '',
    setPdfSearch = () => { },
    handlePdfSearch = () => { },
    pdfSearchResults = [],
    setPdfSearchResults = () => { },
    filename,
    handleNewFile = () => { },
    fileInputRef,
    handleFileSelect = () => { }
}) => {
    return (
        <div className={`sidebar ${sidebarCollapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`} style={{
            width: '100%',
            height: '100%'
        }}>
            {/* Sidebar Brand/Header */}
            <div className={`sidebar-brand ${sidebarCollapsed ? 'sidebar-brand-collapsed' : 'sidebar-brand-expanded'}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="brand-icon">
                        <svg style={{ width: 24, height: 24, color: '#fff' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    {!sidebarCollapsed && <div></div>}
                </div>
                {/* Collapse Button */}
                <button
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    className="collapse-button"
                    style={{
                        background: 'rgba(255, 255, 255, 0.25)',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        cursor: 'pointer',
                        padding: '10px',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                    }}
                >
                    <svg
                        style={{
                            width: 18,
                            height: 18,
                            color: '#fff',
                            transform: sidebarCollapsed ? 'rotate(180deg)' : 'rotate(0deg)'
                        }}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                    </svg>
                </button>
            </div>

            {/* Search Bar */}
            <div style={{
                padding: sidebarCollapsed ? '0 10px 16px 10px' : '0 20px 16px 20px'
            }}>
                {sidebarCollapsed ? (
                    <div
                        className="search-container"
                        style={{
                            justifyContent: 'center',
                            cursor: 'pointer',
                            position: 'relative'
                        }}
                        onClick={() => {
                            setSidebarCollapsed(false);
                            const searchInput = document.querySelector('.search-input');
                            if (searchInput) searchInput.focus();
                        }}
                        title="Click to expand and search"
                    >
                        <svg style={{ width: 18, height: 18, color: '#667eea' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        {pdfSearchResults.length > 0 && (
                            <div style={{
                                position: 'absolute',
                                top: '6px',
                                right: '6px',
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: '#10b981',
                                boxShadow: '0 0 0 2px rgba(16, 185, 129, 0.3)'
                            }}></div>
                        )}
                    </div>
                ) : (
                    <div className="search-container" style={{ marginBottom: '16px' }}>
                        <svg style={{ width: 18, height: 18, color: '#667eea' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            className="search-input"
                            placeholder="Search in PDF..."
                            value={pdfSearch}
                            onChange={(e) => setPdfSearch(e.target.value)}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handlePdfSearch();
                                }
                            }}
                        />
                        {pdfSearch && (
                            <button
                                onClick={() => {
                                    setPdfSearch('');
                                    setPdfSearchResults([]);
                                }}
                                className="search-button"
                            >
                                Search
                            </button>
                        )}
                    </div>
                )}

                {/* Search Results */}
                {!sidebarCollapsed && pdfSearchResults.length > 0 && (
                    <div style={{
                        background: 'rgba(255, 255, 255, 0.9)',
                        borderRadius: '8px',
                        border: '1px solid rgba(102, 126, 234, 0.1)',
                        backdropFilter: 'blur(10px)',
                        maxHeight: '200px',
                        overflowY: 'auto',
                        marginBottom: '16px'
                    }}>
                        <div style={{
                            padding: '8px 12px',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#667eea',
                            borderBottom: '1px solid rgba(102, 126, 234, 0.1)',
                            background: 'rgba(102, 126, 234, 0.05)'
                        }}>
                            Search Results ({pdfSearchResults.length})
                        </div>
                        {pdfSearchResults.map((result, index) => (
                            <div
                                key={index}
                                style={{
                                    padding: '10px 12px',
                                    borderBottom: index < pdfSearchResults.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none',
                                    cursor: 'pointer',
                                }}
                                onMouseEnter={(e) => e.target.style.background = 'rgba(102, 126, 234, 0.05)'}
                                onMouseLeave={(e) => e.target.style.background = 'transparent'}
                            >
                                <div style={{
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    color: '#667eea',
                                    marginBottom: '4px'
                                }}>
                                    {result.page}
                                </div>
                                <div style={{
                                    fontSize: '13px',
                                    color: '#374151',
                                    lineHeight: '1.4'
                                }}>
                                    {typeof result.context === 'string' ? result.context.substring(0, 100) + (result.context.length > 100 ? '...' : '') : 'Search result found'}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Recent Files */}
            {!sidebarCollapsed && (
                <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px' }}>
                    <div style={{
                        padding: '12px 0 16px 0',
                        borderBottom: '1px solid rgba(102, 126, 234, 0.12)',
                        marginBottom: '16px'
                    }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '8px'
                        }}>
                            <h3 style={{
                                fontSize: 15,
                                fontWeight: 700,
                                color: '#1f2937',
                                margin: 0,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8
                            }}>
                                <div style={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: '50%',
                                    background: '#667eea'
                                }}></div>
                                Recent Files
                            </h3>
                            <div style={{
                                fontSize: 11,
                                fontWeight: 600,
                                color: '#667eea',
                                background: 'rgba(102, 126, 234, 0.1)',
                                padding: '2px 8px',
                                borderRadius: '12px',
                                border: '1px solid rgba(102, 126, 234, 0.2)'
                            }}>
                                {filename ? '1' : '0'}
                            </div>
                        </div>
                        <div style={{
                            fontSize: 12,
                            color: '#6b7280',
                            fontWeight: 500
                        }}>
                            {filename ? 'Currently active document' : 'No documents loaded'}
                        </div>
                    </div>

                    {filename ? (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            padding: '12px 16px',
                            background: 'rgba(102, 126, 234, 0.08)',
                            border: '1px solid rgba(102, 126, 234, 0.15)',
                            borderRadius: '8px',
                            marginBottom: '8px',
                            cursor: 'pointer'
                        }}>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                <svg style={{ width: 20, height: 20, color: '#fff' }} fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
                                </svg>
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{
                                    fontWeight: 600,
                                    color: '#1f2937',
                                    fontSize: 14,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    marginBottom: 4
                                }}>
                                    {filename.length > 25 ? filename.substring(0, 25) + '...' : filename}
                                </div>
                                <div style={{
                                    fontSize: 12,
                                    color: '#6b7280',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8
                                }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <div style={{
                                            width: 6,
                                            height: 6,
                                            borderRadius: '50%',
                                            background: '#10b981'
                                        }}></div>
                                        Active
                                    </span>
                                    <span style={{ color: '#d1d5db' }}>•</span>
                                    <span>PDF</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div style={{
                            padding: '20px 16px',
                            textAlign: 'center',
                            color: '#9ca3af',
                            background: 'rgba(156, 163, 175, 0.05)',
                            borderRadius: '8px',
                            border: '1px dashed rgba(156, 163, 175, 0.3)'
                        }}>
                            <svg style={{ width: 32, height: 32, color: '#d1d5db', margin: '0 auto 12px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <p style={{ fontSize: 13, fontWeight: 500, margin: 0, color: '#6b7280' }}>No files uploaded</p>
                            <p style={{ fontSize: 11, margin: '4px 0 0 0', color: '#9ca3af' }}>Upload a PDF to get started</p>
                        </div>
                    )}
                </div>
            )}

            {/* New File/Folder Buttons */}
            {!sidebarCollapsed && (
                <div style={{
                    padding: '20px',
                    borderTop: '1px solid rgba(102, 126, 234, 0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                }}>
                    <button onClick={handleNewFile} className="modern-button">
                        <svg style={{ width: 20, height: 20 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        Upload PDF
                    </button>

                    <div style={{ display: 'flex', gap: 8 }}>
                        <button style={{
                            flex: 1,
                            background: 'rgba(102, 126, 234, 0.1)',
                            color: '#667eea',
                            border: '1px solid rgba(102, 126, 234, 0.2)',
                            borderRadius: 12,
                            padding: '12px 16px',
                            fontWeight: 600,
                            fontSize: 13,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                            backdropFilter: 'blur(10px)'
                        }}>
                            <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 21l4-4 4 4" />
                            </svg>
                            Folder
                        </button>

                        <button style={{
                            flex: 1,
                            background: 'rgba(16, 185, 129, 0.1)',
                            color: '#10b981',
                            border: '1px solid rgba(16, 185, 129, 0.2)',
                            borderRadius: 12,
                            padding: '12px 16px',
                            fontWeight: 600,
                            fontSize: 13,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                            backdropFilter: 'blur(10px)'
                        }}>
                            <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            AI Chat
                        </button>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/pdf"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                    />
                </div>
            )}
        </div>
    );
};

export default Sidebar;
