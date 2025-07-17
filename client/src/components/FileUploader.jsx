import React, { useRef, useState } from 'react';
import axios from 'axios';
import PerformanceMonitor, { usePerformanceMonitor } from './PerformanceMonitor';

const FileUploader = ({ onFileUpload }) => {
    const fileInput = useRef();
    const [isDragOver, setIsDragOver] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadedFile, setUploadedFile] = useState(null);
    const [uploadAttempts, setUploadAttempts] = useState(0);
    const [uploadStage, setUploadStage] = useState('');
    const [showPerformanceMonitor, setShowPerformanceMonitor] = useState(false);
    const timeoutRef = useRef();

    const {
        metrics,
        startUpload,
        uploadComplete,
        processingComplete,
        reset: resetMetrics
    } = usePerformanceMonitor();

    // Auto-retry mechanism for stuck uploads
    React.useEffect(() => {
        if (isUploading && uploadProgress === 0 && uploadAttempts < 3) {
            // If upload is stuck at 0% for more than 5 seconds, auto-retry
            timeoutRef.current = setTimeout(() => {
                console.log('Upload appears stuck, attempting retry...');
                if (uploadedFile && uploadProgress === 0) {
                    setUploadAttempts(prev => prev + 1);
                    handleUpload(uploadedFile);
                }
            }, 5000);
        }

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [isUploading, uploadProgress, uploadAttempts, uploadedFile]);

    // Test backend connection before upload
    const testConnection = async () => {
        try {
            const response = await axios.get('http://localhost:8000/health', { timeout: 5000 });
            console.log('Backend health check:', response.data);
            return response.data.status === 'healthy';
        } catch (error) {
            console.error('Backend connection test failed:', error);
            console.error('Error details:', {
                message: error.message,
                code: error.code,
                response: error.response?.data,
                status: error.response?.status
            });

            // Provide specific error messages
            if (error.code === 'ECONNABORTED') {
                console.error('Connection timeout - server is not responding');
            } else if (error.code === 'ECONNREFUSED') {
                console.error('Connection refused - server is not running');
            } else if (error.message.includes('Network Error')) {
                console.error('Network error - check if server is running');
            }

            return false;
        }
    };

    // Validate file before upload
    const validateFile = (file) => {
        // Check file type
        if (!file.name.toLowerCase().endsWith('.pdf')) {
            alert('Please select a PDF file only.');
            return false;
        }

        // Check file size (50MB limit)
        if (file.size > 50 * 1024 * 1024) {
            alert('File is too large. Maximum size is 50MB.');
            return false;
        }

        // Warn for large files
        if (file.size > 20 * 1024 * 1024) {
            const sizeMB = Math.round(file.size / (1024 * 1024));
            const proceed = confirm(`File is ${sizeMB}MB. This may take a while to upload and process. Continue?`);
            if (!proceed) return false;
        }

        return true;
    };

    // Fast upload method using the new endpoint
    const handleFastUpload = async (file) => {
        if (!file || !validateFile(file)) return;

        console.log('Starting fast upload for file:', file.name, 'Size:', file.size);

        // Start performance monitoring
        startUpload(file.size);
        setShowPerformanceMonitor(true);

        setUploadStage('Connecting to server...');
        // Test connection first
        const isConnected = await testConnection();
        if (!isConnected) {
            alert(`❌ Cannot connect to the server!

The backend server is not running on http://localhost:8000

To fix this:
1. Go to the HandlersPDF folder
2. Double-click START_SERVER.bat
3. Wait for "Server will be available at: http://localhost:8000"
4. Keep the server window open
5. Try uploading again

If you need help, check the SERVER_STARTUP_GUIDE.md file.`);
            setUploadStage('');
            resetMetrics();
            setShowPerformanceMonitor(false);
            return;
        }

        setIsUploading(true);
        setUploadProgress(0);
        setUploadedFile(file);
        setUploadStage('Uploading file...');

        const formData = new FormData();
        formData.append('file', file);

        try {
            // Step 1: Fast upload
            console.log('Uploading file to /api/upload-fast');
            const uploadRes = await axios.post('http://localhost:8000/api/upload-fast', formData, {
                timeout: 60000, // 1 minute timeout for upload
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setUploadProgress(percentCompleted);
                    }
                }
            });

            console.log('Upload successful:', uploadRes.data);
            uploadComplete(); // Mark upload complete in performance monitor
            setUploadStage('Processing PDF and generating summary...');

            // Step 2: Process the uploaded file
            const processFormData = new FormData();
            processFormData.append('prompt', 'Please analyze this PDF and provide a summary.');

            const processRes = await axios.post(`http://localhost:8000/api/process-pdf/${uploadRes.data.session_id}`, processFormData, {
                timeout: 120000, // 2 minutes for processing
                headers: {
                    'Content-Type': 'multipart/form-data',
                }
            });

            console.log('Processing successful:', processRes.data);
            processingComplete(); // Mark processing complete in performance monitor
            setUploadProgress(100);
            setUploadStage('Complete!');
            setUploadAttempts(0);

            // Combine the data
            const combinedData = {
                ...uploadRes.data,
                summary: processRes.data.summary,
                pages_processed: processRes.data.pages_processed
            };

            setTimeout(() => {
                if (onFileUpload) {
                    onFileUpload(combinedData.filename, combinedData);
                }
                setIsUploading(false);
                setUploadedFile(null);
                setUploadProgress(0);
                setUploadStage('');
                // Keep performance monitor visible for 5 seconds after completion
                setTimeout(() => {
                    setShowPerformanceMonitor(false);
                    resetMetrics();
                }, 5000);
            }, 500);

        } catch (err) {
            console.error('Upload/processing failed:', err);
            resetMetrics();
            setShowPerformanceMonitor(false);
            handleUploadError(err, file);
        }
    };

    const handleUploadError = (err, file) => {
        let errorMessage = 'Upload failed';
        let shouldRetry = false;

        if (err.code === 'ECONNABORTED') {
            errorMessage = 'Upload timed out. Please try again.';
            shouldRetry = uploadAttempts < 2;
        } else if (err.response?.status === 413) {
            errorMessage = 'File is too large. Please try a smaller file.';
            shouldRetry = false;
        } else if (err.response?.status >= 500) {
            errorMessage = 'Server error. Please try again.';
            shouldRetry = uploadAttempts < 2;
        } else if (err.response?.data?.detail) {
            errorMessage = err.response.data.detail;
            shouldRetry = uploadAttempts < 1;
        } else if (err.message) {
            errorMessage = err.message;
            shouldRetry = uploadAttempts < 1;
        }

        // Auto-retry logic
        if (shouldRetry) {
            console.log('Retrying upload automatically...');
            setUploadAttempts(prev => prev + 1);
            setUploadStage(`Retrying in 2 seconds...`);
            setTimeout(() => handleFastUpload(file), 2000);
            return;
        }

        // Reset states on final failure
        setIsUploading(false);
        setUploadProgress(0);
        setUploadedFile(null);
        setUploadAttempts(0);
        setUploadStage('');
        alert(errorMessage);
    };

    const handleUpload = async (file) => {
        // Use the new fast upload method
        return handleFastUpload(file);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            handleUpload(file);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) {
            handleUpload(file);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleBrowseClick = () => {
        fileInput.current?.click();
    };

    const handleCancelUpload = () => {
        // Clear any timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        setIsUploading(false);
        setUploadProgress(0);
        setUploadedFile(null);
        setUploadAttempts(0);
        setUploadStage('');
        // Reset the file input
        if (fileInput.current) {
            fileInput.current.value = '';
        }
    };

    const handleRetryUpload = () => {
        if (uploadedFile) {
            setUploadAttempts(0); // Reset attempts for manual retry
            handleUpload(uploadedFile);
        }
    };

    // Test function to simulate file selection with existing files
    const testWithExistingFile = async (filename) => {
        console.log('🧪 Testing with existing file:', filename);

        // Create a mock upload response
        const mockResponse = {
            session_id: 'test-session-' + Date.now(),
            filename: filename,
            summary: 'Test PDF loaded for debugging',
            success: true
        };

        // Call the upload handler
        if (onFileUpload) {
            onFileUpload(filename, mockResponse);
        }
    };

    return (
        <div style={{
            maxWidth: '520px',
            width: '100%',
            padding: '40px',
            background: '#fff',
            borderRadius: '16px',
            border: '2px dashed #e0e4e7',
            textAlign: 'center',
            boxShadow: '0 4px 16px rgba(26, 35, 126, 0.08)',
            margin: '0 auto',
            position: 'relative',
            boxSizing: 'border-box'
        }}>
            {!isUploading ? (
                <>
                    {/* PDF Icon */}
                    <div style={{
                        width: '80px',
                        height: '80px',
                        background: '#ff6b6b',
                        borderRadius: '12px',
                        margin: '0 auto 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative'
                    }}>
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="white">
                            <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
                        </svg>
                        <div style={{
                            position: 'absolute',
                            bottom: '8px',
                            right: '8px',
                            background: '#ff8a80',
                            borderRadius: '50%',
                            width: '24px',
                            height: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <span style={{ color: 'white', fontSize: '12px', fontWeight: 'bold' }}>PDF</span>
                        </div>
                        {/* Upload arrow */}
                        <div style={{
                            position: 'absolute',
                            bottom: '-8px',
                            right: '12px',
                            background: '#ff6b6b',
                            borderRadius: '50%',
                            width: '20px',
                            height: '20px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '2px solid white'
                        }}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                                <path d="M7,14L12,9L17,14H7Z" />
                            </svg>
                        </div>
                    </div>

                    {/* Drag & Drop Text */}
                    <div style={{
                        color: '#6b7280',
                        fontSize: '18px',
                        marginBottom: '16px',
                        fontWeight: '600'
                    }}>
                        Drag & Drop PDF files here
                    </div>

                    {/* Browse Button */}
                    <button
                        onClick={handleBrowseClick}
                        style={{
                            background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '12px',
                            padding: '16px 32px',
                            fontSize: '16px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            marginBottom: '20px',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-2px)';
                            e.target.style.boxShadow = '0 6px 16px rgba(139, 92, 246, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.3)';
                        }}
                    >
                        Choose File
                    </button>

                    {/* Alternative text */}
                    <div style={{
                        color: '#9ca3af',
                        fontSize: '14px',
                        fontWeight: '400',
                        marginBottom: '20px'
                    }}>
                        Or drag and drop your PDF file above
                    </div>

                    {/* Debug/Test Buttons */}
                    <div style={{
                        borderTop: '1px solid #e5e7eb',
                        paddingTop: '20px',
                        marginTop: '20px'
                    }}>
                        <div style={{
                            color: '#6b7280',
                            fontSize: '12px',
                            marginBottom: '10px',
                            fontWeight: '500'
                        }}>
                            🧪 Test with existing files:
                        </div>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button
                                onClick={() => testWithExistingFile('diva pad.pdf')}
                                style={{
                                    padding: '6px 12px',
                                    fontSize: '12px',
                                    background: '#f3f4f6',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    color: '#374151'
                                }}
                            >
                                Test: diva pad.pdf
                            </button>
                            <button
                                onClick={() => testWithExistingFile('Satish_resume.pdf')}
                                style={{
                                    padding: '6px 12px',
                                    fontSize: '12px',
                                    background: '#f3f4f6',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    color: '#374151'
                                }}
                            >
                                Test: Satish_resume.pdf
                            </button>
                            <button
                                onClick={() => testWithExistingFile('8ff7fd81-9414-400b-9aea-d06da1d1af39_diva pad.pdf')}
                                style={{
                                    padding: '6px 12px',
                                    fontSize: '12px',
                                    background: '#f3f4f6',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    color: '#374151'
                                }}
                            >
                                Test: UUID diva pad
                            </button>
                            <button
                                onClick={() => testWithExistingFile('Jamsheera_7736239533.pdf')}
                                style={{
                                    padding: '6px 12px',
                                    fontSize: '12px',
                                    background: '#f3f4f6',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    color: '#374151'
                                }}
                            >
                                Test: Jamsheera.pdf
                            </button>
                        </div>
                    </div>
                </>
            ) : (
                <>
                    {/* Upload Progress */}
                    <div style={{
                        width: '80px',
                        height: '80px',
                        background: '#ff6b6b',
                        borderRadius: '12px',
                        margin: '0 auto 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative'
                    }}>
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="white">
                            <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
                        </svg>
                        <div style={{
                            position: 'absolute',
                            bottom: '8px',
                            right: '8px',
                            background: '#ff8a80',
                            borderRadius: '50%',
                            width: '24px',
                            height: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <span style={{ color: 'white', fontSize: '12px', fontWeight: 'bold' }}>PDF</span>
                        </div>
                        {/* Upload arrow with animation */}
                        <div style={{
                            position: 'absolute',
                            bottom: '-8px',
                            right: '12px',
                            background: '#ff6b6b',
                            borderRadius: '50%',
                            width: '20px',
                            height: '20px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '2px solid white',
                            animation: 'pulse 1.5s ease-in-out infinite'
                        }}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                                <path d="M7,14L12,9L17,14H7Z" />
                            </svg>
                        </div>
                    </div>

                    {/* File Name and Size */}
                    <div style={{
                        color: '#1a237e',
                        fontSize: '18px',
                        fontWeight: '600',
                        marginBottom: '8px'
                    }}>
                        {uploadedFile?.name}
                    </div>
                    <div style={{
                        color: '#6b7280',
                        fontSize: '14px',
                        marginBottom: '16px'
                    }}>
                        {uploadedFile && `${Math.round(uploadedFile.size / (1024 * 1024) * 100) / 100} MB`}
                    </div>

                    {/* Progress Text */}
                    <div style={{
                        color: '#6b7280',
                        fontSize: '16px',
                        marginBottom: '8px',
                        fontWeight: '500'
                    }}>
                        {uploadStage || `Uploading...`}
                    </div>
                    <div style={{
                        color: '#9ca3af',
                        fontSize: '14px',
                        marginBottom: '16px'
                    }}>
                        {uploadProgress > 0 && uploadProgress < 100 && `${Math.round(uploadProgress)}% uploaded`}
                        {uploadProgress >= 100 && 'Processing - this may take a few minutes...'}
                        {uploadAttempts > 0 && ` - Attempt ${uploadAttempts + 1}/3`}
                    </div>

                    {/* Progress Bar */}
                    <div style={{
                        width: '100%',
                        height: '8px',
                        backgroundColor: '#e5e7eb',
                        borderRadius: '4px',
                        overflow: 'hidden',
                        marginBottom: '20px'
                    }}>
                        <div style={{
                            width: uploadProgress < 100 ? `${uploadProgress}%` : '100%',
                            height: '100%',
                            background: uploadProgress < 100
                                ? 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)'
                                : 'linear-gradient(90deg, #8b5cf6 0%, #a855f7 50%, #8b5cf6 100%)',
                            borderRadius: '4px',
                            transition: 'width 0.3s ease',
                            animation: uploadProgress >= 100 ? 'processing 2s linear infinite' : 'none'
                        }} />
                    </div>

                    {/* Cancel and Retry Buttons */}
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                        <button
                            onClick={handleCancelUpload}
                            style={{
                                background: '#f3f4f6',
                                color: '#6b7280',
                                border: '1px solid #d1d5db',
                                borderRadius: '8px',
                                padding: '12px 24px',
                                fontSize: '14px',
                                fontWeight: '500',
                                cursor: 'pointer',
                                transition: 'background 0.2s'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.background = '#e5e7eb';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.background = '#f3f4f6';
                            }}
                        >
                            Cancel
                        </button>

                        {uploadProgress === 0 && (
                            <button
                                onClick={handleRetryUpload}
                                style={{
                                    background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '12px 24px',
                                    fontSize: '14px',
                                    fontWeight: '500',
                                    cursor: 'pointer',
                                    transition: 'background 0.2s'
                                }}
                            >
                                Retry
                            </button>
                        )}
                    </div>
                </>
            )}

            {/* Performance Monitor */}
            <PerformanceMonitor
                show={showPerformanceMonitor}
                metrics={metrics}
            />

            {/* Hidden File Input */}
            <input
                ref={fileInput}
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />

            {/* Drag & Drop Overlay */}
            <div
                onDrop={e => {
                    e.preventDefault();
                    setIsDragOver(false);
                    const file = e.dataTransfer.files[0];
                    if (file && file.type === 'application/pdf') {
                        handleUpload(file);
                    }
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    borderRadius: '16px',
                    background: isDragOver ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                    border: isDragOver ? '2px dashed #8b5cf6' : '2px dashed transparent',
                    pointerEvents: 'none', // Allow clicks to pass through overlay
                    zIndex: 1
                }}
            />
        </div>
    );
};

export default FileUploader;
