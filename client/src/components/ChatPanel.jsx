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
                    width: 100%;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    background: transparent;
                    border-radius: 0;
                    overflow: hidden;
                    box-shadow: none;
                    border: none;
                    backdrop-filter: none;
                    box-sizing: border-box;
                    position: relative;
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
                    order: 3; /* Ensure it's always at the bottom */
                    position: relative;
                    z-index: 10;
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
                
                .chat-header-title {
                    color: #fff;
                    font-weight: 700;
                    font-size: 18px;
                    margin: 0;
                }
                @media (max-width: 480px) {
                    .chat-header-title {
                        font-size: 16px;
                    }
                }
            `}</style>
            <div className="chat-panel" style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                minHeight: 0,
                background: '#ffffff',
                borderRadius: '0',
                overflow: 'hidden',
                boxShadow: 'none',
                border: 'none',
                backdropFilter: 'none',
                boxSizing: 'border-box',
                position: 'relative'
            }}>
                {/* Chat Header */}
                <div className="chat-header" style={{
                    background: '#ffffff',
                    padding: '20px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid #e5e7eb',
                    flexShrink: 0,
                    order: 1,
                    position: 'relative',
                    zIndex: 10
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: 8,
                            background: '#3b82f6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 16,
                            fontWeight: 700,
                            color: '#ffffff',
                            flexShrink: 0
                        }}>
                            <svg style={{ width: 18, height: 18 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <div>
                            <h3 style={{
                                color: '#111827',
                                fontWeight: 600,
                                fontSize: 18,
                                margin: 0,
                                lineHeight: '1.2'
                            }}>
                                AI Assistant
                            </h3>
                            <p style={{
                                color: '#6b7280',
                                fontSize: 14,
                                margin: 0,
                                lineHeight: '1.3'
                            }}>
                                Ask questions about your document
                            </p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <button
                            onClick={handleClearChat}
                            style={{
                                padding: '8px 12px',
                                background: 'transparent',
                                border: '1px solid #d1d5db',
                                borderRadius: 6,
                                fontSize: 13,
                                color: '#6b7280',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                fontWeight: 500,
                                transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.borderColor = '#9ca3af';
                                e.target.style.color = '#374151';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.borderColor = '#d1d5db';
                                e.target.style.color = '#6b7280';
                            }}
                        >
                            <svg style={{ width: 14, height: 14 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Clear
                        </button>
                        <button
                            onClick={handleExportChat}
                            style={{
                                padding: '8px 12px',
                                background: 'transparent',
                                border: '1px solid #d1d5db',
                                borderRadius: 6,
                                fontSize: 13,
                                color: '#6b7280',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                fontWeight: 500,
                                transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.borderColor = '#9ca3af';
                                e.target.style.color = '#374151';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.borderColor = '#d1d5db';
                                e.target.style.color = '#6b7280';
                            }}
                        >
                            <svg style={{ width: 14, height: 14 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Export
                        </button>
                    </div>
                </div>

                {/* Chat History */}
                <div className="chat-history" style={{
                    flex: '1 1 0',
                    minHeight: 0,
                    padding: '20px 24px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                    order: 2,
                    position: 'relative',
                    background: '#ffffff'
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
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 24 }}>
                                <div style={{
                                    width: 32,
                                    height: 32,
                                    background: '#3b82f6',
                                    borderRadius: 6,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#ffffff',
                                    fontSize: 14,
                                    fontWeight: 600,
                                    flexShrink: 0
                                }}>
                                    AI
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 15, color: '#111827', marginBottom: 12, fontWeight: 500, lineHeight: '1.4' }}>
                                        Your document is ready for analysis. Choose an option below or ask any question about the content.
                                    </div>

                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                                        gap: 12,
                                        marginTop: 16
                                    }}>
                                        <button
                                            onClick={handleSummary}
                                            style={{
                                                padding: '12px 16px',
                                                background: '#ffffff',
                                                border: '1px solid #e5e7eb',
                                                borderRadius: 8,
                                                fontSize: 13,
                                                color: '#374151',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                fontWeight: 500,
                                                transition: 'all 0.2s ease',
                                                justifyContent: 'center',
                                                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.target.style.borderColor = '#3b82f6';
                                                e.target.style.color = '#3b82f6';
                                                e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.15)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.target.style.borderColor = '#e5e7eb';
                                                e.target.style.color = '#374151';
                                                e.target.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05)';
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
                                                padding: '12px 16px',
                                                background: '#ffffff',
                                                border: '1px solid #e5e7eb',
                                                borderRadius: 8,
                                                fontSize: 13,
                                                color: '#374151',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                fontWeight: 500,
                                                transition: 'all 0.2s ease',
                                                justifyContent: 'center',
                                                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.target.style.borderColor = '#ef4444';
                                                e.target.style.color = '#ef4444';
                                                e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.15)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.target.style.borderColor = '#e5e7eb';
                                                e.target.style.color = '#374151';
                                                e.target.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05)';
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
                                                padding: '12px 16px',
                                                background: '#ffffff',
                                                border: '1px solid #e5e7eb',
                                                borderRadius: 8,
                                                fontSize: 13,
                                                color: '#374151',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                fontWeight: 500,
                                                transition: 'all 0.2s ease',
                                                justifyContent: 'center',
                                                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.target.style.borderColor = '#8b5cf6';
                                                e.target.style.color = '#8b5cf6';
                                                e.target.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.15)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.target.style.borderColor = '#e5e7eb';
                                                e.target.style.color = '#374151';
                                                e.target.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05)';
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
                                                padding: '12px 16px',
                                                background: '#ffffff',
                                                border: '1px solid #e5e7eb',
                                                borderRadius: 8,
                                                fontSize: 13,
                                                color: '#374151',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                fontWeight: 500,
                                                transition: 'all 0.2s ease',
                                                justifyContent: 'center',
                                                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.target.style.borderColor = '#f59e0b';
                                                e.target.style.color = '#f59e0b';
                                                e.target.style.boxShadow = '0 4px 12px rgba(245, 158, 11, 0.15)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.target.style.borderColor = '#e5e7eb';
                                                e.target.style.color = '#374151';
                                                e.target.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05)';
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
                                                padding: '12px 16px',
                                                background: '#ffffff',
                                                border: '1px solid #e5e7eb',
                                                borderRadius: 8,
                                                fontSize: 13,
                                                color: '#374151',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                fontWeight: 500,
                                                transition: 'all 0.2s ease',
                                                justifyContent: 'center',
                                                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.target.style.borderColor = '#6b7280';
                                                e.target.style.color = '#6b7280';
                                                e.target.style.boxShadow = '0 4px 12px rgba(107, 114, 128, 0.15)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.target.style.borderColor = '#e5e7eb';
                                                e.target.style.color = '#374151';
                                                e.target.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05)';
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

                {/* Chat Input Container */}
                <div className="chat-input-container" style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 16,
                    padding: '20px 24px',
                    background: '#ffffff',
                    borderTop: '1px solid #e5e7eb',
                    flexShrink: 0,
                    width: '100%',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    order: 3,
                    position: 'relative',
                    zIndex: 10
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        background: '#f9fafb',
                        border: '1px solid #e5e7eb',
                        borderRadius: '12px',
                        padding: '12px 16px',
                        transition: 'all 0.2s ease',
                        flex: 1,
                        minWidth: 0,
                        width: '100%',
                        boxSizing: 'border-box',
                        overflow: 'hidden'
                    }}>
                        <svg style={{ width: 18, height: 18, color: '#9ca3af', flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <input
                            ref={inputRef}
                            type="text"
                            value={question}
                            onChange={e => setQuestion(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder={isLoading ? 'Processing...' : 'Ask me anything about the document...'}
                            disabled={isLoading}
                            style={{
                                flex: 1,
                                border: 'none',
                                background: 'transparent',
                                color: '#111827',
                                fontSize: 14,
                                fontWeight: 500,
                                outline: 'none',
                                minWidth: 0,
                                '::placeholder': {
                                    color: '#9ca3af'
                                }
                            }}
                        />
                        <button
                            ref={sendButtonRef}
                            onClick={handleAsk}
                            disabled={isLoading || !question.trim()}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 36,
                                height: 36,
                                borderRadius: 8,
                                border: 'none',
                                cursor: isLoading || !question.trim() ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s ease',
                                flexShrink: 0,
                                background: isLoading || !question.trim() ? '#f3f4f6' : '#3b82f6',
                                opacity: isLoading || !question.trim() ? 0.6 : 1
                            }}
                            title={isLoading ? 'Processing...' : !question.trim() ? 'Enter a message' : 'Send message'}
                            onMouseEnter={(e) => {
                                if (!isLoading && question.trim()) {
                                    e.target.style.background = '#2563eb';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isLoading && question.trim()) {
                                    e.target.style.background = '#3b82f6';
                                }
                            }}
                        >
                            {isLoading ? (
                                <div style={{
                                    width: 16,
                                    height: 16,
                                    border: '2px solid #d1d5db',
                                    borderTop: '2px solid #9ca3af',
                                    borderRadius: '50%',
                                    animation: 'spin 1s linear infinite'
                                }}></div>
                            ) : (
                                <svg style={{
                                    width: 16,
                                    height: 16,
                                    color: isLoading || !question.trim() ? '#9ca3af' : '#ffffff'
                                }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            )}
                        </button>
                    </div>
                    <div style={{
                        fontSize: 12,
                        color: '#9ca3af',
                        textAlign: 'center',
                        fontWeight: 500
                    }}>
                        Press Enter to send • Shift + Enter for new line
                    </div>
                </div>
            </div>
        </>
    );
};

export default ChatPanel;
