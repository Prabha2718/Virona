// chatUtils.js - Utility functions for ChatUI component

import axios from 'axios';

// Credit check before chat ask
export const handleAsk = async (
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
) => {
    if (!question.trim() || isLoading) return;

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
    setChatHistory((prev) => [...prev, { question: currentQuestion, answer: '' }]);

    try {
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
                if (typeof chunk === 'string') {
                    result += chunk;
                    setStreamingAnswer(result);
                    setChatHistory((prev) => {
                        const updated = [...prev];
                        updated[updated.length - 1] = { ...updated[updated.length - 1], answer: result };
                        return updated;
                    });
                }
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

export const handleKeyPress = (e, handleAskFn) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleAskFn();
    }
};

export const handleDownload = async (filename, asDocx) => {
    console.log('handleDownload called:', { filename, asDocx });

    if (!filename) {
        console.error('No filename provided to handleDownload');
        alert('No file available for download');
        return;
    }

    try {
        const url = `http://localhost:8000/pdf/download?filename=${encodeURIComponent(filename)}&as_docx=${asDocx}`;
        console.log('Opening download URL:', url);

        // Try using a different approach for downloading
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        console.log('Download initiated successfully');
    } catch (error) {
        console.error('Error in handleDownload:', error);
        alert('Failed to download file: ' + error.message);
    }
};

export const handleSummary = async (filename, setSummary) => {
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

export const handleRedFlags = async (filename, setRedFlags) => {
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

export const handleNotes = async (filename, setNotes) => {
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

export const fetchPdfMetadata = async (filename, setPdfMetadata, setShowMetadata, numPages) => {
    try {
        const res = await axios.post('http://localhost:8000/pdf/chat', {
            filename,
            question: 'Extract the metadata of this PDF document including title, author, creation date, number of pages, file size, and any other relevant document properties. Format as structured information.'
        });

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

export const handlePdfSearch = async (filename, pdfSearch, setPdfSearchResults) => {
    if (!pdfSearch.trim()) return;
    try {
        const res = await axios.post('http://localhost:8000/pdf/chat', {
            filename,
            question: `Search for "${pdfSearch}" in this document. Provide the page numbers and context where this term appears.`
        });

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

export const handleExtractImages = async (filename, setExtractedImages) => {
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

export const handleExtractTables = async (filename, setExtractedTables) => {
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

export const handleDownloadChatPdf = async (filename, chatHistory) => {
    try {
        const chatContent = chatHistory.map(msg =>
            `Q: ${msg.question}\nA: ${msg.answer}\n\n`
        ).join('');

        const res = await axios.post('http://localhost:8000/pdf/chat', {
            filename,
            question: `Create a summary report of our conversation about this document. Include key questions asked and answers provided. Format it professionally for export.\n\nConversation:\n${chatContent}`
        });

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

export const handleSummarizeSelection = async (filename, selectedPage) => {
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

export const handleComplianceCheck = async (filename, setComplianceReport) => {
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

export const parseEditInstruction = (answer) => {
    if (typeof answer !== 'string') {
        console.warn('parseEditInstruction received non-string answer:', answer);
        return null;
    }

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
};

export const handleConfirmEdit = async (
    pendingEdit,
    filename,
    setEditStatus,
    hasLoadedPdf,
    setSelectedPage,
    setPdfVersion,
    setToast,
    setPendingEdit
) => {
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
            const errorMsg = res.data.error || 'Unknown error';
            const safeErrorMsg = typeof errorMsg === 'string' ? errorMsg :
                (errorMsg ? JSON.stringify(errorMsg) : 'Unknown error');
            setToast({ show: true, message: 'Edit failed: ' + safeErrorMsg, type: 'error' });
        }
    } catch (e) {
        setEditStatus('error');
        const errorMsg = e.message || 'Unknown error';
        const safeErrorMsg = typeof errorMsg === 'string' ? errorMsg :
            (errorMsg ? JSON.stringify(errorMsg) : 'Unknown error');
        setToast({ show: true, message: 'Edit failed: ' + safeErrorMsg, type: 'error' });
    } finally {
        setPendingEdit(null);
        setTimeout(() => setEditStatus(''), 2000);
        setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
    }
};

export const handleFileSelect = async (e, setToast) => {
    const file = e.target.files[0];
    if (!file) return;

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

        if (res.data && res.data.filename) {
            window.location.reload();
        }

        e.target.value = '';
    } catch (err) {
        console.error('Upload error:', err);
        const errorMessage = err.response?.data?.detail ||
            err.response?.data?.message ||
            err.message ||
            'Upload failed';
        const safeErrorMessage = typeof errorMessage === 'string' ? errorMessage :
            (errorMessage ? JSON.stringify(errorMessage) : 'Upload failed');
        setToast({ show: true, message: safeErrorMessage, type: 'error' });
    }
};

// Enhanced chat utilities for parallel chat functionality

// Format chat messages for better display
export const formatChatMessage = (message, isUser = false) => {
    return {
        id: Date.now() + Math.random(),
        text: message,
        sender: isUser ? 'user' : 'bot',
        timestamp: new Date().toISOString(),
        formatted: true
    };
};

// Show toast notifications
export const showToast = (setToast, message, type = 'info', duration = 4000) => {
    setToast({ show: true, message, type });
    setTimeout(() => {
        setToast({ show: false, message: '', type: '' });
    }, duration);
};

// Enhanced handleAsk with better error handling and notifications
export const handleAskEnhanced = async (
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
) => {
    if (!question.trim() || isLoading) return;

    if (!filename) {
        showToast(setToast, 'Please select a PDF file first', 'warning');
        return;
    }

    const currentQuestion = question.trim();
    const userMessage = formatChatMessage(currentQuestion, true);

    // Add visual feedback
    if (inputRef.current) {
        inputRef.current.style.backgroundColor = 'rgba(102, 126, 234, 0.1)';
        setTimeout(() => inputRef.current && (inputRef.current.style.backgroundColor = 'white'), 500);
    }
    if (sendButtonRef.current) {
        sendButtonRef.current.style.backgroundColor = 'rgba(102, 126, 234, 0.8)';
        setTimeout(() => sendButtonRef.current && (sendButtonRef.current.style.backgroundColor = ''), 300);
    }

    setQuestion('');
    setIsLoading(true);
    setStreamingAnswer('');

    // Add user message to chat history
    setChatHistory((prev) => [...prev, userMessage]);
    const botMessageIndex = chatHistory.length + 1;
    setStreamingIdx(botMessageIndex);

    try {
        showToast(setToast, 'Processing your question...', 'info', 2000);

        const response = await fetch('http://localhost:8000/pdf/chat/stream', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ filename, question: currentQuestion }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        if (!response.body) throw new Error('No response body');

        const reader = response.body.getReader();
        let result = '';
        let done = false;

        // Add empty bot message for streaming
        const botMessage = formatChatMessage('', false);
        setChatHistory((prev) => [...prev, botMessage]);

        while (!done) {
            const { value, done: doneReading } = await reader.read();
            done = doneReading;
            if (value) {
                const chunk = new TextDecoder().decode(value);
                if (typeof chunk === 'string') {
                    result += chunk;
                    setStreamingAnswer(result);

                    // Update the bot message in real-time
                    setChatHistory((prev) => {
                        const updated = [...prev];
                        updated[updated.length - 1] = {
                            ...updated[updated.length - 1],
                            text: result
                        };
                        return updated;
                    });
                }
            }
        }

        setAnswer(result);
        showToast(setToast, 'Response completed!', 'success', 2000);

    } catch (err) {
        console.error('Chat error:', err);
        const errorMessage = 'Sorry, I encountered an error processing your question. Please try again.';
        setAnswer(errorMessage);

        // Add error message to chat
        setChatHistory((prev) => {
            const updated = [...prev];
            if (updated[updated.length - 1]?.sender === 'bot' && !updated[updated.length - 1]?.text) {
                // Update empty bot message with error
                updated[updated.length - 1] = {
                    ...updated[updated.length - 1],
                    text: errorMessage
                };
            } else {
                // Add new error message
                updated.push(formatChatMessage(errorMessage, false));
            }
            return updated;
        });

        showToast(setToast, 'Failed to get response. Please try again.', 'error');
    } finally {
        setIsLoading(false);
        setStreamingIdx(null);
        setStreamingAnswer('');
    }
};

// Clear chat history
export const clearChatHistory = (setChatHistory, setToast) => {
    setChatHistory([]);
    showToast(setToast, 'Chat history cleared', 'info', 2000);
};

// Export chat history as text
export const exportChatHistory = (chatHistory, filename) => {
    if (!chatHistory.length) return;

    const chatText = chatHistory.map((msg, index) => {
        const timestamp = msg.timestamp ? new Date(msg.timestamp).toLocaleString() : '';
        const speaker = msg.sender === 'user' ? 'User' : 'Assistant';
        return `[${timestamp}] ${speaker}: ${msg.text}\n`;
    }).join('\n');

    const blob = new Blob([chatText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-history-${filename || 'session'}-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

// Scroll to bottom of chat
export const scrollToBottom = (chatContainerRef) => {
    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
};
