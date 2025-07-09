import React, { useState } from 'react';
import FileUploader from './components/FileUploader';
import ChatUI from './components/ChatUI';
import AuthForm from './components/AuthForm';
import AccountPage from './components/AccountPage';

// Placeholder components for other features
const LegalAdvisor = () => <div style={{ padding: '32px 32px', minHeight: 'calc(100vh - 80px)' }}><h2>Legal Advisor</h2><p>Coming soon...</p></div>;
const SeoAssistant = () => <div style={{ padding: '32px 32px', minHeight: 'calc(100vh - 80px)' }}><h2>SEO Assistant</h2><p>Coming soon...</p></div>;
const DashboardHome = () => (
    <div style={{
        flex: 1,
        padding: '32px 60px',
        background: 'linear-gradient(135deg, #f8faff 0%, #e8f0fe 100%)',
        position: 'relative',
        overflow: 'hidden',
        minHeight: 'calc(100vh - 80px)'
    }}>
        {/* Background decoration */}
        <div style={{
            position: 'absolute',
            top: '20%',
            right: '10%',
            width: '200px',
            height: '200px',
            background: 'linear-gradient(45deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
            borderRadius: '50%',
            filter: 'blur(40px)',
            animation: 'float 8s ease-in-out infinite'
        }}></div>
        <div style={{
            position: 'absolute',
            bottom: '30%',
            left: '5%',
            width: '150px',
            height: '150px',
            background: 'linear-gradient(45deg, rgba(255, 215, 0, 0.1), rgba(26, 35, 126, 0.1))',
            borderRadius: '50%',
            filter: 'blur(30px)',
            animation: 'float 6s ease-in-out infinite reverse'
        }}></div>

        <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative' }}>
            <div style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.7))',
                backdropFilter: 'blur(20px)',
                borderRadius: '24px',
                padding: '48px',
                marginBottom: '40px',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                boxShadow: '0 20px 60px rgba(26, 35, 126, 0.1)'
            }}>
                <h1 style={{
                    fontSize: 48,
                    fontWeight: 900,
                    marginBottom: 16,
                    background: 'linear-gradient(135deg, #1a237e, #3f51b5, #667eea)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    letterSpacing: '-0.5px',
                    lineHeight: '1.2'
                }}>
                    Welcome to Handlers AI
                </h1>
                <div style={{
                    fontSize: 20,
                    color: '#666',
                    marginBottom: 24,
                    fontWeight: 500,
                    lineHeight: '1.6'
                }}>
                    Unlock the power of AI-driven document processing with our intelligent suite of tools.
                </div>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '16px 24px',
                    background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.1), rgba(255, 255, 255, 0.5))',
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 215, 0, 0.2)',
                    width: 'fit-content'
                }}>
                    <span style={{ fontSize: '20px' }}>✨</span>
                    <span style={{
                        fontWeight: 600,
                        color: '#1a237e'
                    }}>
                        Choose a service from the sidebar to get started
                    </span>
                </div>
            </div>

            {/* Feature Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '24px',
                marginTop: '40px'
            }}>
                {[
                    { icon: '📄', title: 'PDF Intelligence', desc: 'Chat with your documents and extract insights using advanced AI' },
                    { icon: '⚖️', title: 'Legal Advisor', desc: 'Get expert legal analysis and document review assistance' },
                    { icon: '🔍', title: 'SEO Assistant', desc: 'Optimize your content for search engines with AI-powered insights' }
                ].map((feature, index) => (
                    <div key={index} style={{
                        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.6))',
                        backdropFilter: 'blur(20px)',
                        borderRadius: '20px',
                        padding: '32px',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        boxShadow: '0 8px 32px rgba(26, 35, 126, 0.1)',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                        cursor: 'pointer'
                    }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-8px)';
                            e.currentTarget.style.boxShadow = '0 16px 48px rgba(26, 35, 126, 0.15)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 8px 32px rgba(26, 35, 126, 0.1)';
                        }}>
                        <div style={{
                            fontSize: '48px',
                            marginBottom: '16px',
                            textAlign: 'center'
                        }}>
                            {feature.icon}
                        </div>
                        <h3 style={{
                            fontSize: '24px',
                            fontWeight: 700,
                            color: '#1a237e',
                            marginBottom: '12px',
                            textAlign: 'center'
                        }}>
                            {feature.title}
                        </h3>
                        <p style={{
                            fontSize: '16px',
                            color: '#666',
                            lineHeight: '1.6',
                            textAlign: 'center',
                            margin: 0
                        }}>
                            {feature.desc}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const menuItems = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'pdf', label: 'PDF Assistant' },
    { key: 'legal', label: 'Legal Advisor' },
    { key: 'seo', label: 'SEO Assistant' },
    { key: 'account', label: 'Account' }
];

const Dashboard = () => {
    const [activeMenu, setActiveMenu] = useState('pdf');
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [chatHistory, setChatHistory] = useState([]);
    const [answer, setAnswer] = useState('');
    const [pdfSessionId, setPdfSessionId] = useState(null);
    const [user, setUser] = useState({
        name: 'Test User',
        email: 'test@example.com',
        integrations: {
            googleDrive: false,
            dropbox: false,
            oneDrive: false
        }
    });
    const [credits, setCredits] = useState(100);
    const [isLoggedIn, setIsLoggedIn] = useState(true);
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
                    minHeight: 'calc(100vh - 80px)',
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
    } else if (activeMenu === 'account') {
        content = <AccountPage user={user} />;
    } else {
        content = <DashboardHome />;
    }

    // Show AuthForm if not logged in
    if (!isLoggedIn) {
        return <AuthForm setUser={setUser} setCredits={setCredits} setIsLoggedIn={setIsLoggedIn} />;
    }

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <aside style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
                backdropFilter: 'blur(20px)',
                color: '#1a237e',
                width: 320,
                borderRadius: 0,
                margin: 0,
                padding: '40px 0 0 0',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                boxShadow: '4px 0 30px rgba(26, 35, 126, 0.15), inset -1px 0 0 rgba(255,255,255,0.3)',
                borderRight: '1px solid rgba(26, 35, 126, 0.1)',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Floating background elements */}
                <div style={{
                    position: 'absolute',
                    top: '-50px',
                    right: '-50px',
                    width: '100px',
                    height: '100px',
                    background: 'linear-gradient(45deg, rgba(26, 35, 126, 0.1), rgba(255, 215, 0, 0.1))',
                    borderRadius: '50%',
                    animation: 'float 6s ease-in-out infinite'
                }}></div>
                <div style={{
                    position: 'absolute',
                    bottom: '-30px',
                    left: '-30px',
                    width: '60px',
                    height: '60px',
                    background: 'linear-gradient(45deg, rgba(255, 215, 0, 0.1), rgba(26, 35, 126, 0.1))',
                    borderRadius: '50%',
                    animation: 'float 8s ease-in-out infinite reverse'
                }}></div>

                {/* Company Brand Section */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: 40,
                    gap: 16,
                    position: 'relative',
                    padding: '20px',
                    borderRadius: '20px',
                    background: 'linear-gradient(135deg, rgba(26, 35, 126, 0.05), rgba(255, 255, 255, 0.3))',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    boxShadow: '0 8px 32px rgba(26, 35, 126, 0.1)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    cursor: 'pointer'
                }}>
                    <div style={{
                        width: 56,
                        height: 56,
                        background: 'linear-gradient(135deg, #1a237e 0%, #3f51b5 50%, #667eea 100%)',
                        borderRadius: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: 24,
                        color: '#ffd700',
                        boxShadow: '0 8px 24px rgba(26, 35, 126, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            position: 'absolute',
                            top: '-50%',
                            left: '-50%',
                            width: '200%',
                            height: '200%',
                            background: 'linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent)',
                            animation: 'shimmer 3s infinite'
                        }}></div>
                        H
                    </div>
                    <div>
                        <h2 style={{
                            fontWeight: 900,
                            fontSize: 28,
                            letterSpacing: '0.5px',
                            color: '#1a237e',
                            margin: 0,
                            background: 'linear-gradient(135deg, #1a237e, #3f51b5)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            textShadow: '0 2px 4px rgba(26, 35, 126, 0.1)'
                        }}>
                            Handlers AI
                        </h2>
                        <div style={{
                            fontSize: '12px',
                            color: '#666',
                            fontWeight: 500,
                            marginTop: '4px',
                            letterSpacing: '0.3px'
                        }}>
                            Intelligent Document Processing
                        </div>
                    </div>
                </div>

                {/* User Info Section */}
                <div style={{
                    marginBottom: 32,
                    padding: '20px 24px',
                    borderRadius: '16px',
                    background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.1), rgba(255, 255, 255, 0.2))',
                    border: '1px solid rgba(255, 215, 0, 0.2)',
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 4px 16px rgba(255, 215, 0, 0.1)',
                    textAlign: 'center',
                    width: '85%',
                    position: 'relative'
                }}>
                    <div style={{
                        fontSize: 14,
                        color: '#666',
                        fontWeight: 500,
                        marginBottom: '8px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                    }}>
                        Welcome Back
                    </div>
                    <div style={{
                        fontWeight: 700,
                        fontSize: 18,
                        color: '#1a237e',
                        marginBottom: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px'
                    }}>
                        <div style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: '#4CAF50',
                            boxShadow: '0 0 8px rgba(76, 175, 80, 0.6)'
                        }}></div>
                        {user.name}
                    </div>
                    <div style={{
                        background: 'linear-gradient(135deg, #ffd700, #ffeb3b)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        fontWeight: 800,
                        fontSize: 16,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                    }}>
                        <span style={{ color: '#ffd700' }}>⭐</span>
                        Credits: {credits}
                    </div>
                </div>

                {/* Navigation Section */}
                <nav style={{ width: '100%', paddingBottom: '40px' }}>
                    <div style={{
                        padding: '0 24px 16px 24px',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#666',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        borderBottom: '1px solid rgba(26, 35, 126, 0.1)',
                        marginBottom: '16px'
                    }}>
                        AI Services
                    </div>
                    {menuItems.map((item, index) => (
                        <div
                            key={item.key}
                            onClick={() => setActiveMenu(item.key)}
                            style={{
                                padding: '16px 32px',
                                margin: '4px 16px',
                                borderRadius: '12px',
                                background: activeMenu === item.key
                                    ? 'linear-gradient(135deg, #1a237e, #3f51b5)'
                                    : 'transparent',
                                color: activeMenu === item.key ? '#ffd700' : '#666',
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: 16,
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                textAlign: 'left',
                                position: 'relative',
                                overflow: 'hidden',
                                border: activeMenu === item.key
                                    ? '1px solid rgba(255, 215, 0, 0.3)'
                                    : '1px solid transparent',
                                boxShadow: activeMenu === item.key
                                    ? '0 4px 20px rgba(26, 35, 126, 0.3)'
                                    : '0 2px 8px rgba(0,0,0,0.05)',
                                transform: activeMenu === item.key ? 'translateX(4px)' : 'translateX(0)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px'
                            }}
                            onMouseEnter={(e) => {
                                if (activeMenu !== item.key) {
                                    e.target.style.background = 'linear-gradient(135deg, rgba(26, 35, 126, 0.1), rgba(255, 255, 255, 0.2))';
                                    e.target.style.transform = 'translateX(2px)';
                                    e.target.style.color = '#1a237e';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (activeMenu !== item.key) {
                                    e.target.style.background = 'transparent';
                                    e.target.style.transform = 'translateX(0)';
                                    e.target.style.color = '#666';
                                }
                            }}
                        >
                            {activeMenu === item.key && (
                                <div style={{
                                    position: 'absolute',
                                    top: '0',
                                    left: '0',
                                    right: '0',
                                    bottom: '0',
                                    background: 'linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent)',
                                    animation: 'shimmer 2s infinite'
                                }}></div>
                            )}
                            <div style={{
                                fontSize: '18px',
                                opacity: 0.8
                            }}>
                                {item.key === 'dashboard' && '📊'}
                                {item.key === 'pdf' && '📄'}
                                {item.key === 'legal' && '⚖️'}
                                {item.key === 'seo' && '🔍'}
                            </div>
                            {item.label}
                        </div>
                    ))}
                </nav>

                {/* Add CSS keyframes */}
                <style>{`
                    @keyframes float {
                        0%, 100% { transform: translateY(0px) rotate(0deg); }
                        50% { transform: translateY(-10px) rotate(180deg); }
                    }
                    @keyframes shimmer {
                        0% { transform: translateX(-100%) translateY(-100%) rotate(45deg); }
                        100% { transform: translateX(100%) translateY(100%) rotate(45deg); }
                    }
                    
                    /* Hide all scrollbars globally */
                    * {
                        scrollbar-width: none; /* Firefox */
                        -ms-overflow-style: none; /* Internet Explorer 10+ */
                    }
                    *::-webkit-scrollbar {
                        display: none; /* WebKit */
                    }
                    
                    /* Ensure main layout doesn't scroll */
                    body, html {
                        overflow: hidden;
                    }
                    
                    /* Specific scrollbar hiding for main content areas */
                    .main-app-layout {
                        overflow: hidden !important;
                    }
                    
                    /* Allow internal scrolling only where needed, but hide scrollbars */
                    .dashboard-content {
                        overflow-y: auto;
                        scrollbar-width: none;
                        -ms-overflow-style: none;
                    }
                    .dashboard-content::-webkit-scrollbar {
                        display: none;
                    }
                `}</style>
            </aside>
            <main className="main-app-layout" style={{
                flex: 1,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                minHeight: '100vh',
                overflow: 'hidden'
            }}>
                {/* Universal Account Header */}
                <div style={{
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(20px)',
                    borderBottom: '1px solid rgba(102, 126, 234, 0.1)',
                    padding: '12px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
                    position: 'sticky',
                    top: 0,
                    zIndex: 100
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                            fontSize: 18,
                            fontWeight: 700,
                            color: '#1a237e',
                            background: 'linear-gradient(135deg, #1a237e, #667eea)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}>
                            {activeMenu === 'dashboard' && '📊 Dashboard'}
                            {activeMenu === 'pdf' && '📄 PDF Assistant'}
                            {activeMenu === 'legal' && '⚖️ Legal Advisor'}
                            {activeMenu === 'seo' && '🔍 SEO Assistant'}
                            {activeMenu === 'account' && '👤 Account'}
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        {/* User Info */}
                        {user && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#fff',
                                    fontSize: 14,
                                    fontWeight: 700
                                }}>
                                    {user.name.charAt(0)}
                                </div>
                                <div style={{ fontSize: 14, fontWeight: 600, color: '#1a237e' }}>
                                    {user.name}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Content */}
                <div style={{ flex: 1, width: '100%' }}>
                    {content}
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
