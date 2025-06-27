import React, { useState } from "react";
import { getPdfThumbnail } from "../utils/pdfUtils";

export default function Compress() {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [downloadUrl, setDownloadUrl] = useState("");

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setError("");
        setDownloadUrl("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            setError("Please select a PDF file to compress.");
            return;
        }
        setLoading(true);
        setError("");
        setDownloadUrl("");
        const formData = new FormData();
        formData.append("pdf", file);
        try {
            const response = await fetch("http://localhost:5000/api/compress", {
                method: "POST",
                body: formData,
            });
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "Compression failed");
            }
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            setDownloadUrl(url);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '2rem' }}>
            <h1>Compress PDF</h1>
            <form onSubmit={handleSubmit}>
                <input type="file" accept="application/pdf" onChange={handleFileChange} />
                <button type="submit" disabled={loading} style={{ marginLeft: '1rem' }}>
                    {loading ? "Compressing..." : "Compress"}
                </button>
            </form>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {downloadUrl && (
                <div style={{ marginTop: '1rem' }}>
                    <a href={downloadUrl} download="compressed.pdf">Download Compressed PDF</a>
                </div>
            )}
        </div>
    );
}
