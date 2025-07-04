import React, { useState } from 'react';
import FileUploader from './components/FileUploader';
import ChatUI from './components/ChatUI';
import AuthForm from './components/AuthForm';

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
    const [user, setUser] = useState('dev-user'); // Auto-login for development
    const [credits, setCredits] = useState(999); // Give plenty of credits for development
    const [isLoggedIn, setIsLoggedIn] = useState(true); // Skip login for development
    const fileInputRef = React.useRef();

    const handleFileUpload = async (filename, responseData) => {
        // Create a mock file object for compatibility
        const fileObj = { name: filename };
        setUploadedFiles((prev) => [...prev, fileObj]);
        setSelectedFile(fileObj);
        setPdfSessionId(responseData?.session_id || responseData?.file_id || null);

        // Set default suggestions
        setSuggestions([
            'What is the main topic of this document?',
            'Summarize the key points.',
            'List all important dates mentioned.'
        ]);
    };

    const handleOpen = () => {
        if (fileInputRef.current) fileInputRef.current.click();
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            // Since the FileUploader component handles the actual upload,
            // we'll just use the filename for now
            handleFileUpload(file.name, {});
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
        if (selectedFile) {
            content = (
                <ChatUI
                    filename={selectedFile.name}
                    chatHistory={chatHistory}
                    setChatHistory={setChatHistory}
                    answer={answer}
                    setAnswer={setAnswer}
                    user={user}
                    credits={credits}
                    setCredits={setCredits}
                />
            );
        } else {
            content = (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                    minHeight: '100vh',
                    background: '#f4f6fb',
                    padding: '20px',
                    boxSizing: 'border-box'
                }}>
                    <FileUploader onFileUpload={handleFileUpload} />
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx,.ppt,.pptx"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                    />
                </div>
            );
        }
    } else if (activeMenu === 'legal') {
        content = <LegalAdvisor />;
    } else if (activeMenu === 'seo') {
        content = <SeoAssistant />;
    } else {
        content = <DashboardHome />;
    }

    // Show AuthForm if not logged in
    if (!isLoggedIn) {
        return <AuthForm setUser={setUser} setCredits={setCredits} setIsLoggedIn={setIsLoggedIn} />;
    }

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f4f6fb' }}>
            <aside style={{ background: '#fff', color: '#1a237e', width: 280, borderRadius: 0, margin: 0, padding: '40px 0 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '2px 0 8px #1a237e11', borderRight: '2px solid #1a237e22' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32, gap: 12 }}>
                    <div style={{ width: 48, height: 48, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 20, color: '#ffd700', boxShadow: '0 4px 12px rgba(26, 35, 126, 0.3)' }}>
                        H
                    </div>
                    <h2 style={{ fontWeight: 800, fontSize: 26, letterSpacing: 1, color: '#1a237e', margin: 0 }}>Handlers AI</h2>
                </div>
                <div style={{ marginBottom: 18, fontWeight: 600, fontSize: 16, color: '#1a237e', textAlign: 'center' }}>
                    <div style={{ fontSize: 13, color: '#666', fontWeight: 400 }}>Logged in as</div>
                    {user}<br />
                    <span style={{ color: '#ffd700', fontWeight: 700 }}>Credits: {credits}</span>
                </div>
                <nav style={{ width: '100%' }}>
                    {menuItems.map(item => (
                        <div
                            key={item.key}
                            onClick={() => setActiveMenu(item.key)}
                            style={{
                                padding: '14px 36px',
                                background: activeMenu === item.key ? '#1a237e' : 'transparent',
                                color: activeMenu === item.key ? '#ffd700' : '#666',
                                borderRadius: 0,
                                margin: '2px 0',
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: 17,
                                transition: 'background 0.2s, color 0.2s',
                                textAlign: 'left'
                            }}
                        >
                            {item.label}
                        </div>
                    ))}
                </nav>
            </aside>
            <main className="main-app-layout" style={{
                flex: 1,
                padding: 0,
                display: 'flex',
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                minHeight: '100vh',
                overflow: 'auto'
            }}>{content}</main>
        </div>
    );
};

export default Dashboard;
