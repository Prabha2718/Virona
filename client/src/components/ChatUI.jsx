import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Document, Page, pdfjs } from 'react-pdf';
import InitialAnalysis from './InitialAnalysis';

const ChatUI = ({ filename, chatHistory, setChatHistory, answer, setAnswer, user, credits, setCredits }) => {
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

    const [scale, setScale] = useState(1.0);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const fileInputRef = useRef(null);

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

    // Credit check before chat ask
    const handleAsk = async () => {
        if (!question.trim() || isLoading) return;
        // Check credits before allowing chat
        try {
            const res = await axios.post('http://localhost:8000/user/use_credit', `username=${encodeURIComponent(user)}&feature=extract`, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });
            setCredits(res.data.credits);
        } catch (err) {
            setToast({ show: true, message: err.response?.data?.detail || 'Not enough credits', type: 'error' });
            return;
        }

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
            const res = await axios.post('http://localhost:8000/pdf/chat', {
                filename,
                question: 'Provide a comprehensive summary of this document including: main purpose, key topics covered, important details, conclusions, and overall significance. Structure your response clearly with bullet points for easy reading.'
            });
            setSummary(res.data.answer);
        } catch {
            setSummary('Error getting summary.');
        }
    };

    const handleRedFlags = async () => {
        try {
            const res = await axios.post('http://localhost:8000/pdf/chat', {
                filename,
                question: 'Analyze this document for potential red flags, risks, concerns, inconsistencies, missing information, legal issues, financial concerns, or any other warning signs. Be thorough and specific in identifying potential problems.'
            });
            setRedFlags(res.data.answer);
        } catch {
            setRedFlags('Error getting red flags.');
        }
    };

    const handleNotes = async () => {
        try {
            const res = await axios.post('http://localhost:8000/pdf/chat', {
                filename,
                question: 'Extract and organize the most important notes, key points, action items, deadlines, important dates, numbers, contact information, and critical details from this document. Present them in a well-structured, easy-to-reference format.'
            });
            setNotes(res.data.answer);
        } catch {
            setNotes('Error getting notes.');
        }
    };

    // AI-powered PDF metadata extraction
    const fetchPdfMetadata = async () => {
        try {
            const res = await axios.post('http://localhost:8000/pdf/chat', {
                filename,
                question: 'Extract the metadata of this PDF document including title, author, creation date, number of pages, file size, and any other relevant document properties. Format as structured information.'
            });
            // Parse the AI response to extract metadata (simplified approach)
            const metadataText = res.data.answer;
            setPdfMetadata({
                title: filename,
                author: 'Extracted via AI',
                pages: numPages || 'Unknown',
                created: new Date().toLocaleDateString(),
                aiAnalysis: metadataText
            });
            setShowMetadata(true);
        } catch {
            setPdfMetadata({
                title: filename,
                author: 'Unknown',
                pages: numPages || 'Unknown',
                created: 'Unknown',
                aiAnalysis: 'Error extracting metadata'
            });
            setShowMetadata(true);
        }
    };

    // AI-powered PDF search
    const handlePdfSearch = async () => {
        if (!pdfSearch.trim()) return;
        try {
            const res = await axios.post('http://localhost:8000/pdf/chat', {
                filename,
                question: `Search for "${pdfSearch}" in this document. Provide the page numbers and context where this term appears.`
            });
            // Parse AI response for search results
            setPdfSearchResults([{
                page: 'AI Analysis',
                context: res.data.answer
            }]);
        } catch {
            setPdfSearchResults([{
                page: 'Error',
                context: 'Failed to search document'
            }]);
        }
    };

    // AI-powered table extraction
    const handleExtractTables = async () => {
        try {
            const res = await axios.post('http://localhost:8000/pdf/chat', {
                filename,
                question: 'Identify and extract all tables in this document. For each table, provide the page number and describe the table structure and content in detail.'
            });
            setExtractedTables([{
                page: 'AI Analysis',
                data: res.data.answer
            }]);
        } catch {
            setExtractedTables([{
                page: 'Error',
                data: 'Failed to extract tables'
            }]);
        }
    };

    // AI-powered image extraction analysis
    const handleExtractImages = async () => {
        try {
            const res = await axios.post('http://localhost:8000/pdf/chat', {
                filename,
                question: 'Identify all images, diagrams, charts, and visual elements in this document. Describe their content, location (page numbers), and significance.'
            });
            setExtractedImages([{
                page: 'AI Analysis',
                description: res.data.answer
            }]);
        } catch {
            setExtractedImages([{
                page: 'Error',
                description: 'Failed to analyze images'
            }]);
        }
    };

    // AI-powered chat export
    const handleDownloadChatPdf = async () => {
        try {
            const chatContent = chatHistory.map(msg =>
                `Q: ${msg.question}\nA: ${msg.answer}\n\n`
            ).join('');

            const res = await axios.post('http://localhost:8000/pdf/chat', {
                filename,
                question: `Create a summary report of our conversation about this document. Include key questions asked and answers provided. Format it professionally for export.\n\nConversation:\n${chatContent}`
            });

            // For now, open in new window - could be enhanced to generate actual PDF
            const reportWindow = window.open('', '_blank');
            reportWindow.document.write(`
                <html>
                    <head><title>Chat Report - ${filename}</title></head>
                    <body style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6;">
                        <h1>Handlers AI Chat Report</h1>
                        <h2>Document: ${filename}</h2>
                        <hr>
                        ${res.data.answer.replace(/\n/g, '<br>')}
                    </body>
                </html>
            `);
        } catch {
            alert('Failed to generate chat report');
        }
    };

    // AI-powered page summarization
    const handleSummarizeSelection = async () => {
        if (!selectedPage) return;
        try {
            const res = await axios.post('http://localhost:8000/pdf/chat', {
                filename,
                question: `Provide a detailed summary of page ${selectedPage} of this document. Include key points, important information, and any notable details.`
            });
            alert(`Page ${selectedPage} Summary:\n\n${res.data.answer}`);
        } catch {
            alert(`Failed to summarize page ${selectedPage}`);
        }
    };

    // AI-powered legal/compliance analysis
    const handleComplianceCheck = async () => {
        try {
            const res = await axios.post('http://localhost:8000/pdf/chat', {
                filename,
                question: 'Analyze this document for legal compliance, regulatory requirements, potential risks, liability issues, and any legal red flags. Provide a comprehensive compliance assessment.'
            });
            setComplianceReport(res.data.answer);
        } catch {
            setComplianceReport('Error performing compliance analysis.');
        }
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

    // Credit check before PDF view (when PDF loads)
    useEffect(() => {
        if (filename && user) {
            axios.post('http://localhost:8000/user/use_credit', `username=${encodeURIComponent(user)}&feature=view`, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            })
                .then(res => setCredits(res.data.credits))
                .catch(err => setToast({ show: true, message: err.response?.data?.detail || 'Not enough credits to view PDF', type: 'error' }));
        }
    }, [filename, user]);

    // Handler for New File button
    const handleNewFile = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    // Handler for file selection from New File button
    const handleFileSelect = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        if (file.type !== 'application/pdf') {
            setToast({ show: true, message: 'Please select a PDF file', type: 'error' });
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setToast({ show: true, message: 'Uploading...', type: 'info' });

        try {
            const res = await axios.post('http://localhost:8000/pdf/upload', formData, {
                timeout: 60000
            });

            setToast({ show: true, message: 'Upload successful!', type: 'success' });

            // Reload the page to show the new file
            if (res.data && res.data.filename) {
                window.location.reload();
            }

            // Clear the file input
            e.target.value = '';

        } catch (err) {
            console.error('Upload error:', err);
            const errorMessage = err.response?.data?.detail ||
                err.response?.data?.message ||
                err.message ||
                'Upload failed';
            setToast({ show: true, message: errorMessage, type: 'error' });
        }
    };





    return (
        <div className="chat-ui" style={{ display: 'flex', height: '100vh', background: '#f8f9fa', flexDirection: 'row', width: '100%' }}>
            {/* Sidebar - File List */}
            <div style={{
                width: sidebarCollapsed ? 60 : 280,
                background: '#fff',
                borderRight: '1px solid #e5e7eb',
                display: 'flex',
                flexDirection: 'column',
                padding: 0,
                transition: 'width 0.3s ease',
                position: 'relative',
                flexShrink: 0
            }}>


                {/* Sidebar Header with Toggle */}
                <div style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid #e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    {!sidebarCollapsed && (
                        <div style={{ display: 'flex', alignItems: 'center', background: '#f3f4f6', borderRadius: 6, padding: '8px 12px', gap: 8, flex: 1 }}>
                            <svg style={{ width: 16, height: 16, color: '#9ca3af' }} viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
                            </svg>
                            <input placeholder="Search" style={{ border: 'none', background: 'transparent', outline: 'none', flex: 1, fontSize: 14, color: '#374151' }} />
                        </div>
                    )}
                    <button
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '4px',
                            marginLeft: sidebarCollapsed ? '0' : '8px'
                        }}
                    >
                        <svg style={{ width: 20, height: 20, color: '#6b7280' }} viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d={sidebarCollapsed ?
                                "M7.21 14.77a.75.75 0 01.02-1.06L10.168 10 7.23 6.29a.75.75 0 111.04-1.08l3.5 3.25a.75.75 0 010 1.08l-3.5 3.25a.75.75 0 01-1.06-.02z" :
                                "M12.79 5.23a.75.75 0 01-.02 1.06L9.832 10l2.938 2.71a.75.75 0 11-1.04 1.08l-3.5-3.25a.75.75 0 010-1.08l3.5-3.25a.75.75 0 011.06.02z"
                            } clipRule="evenodd" />
                        </svg>
                    </button>
                </div>

                {/* File List */}
                {!sidebarCollapsed && (
                    <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
                        {filename && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', cursor: 'pointer', background: '#eff6ff', borderRadius: 8, border: '1px solid #dbeafe', marginBottom: 8 }}>
                                <div style={{ width: 32, height: 40, background: '#ef4444', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 600, color: '#fff' }}>PDF</div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 600, color: '#111827', fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{filename}</div>
                                    <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>557.50 KB</div>
                                    <div style={{ fontSize: 11, color: '#6b7280' }}>2025/07/04</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* New File/Folder Buttons */}
                {!sidebarCollapsed && (
                    <div style={{ padding: '12px 16px', borderTop: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <button
                            onClick={handleNewFile}
                            style={{ width: '100%', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 12px', fontWeight: 500, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                        >
                            📄 New File
                        </button>
                        <button style={{ width: '100%', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: 6, padding: '8px 12px', fontWeight: 500, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                            📁 New Folder
                        </button>
                        {/* Hidden file input for New File button */}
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

            {/* Main Content Split */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'row', height: '100vh' }}>
                {/* PDF Panel */}
                <div style={{ flex: 2, background: '#fff', margin: '12px 6px 12px 12px', borderRadius: 12, boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    {/* PDF Header */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid #e5e7eb', background: '#fff' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: '#111827' }}>
                            <svg style={{ width: 16, height: 16, color: '#ef4444' }} viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                            </svg>
                            {filename || 'No PDF loaded'}
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button
                                onClick={() => handleDownload(false)}
                                style={{ padding: '6px 8px', background: '#f3f4f6', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}
                                title="Download PDF"
                            >📥</button>
                            <button
                                onClick={() => {
                                    if (pdfUrl) {
                                        const printWindow = window.open(pdfUrl, '_blank');
                                        printWindow && printWindow.focus();
                                        // Print dialog will show after load, but can't guarantee auto-print due to browser security.
                                    }
                                }}
                                style={{ padding: '6px 8px', background: '#f3f4f6', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}
                                title="Print PDF"
                            >🖨️</button>
                            <button
                                onClick={() => handleDownload(true)}
                                style={{ padding: '6px 8px', background: '#f3f4f6', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}
                                title="Download as DOCX"
                            >📤</button>
                        </div>
                    </div>

                    {/* PDF Viewer */}
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9fafb', position: 'relative' }}>
                        {pdfLoading && (
                            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20 }}>
                                <div className="loading-spinner"></div>
                            </div>
                        )}
                        {pdfUrl ? (
                            <Document
                                file={pdfUrl}
                                onLoadSuccess={onDocumentLoadSuccess}
                                onLoadStart={onDocumentLoadStart}
                                loading={<span>Loading PDF...</span>}
                                error={<span>Failed to load PDF.</span>}
                            >
                                {Array.from(new Array(numPages), (el, index) => (
                                    <Page
                                        key={`page_${index + 1}`}
                                        pageNumber={index + 1}
                                        width={Math.min(800, window.innerWidth * 0.5)}
                                        scale={scale}
                                        loading={<span>Loading page...</span>}
                                        renderTextLayer={false}
                                        renderAnnotationLayer={false}
                                    />
                                ))}
                            </Document>
                        ) : (
                            <div style={{ color: '#ef4444', fontSize: 16, fontWeight: 600, textAlign: 'center' }}>
                                Failed to load PDF.
                            </div>
                        )}
                    </div>

                    {/* PDF Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 16px', borderTop: '1px solid #e5e7eb', background: '#f9fafb' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <button onClick={() => setScale(s => Math.max(0.5, s - 0.1))} disabled={scale <= 0.5} style={{ padding: '4px 8px', background: '#f3f4f6', border: 'none', borderRadius: 4, cursor: scale <= 0.5 ? 'not-allowed' : 'pointer', fontSize: 14 }}>-</button>
                            <span style={{ fontSize: 12, color: '#6b7280' }}>Zoom: {(scale * 100).toFixed(0)}%</span>
                            <button onClick={() => setScale(s => Math.min(2, s + 0.1))} disabled={scale >= 2} style={{ padding: '4px 8px', background: '#f3f4f6', border: 'none', borderRadius: 4, cursor: scale >= 2 ? 'not-allowed' : 'pointer', fontSize: 14 }}>+</button>
                        </div>
                        {numPages && (
                            <div style={{ fontSize: 12, color: '#6b7280' }}>
                                Page 1 of {numPages}
                            </div>
                        )}
                    </div>
                </div>

                {/* Chat Panel */}
                <div style={{ flex: 1, background: '#fff', margin: '12px 12px 12px 6px', borderRadius: 12, boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
                    {/* Chat Header - Handlers Branded */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '16px',
                        borderBottom: '1px solid #e5e7eb',
                        background: 'linear-gradient(135deg, #1a237e, #3f51b5)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{
                                width: 32,
                                height: 32,
                                borderRadius: 8,
                                background: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 16,
                                fontWeight: 700,
                                color: '#1a237e',
                                boxShadow: '0 2px 8px rgba(255, 255, 255, 0.3)'
                            }}>
                                H
                            </div>
                            <h3 style={{ color: '#fff', fontWeight: 700, fontSize: 18, margin: 0 }}>Handlers AI</h3>
                        </div>
                    </div>

                    {/* Dynamic Summary Section */}
                    {/* Chat History */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '16px', background: '#fff' }}>
                        {chatHistory.length === 0 && filename && (
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                                <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 14, fontWeight: 700, flexShrink: 0, boxShadow: '0 2px 8px rgba(26, 35, 126, 0.3)' }}>
                                    H
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 14, color: '#111827', marginBottom: 8, fontWeight: 600 }}>
                                        I've analyzed your document and extracted key information. Here's what I found:
                                    </div>

                                    <InitialAnalysis filename={filename} />

                                    <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
                                        <button
                                            onClick={handleSummary}
                                            style={{ padding: '6px 12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 16, fontSize: 12, color: '#475569', cursor: 'pointer', transition: 'all 0.2s' }}
                                            onMouseOver={(e) => e.target.style.background = '#e2e8f0'}
                                            onMouseOut={(e) => e.target.style.background = '#f1f5f9'}
                                        >
                                            📋 Detailed Summary
                                        </button>
                                        <button
                                            onClick={handleRedFlags}
                                            style={{ padding: '6px 12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 16, fontSize: 12, color: '#475569', cursor: 'pointer', transition: 'all 0.2s' }}
                                            onMouseOver={(e) => e.target.style.background = '#fee2e2'}
                                            onMouseOut={(e) => e.target.style.background = '#f1f5f9'}
                                        >
                                            🚩 Risk Analysis
                                        </button>
                                        <button
                                            onClick={handleNotes}
                                            style={{ padding: '6px 12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 16, fontSize: 12, color: '#475569', cursor: 'pointer', transition: 'all 0.2s' }}
                                            onMouseOver={(e) => e.target.style.background = '#e2e8f0'}
                                            onMouseOut={(e) => e.target.style.background = '#f1f5f9'}
                                        >
                                            📝 Key Notes
                                        </button>
                                        <button
                                            onClick={handleComplianceCheck}
                                            style={{ padding: '6px 12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 16, fontSize: 12, color: '#475569', cursor: 'pointer', transition: 'all 0.2s' }}
                                            onMouseOver={(e) => e.target.style.background = '#ddd6fe'}
                                            onMouseOut={(e) => e.target.style.background = '#f1f5f9'}
                                        >
                                            ⚖️ Legal Check
                                        </button>
                                        <button
                                            onClick={handleExtractTables}
                                            style={{ padding: '6px 12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 16, fontSize: 12, color: '#475569', cursor: 'pointer', transition: 'all 0.2s' }}
                                            onMouseOver={(e) => e.target.style.background = '#e2e8f0'}
                                            onMouseOut={(e) => e.target.style.background = '#f1f5f9'}
                                        >
                                            📊 Find Tables
                                        </button>
                                        <button
                                            onClick={fetchPdfMetadata}
                                            style={{ padding: '6px 12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 16, fontSize: 12, color: '#475569', cursor: 'pointer', transition: 'all 0.2s' }}
                                            onMouseOver={(e) => e.target.style.background = '#e2e8f0'}
                                            onMouseOut={(e) => e.target.style.background = '#f1f5f9'}
                                        >
                                            📋 Metadata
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
                                    {streamingIdx === idx ? streamingAnswer || (
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                            <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#8b5cf6', animation: 'pulse 1.5s ease-in-out infinite' }}></span>
                                            <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#8b5cf6', animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.1s' }}></span>
                                            <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#8b5cf6', animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.2s' }}></span>
                                        </span>
                                    ) : (msg.question || msg.answer)}
                                </div>
                            </div>
                        ))}

                        {/* AI Analysis Results Display */}
                        {summary && (
                            <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 8, padding: 16, margin: '16px 0' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 12, fontWeight: 700 }}>H</div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: '#0c4a6e' }}>📋 Document Summary</div>
                                </div>
                                <div style={{ fontSize: 13, color: '#0369a1', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{summary}</div>
                                <button onClick={() => setSummary('')} style={{ marginTop: 8, padding: '4px 8px', background: '#0284c7', color: 'white', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>Close</button>
                            </div>
                        )}

                        {redFlags && (
                            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: 16, margin: '16px 0' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 12, fontWeight: 700 }}>H</div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: '#dc2626' }}>🚩 Risk Analysis</div>
                                </div>
                                <div style={{ fontSize: 13, color: '#991b1b', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{redFlags}</div>
                                <button onClick={() => setRedFlags('')} style={{ marginTop: 8, padding: '4px 8px', background: '#dc2626', color: 'white', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>Close</button>
                            </div>
                        )}

                        {notes && (
                            <div style={{ background: '#f7fee7', border: '1px solid #d9f99d', borderRadius: 8, padding: 16, margin: '16px 0' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 12, fontWeight: 700 }}>H</div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: '#365314' }}>📝 Key Notes & Points</div>
                                </div>
                                <div style={{ fontSize: 13, color: '#4d7c0f', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{notes}</div>
                                <button onClick={() => setNotes('')} style={{ marginTop: 8, padding: '4px 8px', background: '#65a30d', color: 'white', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>Close</button>
                            </div>
                        )}

                        {complianceReport && (
                            <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: 8, padding: 16, margin: '16px 0' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 12, fontWeight: 700 }}>H</div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: '#7c3aed' }}>⚖️ Legal & Compliance Analysis</div>
                                </div>
                                <div style={{ fontSize: 13, color: '#6b46c1', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{complianceReport}</div>
                                <button onClick={() => setComplianceReport('')} style={{ marginTop: 8, padding: '4px 8px', background: '#7c3aed', color: 'white', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>Close</button>
                            </div>
                        )}

                        {extractedTables.length > 0 && (
                            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: 16, margin: '16px 0' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 12, fontWeight: 700 }}>H</div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: '#166534' }}>📊 Table Analysis</div>
                                </div>
                                {extractedTables.map((table, idx) => (
                                    <div key={idx} style={{ marginBottom: 8 }}>
                                        <div style={{ fontSize: 12, fontWeight: 600, color: '#166534', marginBottom: 4 }}>Page: {table.page}</div>
                                        <div style={{ fontSize: 13, color: '#15803d', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{table.data}</div>
                                    </div>
                                ))}
                                <button onClick={() => setExtractedTables([])} style={{ marginTop: 8, padding: '4px 8px', background: '#16a34a', color: 'white', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>Close</button>
                            </div>
                        )}

                        {showMetadata && pdfMetadata && (
                            <div style={{ background: '#fafafa', border: '1px solid #e5e7eb', borderRadius: 8, padding: 16, margin: '16px 0' }}>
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
                                            {pdfMetadata.aiAnalysis}
                                        </div>
                                    )}
                                </div>
                                <button onClick={() => setShowMetadata(false)} style={{ marginTop: 8, padding: '4px 8px', background: '#6b7280', color: 'white', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>Close</button>
                            </div>
                        )}
                    </div>

                    {/* Chat Input */}
                    <div style={{ padding: '16px', borderTop: '1px solid #e5e7eb', background: '#f9fafb' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', borderRadius: 24, padding: '8px 16px', border: '1px solid #d1d5db', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
                            <svg style={{ width: 16, height: 16, color: '#8b5cf6' }} viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                            </svg>
                            <input
                                ref={inputRef}
                                type="text"
                                value={question}
                                onChange={e => setQuestion(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder={isLoading ? 'Processing...' : 'Ask me anything...'}
                                disabled={isLoading}
                                style={{ flex: 1, border: 'none', outline: 'none', fontSize: 14, color: '#111827', background: 'transparent' }}
                            />
                            <button
                                ref={sendButtonRef}
                                onClick={handleAsk}
                                disabled={isLoading || !question.trim()}
                                style={{ width: 32, height: 32, borderRadius: '50%', background: isLoading || !question.trim() ? '#d1d5db' : '#3b82f6', border: 'none', cursor: isLoading || !question.trim() ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                                {isLoading ? (
                                    <div style={{ width: 16, height: 16, border: '2px solid #fff', borderTop: '2px solid transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                                ) : (
                                    <svg style={{ width: 16, height: 16, color: '#fff' }} viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                )}
                            </button>
                        </div>
                        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 8, textAlign: 'center' }}>
                            Enter to send, Shift + Enter for new line
                        </div>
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
