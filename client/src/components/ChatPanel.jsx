import React from 'react';

const ChatPanel = ({
    filename,
    chatHistory,
    isLoading,
    streamingIdx,
    streamingAnswer,
    summary,
    setSummary,
    redFlags,
    setRedFlags,
    notes,
    setNotes,
    complianceReport,
    setComplianceReport,
    extractedTables,
    setExtractedTables,
    showMetadata,
    setShowMetadata,
    pdfMetadata,
    handleSummary,
    handleRedFlags,
    handleNotes,
    handleComplianceCheck,
    handleExtractTables,
    fetchPdfMetadata,
    question,
    setQuestion,
    handleAsk,
    handleKeyPress,
    inputRef,
    sendButtonRef,
    handleClearChat,
    handleExportChat
}) => {
    return (
        <>
            <style>{`
                /* Override any existing scrollbar styles and remove for chat panel only */
                .chat-panel,
                .chat-panel *,
                .chat-scroll-container,
                .chat-history,
                .chat-messages {
                    scrollbar-width: none !important;
                    -ms-overflow-style: none !important;
                }
                .chat-panel::-webkit-scrollbar,
                .chat-panel *::-webkit-scrollbar,
                .chat-scroll-container::-webkit-scrollbar,
                .chat-history::-webkit-scrollbar,
                .chat-messages::-webkit-scrollbar {
                    display: none !important;
                    width: 0 !important;
                    height: 0 !important;
                    opacity: 0 !important;
                    background: transparent !important;
                }
                
                /* Ensure no overflow from parent containers */
                .chat-panel {
                    contain: layout style paint;
                    isolation: isolate;
                }
                
                /* Force hide any scrollbars that might appear from parent layouts */
                html, body {
                    overflow-x: hidden !important;
                }
                
                /* Override ChatUI styles that might be causing issues */
                .chat-ui * {
                    box-sizing: border-box;
                }
                
                /* Specifically target any chat-related scrollbars */
                div[class*="chat"]::-webkit-scrollbar,
                div[id*="chat"]::-webkit-scrollbar,
                .chat-ui *::-webkit-scrollbar {
                    display: none !important;
                    width: 0 !important;
                    height: 0 !important;
                }
                
                /* Ensure the main layout doesn't overflow */
                .chat-ui {
                    overflow: hidden !important;
                }
                
                /* Fix parent container overflow issues */
                .chat-ui > div {
                    overflow: hidden !important;
                }
                
                /* Ensure flex containers don't create horizontal scrollbars */
                div[style*="display: flex"] {
                    overflow: hidden !important;
                    box-sizing: border-box !important;
                }
                
                /* Chat Panel Base Styles */
                .chat-panel {
                    flex: 0 1 42%;
                    min-width: 320px;
                    max-width: 100%;
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    background: rgba(255, 255, 255, 0.98);
                    border-radius: 16px;
                    overflow: hidden;
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    backdrop-filter: blur(20px);
                    box-sizing: border-box;
                    position: relative;
                    flex-shrink: 1;
                    min-width: 280px;
                }
                
                /* Responsive Breakpoints */
                @media (max-width: 1024px) {
                    .chat-panel {
                        flex: 0 1 45%;
                        min-width: 300px;
                    }
                }
                
                @media (max-width: 768px) {
                    .chat-panel {
                        flex: 1 1 100% !important;
                        min-width: 100% !important;
                        border-radius: 12px !important;
                        margin: 8px !important;
                        max-width: calc(100% - 16px) !important;
                    }
                }
                
                @media (max-width: 480px) {
                    .chat-panel {
                        margin: 4px !important;
                        border-radius: 8px !important;
                        max-width: calc(100% - 8px) !important;
                    }
                }
                
                /* Remove ALL Scrollbars */
                .chat-scroll-container {
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                    overflow-y: auto;
                    overflow-x: hidden;
                }
                .chat-scroll-container::-webkit-scrollbar {
                    display: none;
                }
                
                /* Remove scrollbars from all elements */
                .chat-panel * {
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                }
                .chat-panel *::-webkit-scrollbar {
                    display: none;
                }
                
                /* Specifically target chat history */
                .chat-history {
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                    overflow-x: hidden;
                }
                .chat-history::-webkit-scrollbar {
                    display: none;
                }
                
                /* Chat Input Container */
                .chat-input-container {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    padding: 16px;
                    background: rgba(248, 250, 252, 0.8);
                    border-top: 1px solid rgba(226, 232, 240, 0.5);
                    backdrop-filter: blur(20px);
                    flex-shrink: 0;
                    width: 100%;
                    box-sizing: border-box;
                    overflow: hidden;
                }
                
                @media (max-width: 480px) {
                    .chat-input-container {
                        padding: 12px 8px;
                        gap: 8px;
                    }
                }
                
                /* Action Buttons */
                .chat-action-buttons {
                    display: flex;
                    gap: 8px;
                    flex-wrap: wrap;
                    justify-content: center;
                    width: 100%;
                    box-sizing: border-box;
                    overflow: hidden;
                }
                
                @media (max-width: 640px) {
                    .chat-action-buttons {
                        gap: 6px;
                    }
                    
                    .chat-action-buttons button {
                        padding: 6px 10px !important;
                        font-size: 11px !important;
                        min-width: auto !important;
                        flex: 1 1 calc(50% - 3px);
                        max-width: calc(50% - 3px);
                    }
                }
                
                @media (max-width: 380px) {
                    .chat-action-buttons button {
                        flex: 1 1 100% !important;
                        max-width: 100% !important;
                        margin-bottom: 4px;
                    }
                }
                
                /* Input Field Responsive */
                .chat-input-field {
                    flex: 1;
                    border: none;
                    background: transparent;
                    color: #1f2937;
                    font-size: 14px;
                    font-weight: 500;
                    outline: none;
                    min-width: 0;
                }
                
                @media (max-width: 480px) {
                    .chat-input-field {
                        font-size: 16px; /* Prevents zoom on iOS */
                    }
                }
                
                /* Send Button Responsive */
                .chat-send-button {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 42px;
                    height: 42px;
                    border-radius: 14px;
                    border: none;
                    cursor: pointer;
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                    flex-shrink: 0;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
                }
                
                .chat-send-button:hover:not(:disabled) {
                    transform: translateY(-1px);
                    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5);
                }
                
                .chat-send-button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    background: rgba(156, 163, 175, 0.2);
                    box-shadow: none;
                    transform: none;
                }
                
                @media (max-width: 480px) {
                    .chat-send-button {
                        width: 38px;
                        height: 38px;
                        border-radius: 12px;
                    }
                }
                
                /* Chat Messages Responsive */
                @media (max-width: 480px) {
                    .chat-history .analysis-card {
                        margin: 8px 0 !important;
                        padding: 12px !important;
                    }
                    
                    .chat-history .analysis-card button {
                        font-size: 10px !important;
                        padding: 3px 6px !important;
                    }
                }
            `}</style>
            <div className="chat-panel" style={{
                flex: '0 1 42%',
                minWidth: '320px',
                maxWidth: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                background: 'rgba(255, 255, 255, 0.98)',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(20px)',
                boxSizing: 'border-box'
            }}>
                {/* Chat Header */}
                <div className="chat-header" style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: 'none',
                    flexShrink: 0
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                            width: 40,
                            height: 40,
                            borderRadius: 12,
                            background: 'rgba(255, 255, 255, 0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 18,
                            fontWeight: 700,
                            color: '#fff',
                            boxShadow: '0 6px 16px rgba(255, 255, 255, 0.2)',
                            backdropFilter: 'blur(10px)'
                        }}>
                            <svg style={{ width: 20, height: 20 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                        </div>
                        <h3 style={{
                            color: '#fff',
                            fontWeight: 700,
                            fontSize: 18,
                            margin: 0,
                            '@media (max-width: 480px)': {
                                fontSize: 16
                            }
                        }}>Handlers AI</h3>
                    </div>
                </div>

                {/* Chat History */}
                <div className="chat-history" style={{
                    flex: 1,
                    padding: '16px',
                    overflow: 'hidden',
                    minHeight: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none'
                }}>
                    <div className="chat-scroll-container" style={{
                        flex: 1,
                        overflowY: 'auto',
                        overflowX: 'hidden',
                        scrollBehavior: 'smooth',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none'
                    }}>
                        {chatHistory.length === 0 && filename && (
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                                <div style={{
                                    width: 32,
                                    height: 32,
                                    background: 'linear-gradient(135deg, #1a237e, #3f51b5)',
                                    borderRadius: 8,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#ffd700',
                                    fontSize: 14,
                                    fontWeight: 700,
                                    flexShrink: 0,
                                    boxShadow: '0 2px 8px rgba(26, 35, 126, 0.3)'
                                }}>
                                    H
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 14, color: '#111827', marginBottom: 8, fontWeight: 600 }}>
                                        Your PDF is loaded and ready. You can view it on the left and ask questions about it here.
                                    </div>

                                    <div style={{ display: 'flex', gap: 6, marginTop: 16, flexWrap: 'wrap' }}>
                                        <button
                                            onClick={handleSummary}
                                            style={{
                                                padding: '8px 12px',
                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                border: 'none',
                                                borderRadius: 10,
                                                fontSize: 12,
                                                color: '#fff',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 6,
                                                fontWeight: 600,
                                                boxShadow: '0 3px 10px rgba(102, 126, 234, 0.3)',
                                                flex: '1 1 auto',
                                                minWidth: '100px',
                                                justifyContent: 'center'
                                            }}
                                        >
                                            <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            Summary
                                        </button>
                                        <button
                                            onClick={handleRedFlags}
                                            style={{
                                                padding: '10px 16px',
                                                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                                border: 'none',
                                                borderRadius: 12,
                                                fontSize: 13,
                                                color: '#fff',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                            }}
                                        >
                                            <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Key Notes
                                        </button>
                                        <button
                                            onClick={handleComplianceCheck}
                                            style={{
                                                padding: '10px 16px',
                                                background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                                                border: 'none',
                                                borderRadius: 12,
                                                fontSize: 13,
                                                color: '#fff',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                fontWeight: 600,
                                                boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
                                            }}
                                        >
                                            <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                                            </svg>
                                            Legal Check
                                        </button>
                                        <button
                                            onClick={handleExtractTables}
                                            style={{
                                                padding: '10px 16px',
                                                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                                border: 'none',
                                                borderRadius: 12,
                                                fontSize: 13,
                                                color: '#fff',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                fontWeight: 600,
                                                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
                                            }}
                                        >
                                            <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                            </svg>
                                            Find Tables
                                        </button>
                                        <button
                                            onClick={fetchPdfMetadata}
                                            style={{
                                                padding: '10px 16px',
                                                background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                                                border: 'none',
                                                borderRadius: 12,
                                                fontSize: 13,
                                                color: '#fff',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                fontWeight: 600,
                                                boxShadow: '0 4px 12px rgba(107, 114, 128, 0.3)'
                                            }}
                                        >
                                            <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Metadata
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {chatHistory.length === 0 && !filename && (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', gap: 16 }}>
                                <div style={{ fontSize: 16, color: '#6b7280', textAlign: 'center' }}>
                                    Welcome to Handlers AI
                                </div>
                                <div style={{ fontSize: 14, color: '#9ca3af', textAlign: 'center' }}>
                                    Upload a PDF document to get started with AI-powered analysis
                                </div>
                            </div>
                        )}

                        {chatHistory.map((msg, idx) => (
                            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                                <div style={{
                                    width: 32,
                                    height: 32,
                                    background: msg.question ? '#e5e7eb' : 'linear-gradient(135deg, #1a237e, #3f51b5)',
                                    borderRadius: msg.question ? '50%' : 8,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: msg.question ? '#374151' : '#ffd700',
                                    fontSize: 14,
                                    fontWeight: msg.question ? 600 : 700,
                                    flexShrink: 0,
                                    boxShadow: msg.question ? 'none' : '0 2px 8px rgba(26, 35, 126, 0.3)'
                                }}>
                                    {msg.question ? 'U' : 'H'}
                                </div>
                                <div style={{ flex: 1, fontSize: 14, color: '#111827', lineHeight: 1.5 }}>
                                    {streamingIdx === idx ? (
                                        typeof streamingAnswer === 'string' && streamingAnswer
                                            ? streamingAnswer
                                            : (
                                                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                    <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#8b5cf6' }}></span>
                                                    <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#8b5cf6' }}></span>
                                                    <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#8b5cf6' }}></span>
                                                </span>
                                            )
                                    ) : (
                                        typeof (msg.question || msg.answer) === 'string'
                                            ? (msg.question || msg.answer)
                                            : typeof (msg.question || msg.answer) === 'object'
                                                ? JSON.stringify(msg.question || msg.answer)
                                                : String(msg.question || msg.answer)
                                    )}
                                </div>
                            </div>
                        ))}

                        {/* AI Analysis Results Display */}
                        {summary && (
                            <div className="analysis-card analysis-card-summary">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 12, fontWeight: 700 }}>H</div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: '#0c4a6e' }}>📋 Document Summary</div>
                                </div>
                                <div style={{ fontSize: 13, color: '#0369a1', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                    {typeof summary === 'string' ? summary : (summary ? JSON.stringify(summary) : 'Error displaying summary')}
                                </div>
                                <button onClick={() => setSummary('')} style={{ marginTop: 8, padding: '4px 8px', background: '#0284c7', color: 'white', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>Close</button>
                            </div>
                        )}

                        {redFlags && (
                            <div className="analysis-card analysis-card-risk">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 12, fontWeight: 700 }}>H</div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: '#dc2626' }}>🚩 Risk Analysis</div>
                                </div>
                                <div style={{ fontSize: 13, color: '#991b1b', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                    {typeof redFlags === 'string' ? redFlags : (redFlags ? JSON.stringify(redFlags) : 'Error displaying risk analysis')}
                                </div>
                                <button onClick={() => setRedFlags('')} style={{ marginTop: 8, padding: '4px 8px', background: '#dc2626', color: 'white', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>Close</button>
                            </div>
                        )}

                        {notes && (
                            <div className="analysis-card analysis-card-notes">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 12, fontWeight: 700 }}>H</div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: '#365314' }}>📝 Key Notes & Points</div>
                                </div>
                                <div style={{ fontSize: 13, color: '#4d7c0f', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                    {typeof notes === 'string' ? notes : (notes ? JSON.stringify(notes) : 'Error displaying notes')}
                                </div>
                                <button onClick={() => setNotes('')} style={{ marginTop: 8, padding: '4px 8px', background: '#65a30d', color: 'white', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>Close</button>
                            </div>
                        )}

                        {complianceReport && (
                            <div className="analysis-card analysis-card-compliance">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 12, fontWeight: 700 }}>H</div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: '#7c3aed' }}>⚖️ Legal & Compliance Analysis</div>
                                </div>
                                <div style={{ fontSize: 13, color: '#6b46c1', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                    {typeof complianceReport === 'string' ? complianceReport : (complianceReport ? JSON.stringify(complianceReport) : 'Error displaying compliance report')}
                                </div>
                                <button onClick={() => setComplianceReport('')} style={{ marginTop: 8, padding: '4px 8px', background: '#7c3aed', color: 'white', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>Close</button>
                            </div>
                        )}

                        {extractedTables.length > 0 && (
                            <div className="analysis-card analysis-card-tables">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 12, fontWeight: 700 }}>H</div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: '#166534' }}>📊 Table Analysis</div>
                                </div>
                                {extractedTables.map((table, idx) => (
                                    <div key={idx} style={{ marginBottom: 8 }}>
                                        <div style={{ fontSize: 12, fontWeight: 600, color: '#166534', marginBottom: 4 }}>Page: {table.page}</div>
                                        <div style={{ fontSize: 13, color: '#15803d', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                            {typeof table.data === 'string' ? table.data : (table.data ? JSON.stringify(table.data) : 'Error displaying table data')}
                                        </div>
                                    </div>
                                ))}
                                <button onClick={() => setExtractedTables([])} style={{ marginTop: 8, padding: '4px 8px', background: '#16a34a', color: 'white', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>Close</button>
                            </div>
                        )}

                        {showMetadata && pdfMetadata && (
                            <div className="analysis-card analysis-card-metadata">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 12, fontWeight: 700 }}>H</div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: '#374151' }}>📋 Document Metadata</div>
                                </div>
                                <div style={{ fontSize: 13, color: '#4b5563', lineHeight: 1.6 }}>
                                    <div><strong>Title:</strong> {pdfMetadata.title}</div>
                                    <div><strong>Author:</strong> {pdfMetadata.author}</div>
                                    <div><strong>Pages:</strong> {pdfMetadata.pages}</div>
                                    <div><strong>Created:</strong> {pdfMetadata.created}</div>
                                    {pdfMetadata.aiAnalysis && (
                                        <div style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>
                                            <strong>AI Analysis:</strong><br />
                                            {typeof pdfMetadata.aiAnalysis === 'string' ? pdfMetadata.aiAnalysis : (pdfMetadata.aiAnalysis ? JSON.stringify(pdfMetadata.aiAnalysis) : 'Error displaying AI analysis')}
                                        </div>
                                    )}
                                </div>
                                <button onClick={() => setShowMetadata(false)} style={{ marginTop: 8, padding: '4px 8px', background: '#6b7280', color: 'white', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>Close</button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Chat Input */}
                <div className="chat-input-container">
                    {/* Chat Management Buttons */}
                    <div className="chat-action-buttons" style={{
                        marginBottom: 12,
                        justifyContent: 'center'
                    }}>
                        <button
                            onClick={() => handleClearChat && handleClearChat()}
                            style={{
                                padding: '8px 12px',
                                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                border: 'none',
                                borderRadius: 8,
                                fontSize: 12,
                                color: '#fff',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                fontWeight: 500,
                                boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)'
                            }}
                            title="Clear chat history"
                            disabled={!chatHistory || chatHistory.length === 0}
                        >
                            <svg style={{ width: 14, height: 14 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Clear
                        </button>
                        <button
                            onClick={() => handleExportChat && handleExportChat()}
                            style={{
                                padding: '8px 12px',
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                border: 'none',
                                borderRadius: 8,
                                fontSize: 12,
                                color: '#fff',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                fontWeight: 500,
                                boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
                            }}
                            title="Export chat history"
                            disabled={!chatHistory || chatHistory.length === 0}
                        >
                            <svg style={{ width: 14, height: 14 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Export
                        </button>
                    </div>

                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        background: 'rgba(255, 255, 255, 0.98)',
                        border: '2px solid rgba(102, 126, 234, 0.2)',
                        borderRadius: '18px',
                        padding: '14px 18px',
                        backdropFilter: 'blur(20px)',
                        boxShadow: '0 8px 25px rgba(102, 126, 234, 0.12)',
                        transition: 'all 0.2s ease',
                        flex: 1,
                        minWidth: 0,
                        width: '100%',
                        boxSizing: 'border-box',
                        overflow: 'hidden'
                    }}>
                        <svg style={{ width: 18, height: 18, color: '#667eea', flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <input
                            ref={inputRef}
                            type="text"
                            value={question}
                            onChange={e => setQuestion(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder={isLoading ? 'Processing...' : 'Ask me anything...'}
                            disabled={isLoading}
                            className="chat-input-field"
                        />
                        <button
                            ref={sendButtonRef}
                            onClick={handleAsk}
                            disabled={isLoading || !question.trim()}
                            className="chat-send-button"
                            title={isLoading ? 'Processing...' : !question.trim() ? 'Enter a message' : 'Send message'}
                        >
                            {isLoading ? (
                                <div style={{
                                    width: 18,
                                    height: 18,
                                    border: '2px solid rgba(255, 255, 255, 0.3)',
                                    borderTop: '2px solid #fff',
                                    borderRadius: '50%',
                                    animation: 'spin 1s linear infinite'
                                }}></div>
                            ) : (
                                <svg style={{
                                    width: 18,
                                    height: 16,
                                    color: isLoading || !question.trim() ? '#9ca3af' : '#fff'
                                }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            )}
                        </button>
                    </div>
                    <div style={{
                        fontSize: 11,
                        color: 'rgba(102, 126, 234, 0.6)',
                        marginTop: 12,
                        textAlign: 'center',
                        fontWeight: 500,
                        letterSpacing: '0.3px'
                    }}>
                        Press Enter to send • Shift + Enter for new line
                    </div>
                </div>
            </div>
        </>
    );
};

export default ChatPanel;
