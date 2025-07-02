import React, { useState } from 'react';
import FileUploader from './components/FileUploader';
import ChatUI from './components/ChatUI';

// Placeholder components for other features
const LegalAdvisor = () => <div style={{ padding: 32 }}><h2>Legal Advisor</h2><p>Coming soon...</p></div>;
const SeoAssistant = () => <div style={{ padding: 32 }}><h2>SEO Assistant</h2><p>Coming soon...</p></div>;
const DashboardHome = () => <div style={{ padding: 32 }}><h2>Welcome to Handlers</h2><p>Select a feature from the menu.</p></div>;

const menuItems = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'pdf', label: 'PDF Assistant' },
    { key: 'legal', label: 'Legal Advisor' },
    { key: 'seo', label: 'SEO Assistant' }
];

const Dashboard = () => {
    const [activeMenu, setActiveMenu] = useState('pdf');
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [chatHistory, setChatHistory] = useState([]);
    const [answer, setAnswer] = useState('');
    const [pdfSessionId, setPdfSessionId] = useState(null);
    const fileInputRef = React.useRef();

    const handleFileUpload = async (file) => {
        setUploadedFiles((prev) => [...prev, file]);
        setSelectedFile(file);
        // Upload PDF to backend and get session ID
        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await fetch('/pdf/upload', {
                method: 'POST',
                body: formData
            });
            if (res.ok) {
                const data = await res.json();
                setPdfSessionId(data.session_id || data.file_id || null);
            } else {
                setPdfSessionId(null);
            }
        } catch (err) {
            setPdfSessionId(null);
        }
        // Optionally, fetch suggestions as before
        try {
            const res = await fetch('/api/ai-pdf-questions', {
                method: 'POST',
                body: formData
            });
            if (res.ok) {
                const data = await res.json();
                setSuggestions(data.questions || []);
            } else {
                setSuggestions([
                    'What is the main topic of this document?',
                    'Summarize the key points.',
                    'List all important dates mentioned.'
                ]);
            }
        } catch (err) {
            setSuggestions([
                'What is the main topic of this document?',
                'Summarize the key points.',
                'List all important dates mentioned.'
            ]);
        }
    };

    const handleOpen = () => {
        if (fileInputRef.current) fileInputRef.current.click();
    };
    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFileUpload(e.target.files[0]); // Pass the File object, not just the name
        }
    };
    const handleDownload = () => {
        if (selectedFile) {
            // Simulate download (replace with real download logic)
            alert(`Downloading: ${selectedFile}`);
        }
    };
    const handlePrint = () => {
        if (selectedFile) {
            // Simulate print (replace with real print logic)
            alert(`Printing: ${selectedFile}`);
        }
    };

    // State for question/answer and suggestions
    const [question, setQuestion] = useState("");
    const [answerText, setAnswerText] = useState("");
    const [suggestions, setSuggestions] = useState([
        "What is the main topic of this document?",
        "Summarize the key points.",
        "List all important dates mentioned."
    ]);

    // Update suggestions when PDF changes (mock)
    React.useEffect(() => {
        if (selectedFile) {
            setSuggestions([
                "What is the main topic of this document?",
                "Summarize the key points.",
                "List all important dates mentioned."
            ]);
        } else {
            setSuggestions([
                "What is the main topic of this document?",
                "Summarize the key points.",
                "List all important dates mentioned."
            ]);
        }
    }, [selectedFile]);

    const handleSuggestion = async (text) => {
        setQuestion(text);
        // Wait for state to update, then trigger handleAsk logic
        setTimeout(async () => {
            if (!selectedFile) return;
            setChatHistory((prev) => [...prev, { role: 'user', text }]);
            setAnswerText('');
            try {
                const res = await fetch('/pdf/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ filename: selectedFile.name, question: text })
                });
                if (res.ok) {
                    const data = await res.json();
                    setChatHistory((prev) => [...prev, { role: 'ai', text: data.answer || '(No answer)' }]);
                    setAnswerText(data.answer || '');
                } else {
                    setChatHistory((prev) => [...prev, { role: 'ai', text: 'Sorry, I could not get an answer.' }]);
                    setAnswerText('');
                }
            } catch (err) {
                setChatHistory((prev) => [...prev, { role: 'ai', text: 'Sorry, there was an error.' }]);
                setAnswerText('');
            }
            setQuestion('');
        }, 0);
    };
    const handleAsk = async (e) => {
        e.preventDefault();
        if (!question.trim() || !selectedFile) return;
        setChatHistory((prev) => [...prev, { role: 'user', text: question }]);
        setAnswerText('');
        try {
            const res = await fetch('/pdf/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filename: selectedFile.name, question })
            });
            if (res.ok) {
                const data = await res.json();
                setChatHistory((prev) => [...prev, { role: 'ai', text: data.answer || '(No answer)' }]);
                setAnswerText(data.answer || '');
            } else {
                setChatHistory((prev) => [...prev, { role: 'ai', text: 'Sorry, I could not get an answer.' }]);
                setAnswerText('');
            }
        } catch (err) {
            setChatHistory((prev) => [...prev, { role: 'ai', text: 'Sorry, there was an error.' }]);
            setAnswerText('');
        }
        setQuestion('');
    };

    // Streaming chat handler
    const handleAskStream = async (e) => {
        e.preventDefault();
        if (!question.trim() || !selectedFile) return;
        setChatHistory((prev) => [...prev, { role: 'user', text: question }]);
        setAnswerText('');
        try {
            const res = await fetch('/pdf/chat/stream', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filename: selectedFile.name, question })
            });
            if (!res.body) throw new Error('No response body');
            const reader = res.body.getReader();
            let result = '';
            let decoder = new TextDecoder();
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                result += decoder.decode(value, { stream: true });
                setAnswerText(result);
            }
            setChatHistory((prev) => [...prev, { role: 'ai', text: result || '(No answer)' }]);
        } catch (err) {
            setChatHistory((prev) => [...prev, { role: 'ai', text: 'Sorry, there was an error.' }]);
            setAnswerText('');
        }
        setQuestion('');
    };

    let content;
    if (activeMenu === 'pdf') {
        content = (
            <div style={{ display: 'flex', height: '80vh', minHeight: 500, background: '#faf9f6', borderRadius: 12, boxShadow: '0 2px 16px #0001', overflow: 'hidden', width: '100%' }}>
                {/* Chat Area Left */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', background: '#faf9f6', position: 'relative' }}>
                    {/* Chat messages area */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: selectedFile ? 'flex-start' : 'center', padding: selectedFile ? '32px 0 0 0' : 0, overflowY: 'auto' }}>
                        {!selectedFile ? (
                            <div style={{ textAlign: 'center', color: '#bbb', marginTop: 80 }}>
                                <div style={{ fontSize: 38, marginBottom: 12 }}>💬</div>
                                <div style={{ fontSize: 20, fontWeight: 500, marginBottom: 8 }}>Chat messages will be displayed here.</div>
                                <div style={{ fontSize: 15 }}>Ask a question about your document to get started.</div>
                            </div>
                        ) : (
                            <>
                                {/* Show answer if present */}
                                {answerText && (
                                    <div style={{ background: '#fff', borderRadius: 10, padding: 18, margin: '0 auto 18px auto', color: '#333', fontSize: 16, maxWidth: 420, boxShadow: '0 2px 8px #e0e7ef' }}>{answerText}</div>
                                )}
                                {/* Show suggestions if present */}
                                {selectedFile && suggestions.length > 0 && (
                                    <div style={{ margin: '0 0 18px 0', width: '100%', display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                                        {suggestions.map((s, i) => (
                                            <button key={i} onClick={() => handleSuggestion(s)} style={{ background: '#f0e6f6', color: '#7a3576', border: 'none', borderRadius: 20, padding: '8px 16px', cursor: 'pointer', fontSize: 15 }}>{s}</button>
                                        ))}
                                    </div>
                                )}
                                {/* Show chat history */}
                                {selectedFile && chatHistory.length > 0 && (
                                    <div style={{ width: '100%', maxWidth: 500, margin: '0 auto 18px auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
                                        {chatHistory.map((msg, idx) => (
                                            <div key={idx} style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', background: msg.role === 'user' ? '#e0e7ff' : '#f0e6f6', color: '#222', borderRadius: 12, padding: '10px 16px', fontSize: 16, maxWidth: '90%' }}>
                                                {msg.text}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                    {/* Chat input area, always visible */}
                    <div style={{ width: '100%', background: '#fff', borderTop: '1px solid #eee', padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
                        {/* Paperclip for PDF upload */}
                        <span
                            onClick={handleOpen}
                            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: '50%', background: '#f0e6f6', color: '#7a3576', fontSize: 20 }}
                            title="Attach PDF"
                        >
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M7.5 10.5L13.5 4.5M13.5 4.5C14.3284 3.67157 15.6716 3.67157 16.5 4.5C17.3284 5.32843 17.3284 6.67157 16.5 7.5L10.5 13.5C8.84315 15.1569 6.15685 15.1569 4.5 13.5C2.84315 11.8431 2.84315 9.15685 4.5 7.5L10 2" stroke="#7a3576" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </span>
                        <input type="file" accept="application/pdf" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} />
                        <form onSubmit={handleAskStream} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
                            <input
                                type="text"
                                value={question}
                                onChange={e => setQuestion(e.target.value)}
                                placeholder={selectedFile ? "Ask a question about your document..." : "Attach a PDF to begin..."}
                                style={{ flex: 1, border: 'none', background: 'transparent', fontSize: 17, outline: 'none', color: selectedFile ? '#111' : '#bbb', padding: '10px 0' }}
                                disabled={!selectedFile}
                            />
                            <button
                                type="submit"
                                disabled={!selectedFile}
                                style={{
                                    background: selectedFile ? '#7a3576' : '#e0e0e0',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: 44,
                                    height: 44,
                                    fontSize: 20,
                                    cursor: selectedFile ? 'pointer' : 'not-allowed',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: selectedFile ? '0 2px 8px #e0e7ef' : 'none',
                                    transition: 'background 0.2s, box-shadow 0.2s',
                                    outline: 'none',
                                    borderWidth: 0,
                                    marginLeft: 2,
                                }}
                                onMouseOver={e => { if (selectedFile) e.currentTarget.style.background = '#a04fa0'; }}
                                onMouseOut={e => { if (selectedFile) e.currentTarget.style.background = '#7a3576'; }}
                                aria-label="Send"
                            >
                                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M2 11L20 4L13 20L11 13L4 11L11 13L2 11Z" fill="#fff" />
                                </svg>
                            </button>
                        </form>
                    </div>
                </div>
                {/* PDF Preview Right */}
                <div style={{ width: 520, minWidth: 320, background: '#fff', borderLeft: '1px solid #eee', display: 'flex', flexDirection: 'column', height: '100%' }}>
                    {/* PDF Preview */}
                    <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', background: '#fff', overflow: 'auto', padding: 0 }}>
                        {selectedFile ? (
                            <embed
                                src={selectedFile instanceof File ? URL.createObjectURL(selectedFile) : `/uploads/${selectedFile}`}
                                type="application/pdf"
                                width="98%"
                                height="98%"
                                style={{ border: 'none', background: '#fff', minHeight: 400, minWidth: 300, margin: '12px 0' }}
                            />
                        ) : (
                            <div style={{ width: '90%', height: 400, background: '#f4f4f4', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: 22, border: '1px solid #e0e0e0', margin: '32px 0' }}>
                                PDF Preview
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    } else if (activeMenu === 'legal') {
        content = <LegalAdvisor />;
    } else if (activeMenu === 'seo') {
        content = <SeoAssistant />;
    } else {
        content = <DashboardHome />;
    }

    return (
        <div style={{ display: 'flex', minHeight: '80vh' }}>
            <aside style={{ background: '#7a3576', color: '#fff', width: 220, borderRadius: 16, margin: 8, padding: '32px 0 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 60, height: 60, borderRadius: '50%', background: '#fff', marginBottom: 16 }}></div>
                <h2 style={{ fontWeight: 700, fontSize: 24, marginBottom: 32 }}>Handlers</h2>
                <nav style={{ width: '100%' }}>
                    {menuItems.map(item => (
                        <div
                            key={item.key}
                            onClick={() => setActiveMenu(item.key)}
                            style={{
                                padding: '12px 32px',
                                background: activeMenu === item.key ? '#fff' : 'transparent',
                                color: activeMenu === item.key ? '#7a3576' : '#fff',
                                borderRadius: 24,
                                margin: '8px 0',
                                cursor: 'pointer',
                                fontWeight: 500,
                                fontSize: 16
                            }}
                        >
                            {item.label}
                        </div>
                    ))}
                </nav>
            </aside>
            <main style={{ flex: 1, padding: '48px 32px' }}>{content}</main>
        </div>
    );
};

export default Dashboard;
