import React, { useState } from 'react';
import axios from 'axios';

const ChatUI = ({ filename, chatHistory, setChatHistory, answer, setAnswer }) => {
    const [question, setQuestion] = useState('');
    const [summary, setSummary] = useState('');
    const [redFlags, setRedFlags] = useState('');
    const [notes, setNotes] = useState('');

    const handleAsk = async () => {
        if (!question) return;
        setChatHistory([...chatHistory, { role: 'user', content: question }]);
        try {
            const res = await axios.post('http://localhost:8000/pdf/chat', { filename, question });
            setAnswer(res.data.answer);
            setChatHistory((prev) => [...prev, { role: 'assistant', content: res.data.answer }]);
            setQuestion('');
        } catch (err) {
            setAnswer('Error getting answer.');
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

    return (
        <div className="chat-ui">
            <h3>Chat with PDF: {filename}</h3>
            <div className="chat-history">
                {chatHistory.map((msg, idx) => (
                    <div key={idx} className={msg.role}>{msg.role}: {msg.content}</div>
                ))}
            </div>
            <input
                type="text"
                value={question}
                onChange={e => setQuestion(e.target.value)}
                placeholder="Ask a question about this PDF..."
            />
            <button onClick={handleAsk}>Ask</button>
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
    );
};

export default ChatUI;
