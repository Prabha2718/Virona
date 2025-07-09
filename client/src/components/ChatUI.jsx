import React, { useState, useRef, useEffect } from 'react';
import { pdfjs } from 'react-pdf';
import Sidebar from './Sidebar';
import PDFPanel from './PDFPanel';
import ChatPanel from './ChatPanel';
import '../styles/ChatUI.css';
import * as chatUtils from '../utils/chatUtils';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.js';

const ChatUI = ({ filename, chatHistory, setChatHistory, answer, setAnswer, user }) => {
    // State management
    const [question, setQuestion] = useState('');
    const [summary, setSummary] = useState('');
    const [redFlags, setRedFlags] = useState('');
    const [notes, setNotes] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [streamingAnswer, setStreamingAnswer] = useState('');
    const [streamingIdx, setStreamingIdx] = useState(null);
    const [pdfMetadata, setPdfMetadata] = useState(null);
    const [pdfSearch, setPdfSearch] = useState('');
    const [pdfSearchResults, setPdfSearchResults] = useState([]);
    const [selectedPage, setSelectedPage] = useState(1);
    const [extractedTables, setExtractedTables] = useState([]);
    const [extractedImages, setExtractedImages] = useState([]);
    const [showMetadata, setShowMetadata] = useState(false);
    const [complianceReport, setComplianceReport] = useState('');
    const [numPages, setNumPages] = useState(null);
    const [pendingEdit, setPendingEdit] = useState(null);
    const [editStatus, setEditStatus] = useState('');
    const [pdfVersion, setPdfVersion] = useState(0);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });
    const [scale, setScale] = useState(1.0);
    const [rotation, setRotation] = useState(0);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [pdfPanelWidth, setPdfPanelWidth] = useState(0);

    // Refs
    const hasLoadedPdf = useRef(false);
    const inputRef = useRef(null);
    const sendButtonRef = useRef(null);
    const pdfPanelRef = useRef(null);
    const fileInputRef = useRef(null);

    // Computed values
    const pdfUrl = filename ? `http://localhost:8000/pdf/file?filename=${encodeURIComponent(filename)}&v=${pdfVersion}` : null;

    // PDF document handlers
    const onDocumentLoadSuccess = ({ numPages }) => {
        console.log('PDF loaded successfully:', filename, 'Pages:', numPages);
        setNumPages(numPages);
        setPdfLoading(false);
        if (!hasLoadedPdf.current) {
            setSelectedPage(1);
            hasLoadedPdf.current = true;
        }
    };

    const onDocumentLoadStart = () => {
        console.log('PDF loading started:', filename, 'URL:', pdfUrl);
        setPdfLoading(true);
    };

    // Effects
    useEffect(() => {
        console.log('ChatUI Props:', { filename, pdfUrl });
    }, [filename, pdfUrl]);

    useEffect(() => {
        hasLoadedPdf.current = false;
    }, [filename]);

    useEffect(() => {
        if (pdfPanelRef.current) {
            setPdfPanelWidth(pdfPanelRef.current.offsetWidth);
        }
    }, [pdfPanelRef.current, sidebarCollapsed]);

    useEffect(() => {
        if (toast.show) {
            const timer = setTimeout(() => {
                setToast({ show: false, message: '', type: '' });
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [toast.show]);

    // Handler functions using chatUtils
    const handleAsk = () => {
        chatUtils.handleAskEnhanced(
            question,
            isLoading,
            user,
            filename,
            setQuestion,
            setIsLoading,
            setStreamingAnswer,
            setStreamingIdx,
            setChatHistory,
            chatHistory,
            setAnswer,
            inputRef,
            sendButtonRef,
            setToast
        );
    };

    const handleKeyPress = (e) => {
        chatUtils.handleKeyPress(e, handleAsk);
    };

    const handleDownload = (asDocx = false) => {
        chatUtils.handleDownload(filename, asDocx);
    };

    const handleSummary = () => {
        chatUtils.handleSummary(filename, setSummary);
    };

    const handleRedFlags = () => {
        chatUtils.handleRedFlags(filename, setRedFlags);
    };

    const handleNotes = () => {
        chatUtils.handleNotes(filename, setNotes);
    };

    const handleComplianceCheck = () => {
        chatUtils.handleComplianceCheck(filename, setComplianceReport);
    };

    const handleExtractTables = () => {
        chatUtils.handleExtractTables(filename, setExtractedTables);
    };

    const fetchPdfMetadata = () => {
        chatUtils.fetchPdfMetadata(filename, setPdfMetadata, setShowMetadata, numPages);
    };

    const handlePdfSearch = () => {
        chatUtils.handlePdfSearch(filename, pdfSearch, setPdfSearchResults);
    };

    const handleNewFile = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFileSelect = (event) => {
        chatUtils.handleFileSelect(event, setToast);
    };

    const handleClearChat = () => {
        chatUtils.clearChatHistory(setChatHistory, setToast);
    };

    const handleExportChat = () => {
        chatUtils.exportChatHistory(chatHistory, filename);
    };

    return (
        <div className="chat-ui" style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            overflow: 'hidden'
        }}>
            <style>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>

            <div style={{
                display: 'flex',
                flex: 1,
                minHeight: 0
            }}>
                {/* Sidebar */}
                <Sidebar
                    sidebarCollapsed={sidebarCollapsed}
                    setSidebarCollapsed={setSidebarCollapsed}
                    pdfSearch={pdfSearch}
                    setPdfSearch={setPdfSearch}
                    handlePdfSearch={handlePdfSearch}
                    pdfSearchResults={pdfSearchResults}
                    setPdfSearchResults={setPdfSearchResults}
                    filename={filename}
                    handleNewFile={handleNewFile}
                    fileInputRef={fileInputRef}
                    handleFileSelect={handleFileSelect}
                />

                {/* Main Content Area */}
                <div style={{
                    flex: 1,
                    display: 'flex',
                    gap: 8,
                    padding: '8px 8px 8px 0',
                    minHeight: 0,
                    height: 'calc(100vh - 40px)'
                }}>
                    {/* Enhanced Chat Panel */}
                    <ChatPanel
                        filename={filename}
                        chatHistory={chatHistory}
                        isLoading={isLoading}
                        streamingIdx={streamingIdx}
                        streamingAnswer={streamingAnswer}
                        summary={summary}
                        setSummary={setSummary}
                        redFlags={redFlags}
                        setRedFlags={setRedFlags}
                        notes={notes}
                        setNotes={setNotes}
                        complianceReport={complianceReport}
                        setComplianceReport={setComplianceReport}
                        extractedTables={extractedTables}
                        setExtractedTables={setExtractedTables}
                        showMetadata={showMetadata}
                        setShowMetadata={setShowMetadata}
                        pdfMetadata={pdfMetadata}
                        handleSummary={handleSummary}
                        handleRedFlags={handleRedFlags}
                        handleNotes={handleNotes}
                        handleComplianceCheck={handleComplianceCheck}
                        handleExtractTables={handleExtractTables}
                        fetchPdfMetadata={fetchPdfMetadata}
                        question={question}
                        setQuestion={setQuestion}
                        handleAsk={handleAsk}
                        handleKeyPress={handleKeyPress}
                        inputRef={inputRef}
                        sendButtonRef={sendButtonRef}
                        handleClearChat={handleClearChat}
                        handleExportChat={handleExportChat}
                    />

                    {/* PDF Panel */}
                    <PDFPanel
                        filename={filename}
                        pdfUrl={pdfUrl}
                        pdfLoading={pdfLoading}
                        onDocumentLoadSuccess={onDocumentLoadSuccess}
                        onDocumentLoadStart={onDocumentLoadStart}
                        selectedPage={selectedPage}
                        setSelectedPage={setSelectedPage}
                        pdfPanelRef={pdfPanelRef}
                        pdfPanelWidth={pdfPanelWidth}
                        scale={scale}
                        setScale={setScale}
                        rotation={rotation}
                        setRotation={setRotation}
                        numPages={numPages}
                        handleDownload={handleDownload}
                        pdfSearch={pdfSearch}
                        setPdfSearch={setPdfSearch}
                        pdfSearchResults={pdfSearchResults}
                        handlePdfSearch={handlePdfSearch}
                        extractedImages={extractedImages}
                        setExtractedImages={setExtractedImages}
                        pendingEdit={pendingEdit}
                        setPendingEdit={setPendingEdit}
                        editStatus={editStatus}
                        setEditStatus={setEditStatus}
                        setPdfVersion={setPdfVersion}
                        toast={toast}
                        setToast={setToast}
                    />
                </div>
            </div>

            {/* Hidden file input */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".pdf"
                style={{ display: 'none' }}
            />

            {/* Toast notifications */}
            {toast.show && (
                <div className={`toast toast-${toast.type}`}>
                    <div className="toast-content">
                        <span>{toast.message}</span>
                        <button
                            className="toast-close"
                            onClick={() => setToast({ show: false, message: '', type: '' })}
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}

            {/* Footer */}
            <div style={{
                background: 'rgba(0, 0, 0, 0.15)',
                backdropFilter: 'blur(10px)',
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '8px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '10px',
                color: 'rgba(255, 255, 255, 0.8)',
                fontWeight: 500,
                height: '32px',
                flexShrink: 0
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>© 2025 Handlers AI</span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.4)' }}>•</span>
                    <span>PDF Analysis Platform</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>v1.0.0</span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.4)' }}>•</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <div style={{
                            width: 4,
                            height: 4,
                            borderRadius: '50%',
                            background: '#10b981'
                        }}></div>
                        Online
                    </span>
                </div>
            </div>
        </div>
    );
};

export default ChatUI;
