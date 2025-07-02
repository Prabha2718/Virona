import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Document, Page, pdfjs } from 'react-pdf';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const ChatUI = ({ filename, chatHistory, setChatHistory, answer, setAnswer }) => {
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
    const [selectedPage, setSelectedPage] = useState(null);
    const [extractedTables, setExtractedTables] = useState([]);
    const [extractedImages, setExtractedImages] = useState([]);
    const [showPdfViewer, setShowPdfViewer] = useState(true);
    const [showMetadata, setShowMetadata] = useState(false);
    const [complianceReport, setComplianceReport] = useState('');
    const [numPages, setNumPages] = useState(null);
    const [pendingEdit, setPendingEdit] = useState(null); // { instruction, page, oldText, newText }
    const [editStatus, setEditStatus] = useState(''); // '', 'pending', 'success', 'error'
    const [pdfVersion, setPdfVersion] = useState(0); // increment to force reload
    const [pdfLoading, setPdfLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });
    const hasLoadedPdf = useRef(false);
    const inputRef = useRef(null);
    const sendButtonRef = useRef(null);

    // Use pdfVersion to bust cache
    const pdfUrl = filename ? `http://localhost:8000/pdf/file?filename=${encodeURIComponent(filename)}&v=${pdfVersion}` : null;

    const onDocumentLoadSuccess = ({ numPages }) => {
        setNumPages(numPages);
        setPdfLoading(false);
        if (!hasLoadedPdf.current) {
            setSelectedPage(1);
            hasLoadedPdf.current = true;
        }
    };

    const onDocumentLoadStart = () => {
        setPdfLoading(true);
    };

    useEffect(() => {
        // Reset hasLoadedPdf if filename changes
        hasLoadedPdf.current = false;
    }, [filename]);

    const handleAsk = async () => {
        if (!question.trim() || isLoading) return;

        const currentQuestion = question.trim();

        // Add visual feedback
        if (inputRef.current) {
            inputRef.current.classList.add('clearing');
            setTimeout(() => inputRef.current?.classList.remove('clearing'), 200);
        }
        if (sendButtonRef.current) {
            sendButtonRef.current.classList.add('sending');
            setTimeout(() => sendButtonRef.current?.classList.remove('sending'), 300);
        }

        setQuestion(''); // Clear input immediately for better UX
        setIsLoading(true);
        setStreamingAnswer('');
        setStreamingIdx(chatHistory.length); // Index for the new message
        setChatHistory((prev) => [...prev, { question: currentQuestion, answer: '' }]);

        try {
            // Use fetch for streaming
            const response = await fetch('http://localhost:8000/pdf/chat/stream', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ filename, question: currentQuestion }),
            });
            if (!response.body) throw new Error('No response body');
            const reader = response.body.getReader();
            let result = '';
            let done = false;
            while (!done) {
                const { value, done: doneReading } = await reader.read();
                done = doneReading;
                if (value) {
                    const chunk = new TextDecoder().decode(value);
                    result += chunk;
                    setStreamingAnswer(result);
                    setChatHistory((prev) => {
                        const updated = [...prev];
                        updated[updated.length - 1] = { ...updated[updated.length - 1], answer: result };
                        return updated;
                    });
                }
            }
            setAnswer(result);
        } catch (err) {
            setAnswer('Error getting answer.');
            setChatHistory((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = { ...updated[updated.length - 1], answer: 'Error getting answer.' };
                return updated;
            });
        } finally {
            setIsLoading(false);
            setStreamingIdx(null);
            setStreamingAnswer('');
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleAsk();
        }
    };

    const handleDownload = async (asDocx) => {
        const url = `http://localhost:8000/pdf/download?filename=${encodeURIComponent(filename)}&as_docx=${asDocx}`;
        window.open(url, '_blank');
    };

    const handleSummary = async () => {
        try {
            const res = await axios.post('http://localhost:8000/pdf/chat', { filename, question: 'Summarize this document.' });
            setSummary(res.data.answer);
        } catch {
            setSummary('Error getting summary.');
        }
    };

    const handleRedFlags = async () => {
        try {
            const res = await axios.post('http://localhost:8000/pdf/chat', { filename, question: 'List any red flags or risks in this document.' });
            setRedFlags(res.data.answer);
        } catch {
            setRedFlags('Error getting red flags.');
        }
    };

    const handleNotes = async () => {
        try {
            const res = await axios.post('http://localhost:8000/pdf/chat', { filename, question: 'Extract important notes and key points from this document.' });
            setNotes(res.data.answer);
        } catch {
            setNotes('Error getting notes.');
        }
    };

    // Placeholder: Fetch PDF metadata
    const fetchPdfMetadata = async () => {
        // TODO: Implement backend endpoint
        setPdfMetadata({ title: 'Sample PDF', author: 'Unknown', pages: 10, created: '2025-07-02' });
        setShowMetadata(true);
    };

    // Placeholder: Search PDF
    const handlePdfSearch = async () => {
        // TODO: Implement backend endpoint
        setPdfSearchResults([
            { page: 2, context: '...found text on page 2...' },
            { page: 5, context: '...found text on page 5...' },
        ]);
    };

    // Placeholder: Extract tables
    const handleExtractTables = async () => {
        // TODO: Implement backend endpoint
        setExtractedTables([
            { page: 3, data: 'Table 1 data...' },
        ]);
    };

    // Placeholder: Extract images
    const handleExtractImages = async () => {
        // TODO: Implement backend endpoint
        setExtractedImages([
            { page: 4, url: '/api/pdf/image/1' },
        ]);
    };

    // Placeholder: Download chat as PDF
    const handleDownloadChatPdf = async () => {
        // TODO: Implement backend endpoint
        alert('Download chat as PDF (to be implemented)');
    };

    // Placeholder: Summarize selected page/section
    const handleSummarizeSelection = async () => {
        if (!selectedPage) return;
        // TODO: Implement backend endpoint
        alert(`Summarize page ${selectedPage} (to be implemented)`);
    };

    // Placeholder: Legal/compliance check
    const handleComplianceCheck = async () => {
        // TODO: Implement backend endpoint
        setComplianceReport('No legal/compliance issues found. (to be implemented)');
    };

    // Utility: Parse AI response for edit instructions (simple regex for MVP)
    function parseEditInstruction(answer) {
        // Example: "Change 'John Doe' to 'Jane Smith' on page 2"
        const regex = /change ['"](.+?)['"] to ['"](.+?)['"](?: on page (\d+))?/i;
        const match = answer.match(regex);
        if (match) {
            return {
                oldText: match[1],
                newText: match[2],
                page: match[3] ? parseInt(match[3], 10) : null,
                instruction: match[0],
            };
        }
        return null;
    }

    // Watch for new AI answers and check for edit instructions
    useEffect(() => {
        if (answer) {
            const edit = parseEditInstruction(answer);
            if (edit) setPendingEdit(edit);
        }
    }, [answer]);

    // Call backend to perform PDF edit
    const handleConfirmEdit = async () => {
        if (!pendingEdit) return;
        setEditStatus('pending');
        try {
            const res = await axios.post('http://localhost:8000/pdf/edit', {
                filename,
                old_text: pendingEdit.oldText,
                new_text: pendingEdit.newText,
                page: pendingEdit.page,
            });
            if (res.data.success) {
                setEditStatus('success');
                hasLoadedPdf.current = false;
                setSelectedPage(pendingEdit.page || 1);
                setPdfVersion(v => v + 1);
                setToast({ show: true, message: 'Edit applied successfully!', type: 'success' });
            } else {
                setEditStatus('error');
                setToast({ show: true, message: 'Edit failed: ' + (res.data.error || 'Unknown error'), type: 'error' });
            }
        } catch (e) {
            setEditStatus('error');
            setToast({ show: true, message: 'Edit failed: ' + e.message, type: 'error' });
        } finally {
            setPendingEdit(null);
            setTimeout(() => setEditStatus(''), 2000);
            setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
        }
    };

    const handleCancelEdit = () => {
        setPendingEdit(null);
    };

    return (
        <div className="chat-ui">
            {/* Toast notification */}
            {toast.show && (
                <div className={`toast ${toast.type}`}>{toast.message}</div>
            )}
            <h3>Chat with PDF: {filename}</h3>
            <div style={{ display: 'flex', gap: '2rem' }}>
                {/* PDF Preview Panel */}
                {showPdfViewer && (
                    <div style={{ minWidth: 320, maxWidth: 400, flex: '0 0 350px', background: '#f8fafc', borderRadius: 12, padding: 12, boxShadow: '0 2px 8px #e0e7ef', position: 'relative' }}>
                        {/* PDF loading overlay */}
                        {pdfLoading && (
                            <div className="pdf-loading-overlay">
                                <div className="loading-spinner"></div>
                            </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 600 }}>PDF Preview</span>
                            <button onClick={() => setShowPdfViewer(false)} style={{ fontSize: 12 }}>Hide</button>
                        </div>
                        {/* PDF.js viewer integration */}
                        <div style={{ height: 420, background: '#fff', borderRadius: 8, margin: '12px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', flexDirection: 'column' }}>
                            {pdfUrl ? (
                                <Document
                                    file={pdfUrl}
                                    onLoadSuccess={onDocumentLoadSuccess}
                                    onLoadStart={onDocumentLoadStart}
                                    loading={<span>Loading PDF...</span>}
                                    error={<span>Failed to load PDF.</span>}
                                >
                                    <Page
                                        pageNumber={selectedPage || 1}
                                        width={340}
                                        loading={<span>Loading page...</span>}
                                        renderTextLayer={false}
                                        renderAnnotationLayer={false}
                                    />
                                </Document>
                            ) : (
                                <span>No PDF selected.</span>
                            )}
                            {/* Page navigation */}
                            {numPages && (
                                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <button onClick={() => setSelectedPage(p => Math.max(1, (p || 1) - 1))} disabled={!selectedPage || selectedPage <= 1}>Prev</button>
                                    <span>Page {selectedPage || 1} / {numPages}</span>
                                    <button onClick={() => setSelectedPage(p => Math.min(numPages, (p || 1) + 1))} disabled={!selectedPage || selectedPage >= numPages}>Next</button>
                                </div>
                            )}
                        </div>
                        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                            <button onClick={fetchPdfMetadata}>Info</button>
                            <button onClick={handleExtractTables}>Extract Tables</button>
                            <button onClick={handleExtractImages}>Extract Images</button>
                        </div>
                        <div style={{ marginBottom: 8 }}>
                            <input type="number" min={1} max={pdfMetadata?.pages || 10} value={selectedPage || ''} onChange={e => setSelectedPage(Number(e.target.value))} placeholder="Go to page..." style={{ width: 100 }} />
                            <button onClick={handleSummarizeSelection} disabled={!selectedPage}>Summarize Page</button>
                        </div>
                        <div style={{ marginBottom: 8 }}>
                            <button onClick={handleComplianceCheck}>Legal/Compliance Check</button>
                        </div>
                        <div style={{ marginBottom: 8 }}>
                            <button onClick={handleDownloadChatPdf}>Download Chat as PDF</button>
                        </div>
                        <div style={{ marginBottom: 8 }}>
                            <input type="text" value={pdfSearch} onChange={e => setPdfSearch(e.target.value)} placeholder="Search PDF..." style={{ width: '80%' }} />
                            <button onClick={handlePdfSearch}>Search</button>
                        </div>
                        {/* Show search results */}
                        {pdfSearchResults.length > 0 && (
                            <div style={{ maxHeight: 80, overflowY: 'auto', fontSize: 13 }}>
                                {pdfSearchResults.map((res, i) => (
                                    <div key={i} style={{ marginBottom: 4 }}>
                                        <a href="#" onClick={() => setSelectedPage(res.page)}>Page {res.page}</a>: {res.context}
                                    </div>
                                ))}
                            </div>
                        )}
                        {/* Show extracted tables */}
                        {extractedTables.length > 0 && (
                            <div style={{ fontSize: 13, marginTop: 8 }}>
                                <strong>Tables:</strong>
                                {extractedTables.map((tbl, i) => (
                                    <div key={i}>Page {tbl.page}: {tbl.data}</div>
                                ))}
                            </div>
                        )}
                        {/* Show extracted images */}
                        {extractedImages.length > 0 && (
                            <div style={{ fontSize: 13, marginTop: 8 }}>
                                <strong>Images:</strong>
                                {extractedImages.map((img, i) => (
                                    <div key={i}>Page {img.page}: <img src={img.url} alt={`Page ${img.page} image`} style={{ maxWidth: 80, maxHeight: 80 }} /></div>
                                ))}
                            </div>
                        )}
                        {/* Show compliance report */}
                        {complianceReport && (
                            <div style={{ fontSize: 13, marginTop: 8, color: '#2563eb' }}>
                                <strong>Compliance:</strong> {complianceReport}
                            </div>
                        )}
                        {/* Show metadata */}
                        {showMetadata && pdfMetadata && (
                            <div style={{ fontSize: 13, marginTop: 8, color: '#374151', background: '#e0e7ef', borderRadius: 6, padding: 8 }}>
                                <strong>Metadata:</strong><br />
                                Title: {pdfMetadata.title}<br />
                                Author: {pdfMetadata.author}<br />
                                Pages: {pdfMetadata.pages}<br />
                                Created: {pdfMetadata.created}
                            </div>
                        )}
                    </div>
                )}
                <div style={{ flex: 1 }}>
                    <div className="chat-history">
                        {chatHistory.map((msg, idx) => (
                            <React.Fragment key={idx}>
                                <div className="chat-message user">
                                    <div className="message-avatar user-avatar">U</div>
                                    <div className="message-content">{msg.question}</div>
                                </div>
                                <div className="chat-message assistant">
                                    <div className="message-avatar ai-avatar brand-avatar"></div>
                                    <div className="message-content">
                                        {streamingIdx === idx ? streamingAnswer || <span className="typing-indicator"><span className="typing-dots"><span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span></span></span> : msg.answer}
                                    </div>
                                </div>
                            </React.Fragment>
                        ))}
                    </div>
                    <div className="chat-input-container">
                        <input
                            ref={inputRef}
                            type="text"
                            value={question}
                            onChange={e => setQuestion(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder={isLoading ? "Processing..." : "Ask a question about your document..."}
                            disabled={isLoading}
                        />
                        <button
                            ref={sendButtonRef}
                            className="send-button"
                            onClick={handleAsk}
                            disabled={isLoading || !question.trim()}
                        >
                            {isLoading ? (
                                <div className="loading-spinner"></div>
                            ) : (
                                <svg className="send-icon" viewBox="0 0 24 24">
                                    <path d="M2,21L23,12L2,3V10L17,12L2,14V21Z" />
                                </svg>
                            )}
                        </button>
                    </div>
                    <div className="answer">
                        <strong>Answer:</strong> {answer}
                    </div>
                    <div className="dashboard-actions">
                        <button onClick={handleSummary}>Summarize</button>
                        <button onClick={handleRedFlags}>Show Red Flags</button>
                        <button onClick={handleNotes}>Show Notes</button>
                    </div>
                    {summary && (
                        <div className="summary"><strong>Summary:</strong> {summary}</div>
                    )}
                    {redFlags && (
                        <div className="red-flags"><strong>Red Flags:</strong> {redFlags}</div>
                    )}
                    {notes && (
                        <div className="notes"><strong>Notes:</strong> {notes}</div>
                    )}
                    <div className="download-buttons">
                        <button onClick={() => handleDownload(false)}>Download as .txt</button>
                        <button onClick={() => handleDownload(true)}>Download as .docx</button>
                    </div>
                </div>
            </div>
            {/* Edit confirmation modal/dialog */}
            {pendingEdit && (
                <div className="edit-modal-blocker">
                    <div className="edit-modal-content">
                        <h4>AI-Suggested PDF Edit</h4>
                        <p>Instruction: <strong>{pendingEdit.instruction}</strong></p>
                        <p>Do you want to apply this change to the PDF?</p>
                        <button onClick={handleConfirmEdit} disabled={editStatus === 'pending'}>Apply Edit</button>
                        <button onClick={handleCancelEdit} disabled={editStatus === 'pending'}>Cancel</button>
                        {editStatus === 'pending' && <span>Editing PDF...</span>}
                        {editStatus === 'success' && <span style={{ color: 'green' }}>Edit applied!</span>}
                        {editStatus === 'error' && <span style={{ color: 'red' }}>Edit failed.</span>}
                    </div>
                </div>
            )}
        </div>
    );
}

export default ChatUI;
