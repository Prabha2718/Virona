import { useState, useRef, useEffect } from "react";
import { getPdfThumbnail } from "../utils/pdfUtils";

export function useMerge() {
    const [files, setFiles] = useState([]);
    const [thumbnails, setThumbnails] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [downloadUrl, setDownloadUrl] = useState("");
    const fileInputRef = useRef();

    useEffect(() => {
        if (files.length === 0) {
            setThumbnails([]);
            return;
        }
        Promise.all(files.map(file => getPdfThumbnail(file).catch(() => null)))
            .then(setThumbnails);
    }, [files]);

    const handleFileChange = (e) => {
        setFiles(prev => [...prev, ...Array.from(e.target.files)]);
        setError("");
        setDownloadUrl("");
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const droppedFiles = Array.from(e.dataTransfer.files).filter(f => f.type === "application/pdf");
        setFiles(prev => [...prev, ...droppedFiles]);
        setError("");
        setDownloadUrl("");
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleButtonClick = () => {
        fileInputRef.current.click();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (files.length < 2) {
            setError("Please select at least two PDF files to merge.");
            return;
        }
        setLoading(true);
        setError("");
        setDownloadUrl("");
        const formData = new FormData();
        files.forEach((file) => formData.append("pdfs", file));
        try {
            const response = await fetch("http://localhost:5000/api/merge", {
                method: "POST",
                body: formData,
            });
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "Merge failed");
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

    const handleRemove = (idx) => {
        setFiles(files => files.filter((_, i) => i !== idx));
        setThumbnails(thumbnails => thumbnails.filter((_, i) => i !== idx));
    };

    return {
        files,
        thumbnails,
        loading,
        error,
        downloadUrl,
        fileInputRef,
        handleFileChange,
        handleDrop,
        handleDragOver,
        handleButtonClick,
        handleSubmit,
        handleRemove,
    };
}
