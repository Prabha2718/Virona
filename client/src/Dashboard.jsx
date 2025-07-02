import React, { useState } from 'react';
import FileUploader from './components/FileUploader';
import ChatUI from './components/ChatUI';

const Dashboard = () => {
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [chatHistory, setChatHistory] = useState([]);
    const [answer, setAnswer] = useState('');

    const handleFileUpload = (file) => {
        setUploadedFiles((prev) => [...prev, file]);
        setSelectedFile(file);
    };

    return (
        <div className="dashboard-container">
            <h1>Smart PDF Assistant Dashboard</h1>
            <FileUploader onUpload={handleFileUpload} />
            <div className="pdf-list">
                <h3>Uploaded PDFs</h3>
                <ul>
                    {uploadedFiles.map((file, idx) => (
                        <li key={idx} onClick={() => setSelectedFile(file)} style={{ cursor: 'pointer', fontWeight: selectedFile === file ? 'bold' : 'normal' }}>
                            {file}
                        </li>
                    ))}
                </ul>
            </div>
            {selectedFile && (
                <ChatUI filename={selectedFile} chatHistory={chatHistory} setChatHistory={setChatHistory} answer={answer} setAnswer={setAnswer} />
            )}
        </div>
    );
};

export default Dashboard;
