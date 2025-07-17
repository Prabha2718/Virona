import React, { useState, useRef, useEffect } from 'react';
import { pdfjs } from 'react-pdf';
import Sidebar from './Sidebar';
import PDFPanel from './PDFPanel';
import ChatPanel from './ChatPanel';
import '../styles/ChatUI.css';
import * as chatUtils from '../utils/chatUtils';

const ChatUI = ({ filename, chatHistory, setChatHistory, answer, setAnswer, user, pdfSessionId, pdfSummary, uploadResponse }) => {
    // State management
    const [question, setQuestion] = useState('');
    const [summary, setSummary] = useState(pdfSummary || '');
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
    const [scale, setScale] = useState(1.0); // Start with 100% scale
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
    const pdfUrl = filename ? `http://localhost:8000/uploads/${encodeURIComponent(filename)}` : null;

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

    const onDocumentLoadError = (error) => {
        console.error('PDF loading error:', error);
        setPdfLoading(false);

        let errorMessage = 'Failed to load PDF. Please try refreshing the page.';
        if (error.message && error.message.includes('404')) {
            errorMessage = 'PDF file not found on the server. Please re-upload the file.';
        }

        setToast({
            show: true,
            message: errorMessage,
            type: 'error'
        });
    };

    // Effects
    useEffect(() => {
        console.log('ChatUI Props:', { filename, pdfUrl });
        console.log('Window dimensions:', { width: window.innerWidth, height: window.innerHeight });
    }, [filename, pdfUrl]);

    useEffect(() => {
        const handleResize = () => {
            console.log('Window resized:', { width: window.innerWidth, height: window.innerHeight });
            if (pdfPanelRef.current) {
                setPdfPanelWidth(pdfPanelRef.current.offsetWidth);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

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

    // Handler functions using OpenRouter API
    const handleAsk = async () => {
        if (!question.trim() || isLoading || !pdfSessionId) {
            return;
        }

        const currentQuestion = question.trim();

        // Add visual feedback
        if (inputRef.current) {
            inputRef.current.style.backgroundColor = 'rgba(102, 126, 234, 0.1)';
            setTimeout(() => inputRef.current && (inputRef.current.style.backgroundColor = 'transparent'), 500);
        }
        if (sendButtonRef.current) {
            sendButtonRef.current.style.backgroundColor = 'rgba(102, 126, 234, 0.8)';
            setTimeout(() => sendButtonRef.current && (sendButtonRef.current.style.backgroundColor = ''), 300);
        }

        setQuestion('');
        setIsLoading(true);
        setStreamingAnswer('');
        setStreamingIdx(chatHistory.length);

        // Add user message to chat history
        setChatHistory((prev) => [...prev, { question: currentQuestion, answer: '' }]);

        try {
            const response = await fetch('http://localhost:8000/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    session_id: pdfSessionId,
                    message: currentQuestion,
                    chat_history: chatHistory.map(h => [
                        { role: 'user', content: h.question },
                        { role: 'assistant', content: h.answer }
                    ]).flat().filter(h => h.content).slice(-6)
                }),
            });

            if (response.ok) {
                const data = await response.json();
                const aiAnswer = data.response || 'No response received';

                // Update the last message with the AI response
                setChatHistory((prev) => {
                    const newHistory = [...prev];
                    newHistory[newHistory.length - 1].answer = aiAnswer;
                    return newHistory;
                });

                setAnswer(aiAnswer);
                setStreamingAnswer(aiAnswer);
            } else {
                const errorMessage = 'Failed to get response from AI. Please try again.';
                setChatHistory((prev) => {
                    const newHistory = [...prev];
                    newHistory[newHistory.length - 1].answer = errorMessage;
                    return newHistory;
                });
                setAnswer(errorMessage);
                setToast({
                    show: true,
                    message: 'Error communicating with AI service',
                    type: 'error'
                });
            }
        } catch (error) {
            console.error('Chat error:', error);
            const errorMessage = 'Network error. Please check your connection and try again.';
            setChatHistory((prev) => {
                const newHistory = [...prev];
                newHistory[newHistory.length - 1].answer = errorMessage;
                return newHistory;
            });
            setAnswer(errorMessage);
            setToast({
                show: true,
                message: 'Network error occurred',
                type: 'error'
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleAsk();
        }
    };

    const handleDownload = (asDocx = false) => {
        console.log('Download clicked:', { filename, asDocx });
        if (!filename) {
            console.error('No filename available for download');
            setToast({
                show: true,
                message: 'No file available for download',
                type: 'error'
            });
            return;
        }
        chatUtils.handleDownload(filename, asDocx);
    };

    const handleSummary = () => {
        if (pdfSummary) {
            setSummary(pdfSummary);
            setToast({
                show: true,
                message: 'Summary loaded from upload',
                type: 'success'
            });
        } else {
            setToast({
                show: true,
                message: 'No summary available',
                type: 'error'
            });
        }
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

    // PDF Search functionality
    const handlePdfSearch = async () => {
        if (!pdfSearch.trim() || !filename) {
            setToast({ show: true, message: 'Please enter a search term and ensure a PDF is loaded', type: 'error' });
            return;
        }

        try {
            const response = await fetch(`http://localhost:8000/api/search-pdf`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    filename: filename,
                    query: pdfSearch.trim()
                })
            });

            if (response.ok) {
                const data = await response.json();
                setPdfSearchResults(data.results || []);
                setToast({ show: true, message: `Found ${data.results?.length || 0} results`, type: 'success' });
            } else {
                setToast({ show: true, message: 'Search failed', type: 'error' });
            }
        } catch (error) {
            console.error('Search error:', error);
            setToast({ show: true, message: 'Search failed', type: 'error' });
        }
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
            height: '100vh',
            width: '100%',
            background: '#f8f9fa',
            fontFamily: 'Segoe UI, Roboto, Arial, sans-serif',
            overflow: 'hidden'
        }}>
            {/* Sidebar - Left Column (20% width when expanded, 60px when collapsed) */}
            <div style={{
                flex: sidebarCollapsed ? '0 0 60px' : '0 0 20%',
                display: 'flex',
                flexDirection: 'column',
                height: '100vh',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRight: '1px solid #e9ecef',
                transition: 'flex 0.3s ease',
                minWidth: sidebarCollapsed ? '60px' : '280px',
                maxWidth: sidebarCollapsed ? '60px' : '400px',
                position: 'relative',
                zIndex: 10
            }}>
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
            </div>

            {/* PDF Preview - Middle Column (responsive width) */}
            <div style={{
                flex: sidebarCollapsed ? '1 1 55%' : '1 1 50%',
                display: 'flex',
                flexDirection: 'column',
                height: '100vh',
                background: '#fff',
                borderRight: '1px solid #e9ecef',
                transition: 'flex 0.3s ease',
                minWidth: '400px'
            }}>
                <PDFPanel
                    filename={filename}
                    pdfUrl={pdfUrl}
                    pdfLoading={pdfLoading}
                    onDocumentLoadSuccess={onDocumentLoadSuccess}
                    onDocumentLoadStart={onDocumentLoadStart}
                    onDocumentLoadError={onDocumentLoadError}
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

            {/* Chat Panel - Right Column (responsive width) */}
            <div style={{
                flex: sidebarCollapsed ? '1 1 35%' : '1 1 30%',
                display: 'flex',
                flexDirection: 'column',
                height: '100vh',
                background: '#fff',
                minWidth: '320px',
                transition: 'flex 0.3s ease'
            }}>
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
                <div className={`toast toast-${toast.type}`} style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    background: toast.type === 'success' ? '#10b981' : '#ef4444',
                    color: 'white',
                    padding: '12px 20px',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    zIndex: 1000,
                    fontSize: '14px',
                    fontWeight: 500
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{toast.message}</span>
                        <button
                            onClick={() => setToast({ show: false, message: '', type: '' })}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'white',
                                cursor: 'pointer',
                                fontSize: '16px',
                                fontWeight: 'bold'
                            }}
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatUI;
