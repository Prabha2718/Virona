import React, { useRef } from 'react';
import axios from 'axios';

const FileUploader = ({ onUpload }) => {
    const fileInput = useRef();

    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('file', file);
        try {
            await axios.post('http://localhost:8000/pdf/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            onUpload(file.name);
            alert('Upload successful!');
        } catch (err) {
            alert('Upload failed.');
        }
    };

    return (
        <div className="file-uploader">
            <input type="file" accept="application/pdf" ref={fileInput} onChange={handleUpload} />
        </div>
    );
};

export default FileUploader;
