import React from "react";
import { useMerge } from "../hooks/useMerge";

export default function Merge() {
    const {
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
    } = useMerge();

    // If merged, use a two-column layout
    const showPreview = !!downloadUrl;

    return (
        <div
            style={{
                minHeight: '100vh',
                background: '#f6f7fa',
                display: 'flex',
                flexDirection: showPreview ? 'row' : 'column',
                alignItems: showPreview ? 'flex-start' : 'center',
                justifyContent: 'center',
                padding: 0,
                margin: 0,
            }}
        >
            <div
                style={{
                    width: showPreview ? 500 : '100%',
                    maxWidth: 700,
                    background: '#fff',
                    borderRadius: 16,
                    boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
                    padding: '2.5rem 2rem 2rem 2rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    position: 'relative',
                    marginRight: showPreview ? 32 : 0,
                }}
            >
                <h1 style={{ color: '#222', fontWeight: 700, fontSize: '2.1rem', marginBottom: 8, textAlign: 'center' }}>Merge PDF - Combine PDFs online</h1>
                <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    style={{
                        border: '2px dashed #b0b0b0',
                        borderRadius: 12,
                        background: '#fafbfc',
                        width: '100%',
                        minHeight: 180,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '1.5rem 0 1.5rem 0',
                        position: 'relative',
                        transition: 'border 0.2s',
                    }}
                >
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect width="64" height="64" rx="12" fill="#e3eafc" />
                            <path d="M32 18v20M32 38l-6-6m6 6l6-6" stroke="#1976d2" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                            <rect x="20" y="44" width="24" height="2.5" rx="1.25" fill="#1976d2" />
                        </svg>
                        <div style={{ fontSize: 17, color: '#222', margin: '1rem 0 0.5rem 0', fontWeight: 500, textAlign: 'center' }}>
                            Combine PDF files with a simple drag and drop, or use the Select files button below.
                        </div>
                        <button
                            type="button"
                            onClick={handleButtonClick}
                            style={{
                                background: '#1565c0',
                                color: '#fff',
                                border: 'none',
                                borderRadius: 24,
                                width: 220,
                                height: 48,
                                fontSize: 20,
                                fontWeight: 600,
                                cursor: 'pointer',
                                marginTop: 18,
                                boxShadow: '0 2px 8px rgba(21,101,192,0.10)',
                                transition: 'background 0.2s',
                            }}
                        >
                            Select files
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/pdf"
                            multiple
                            style={{ display: 'none' }}
                            onChange={handleFileChange}
                        />
                    </div>
                    {files.length > 0 && (
                        <div style={{ width: '100%', marginTop: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center' }}>
                                {files.map((file, idx) => (
                                    <div key={idx} style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8, padding: 10, width: 140, textAlign: 'center', position: 'relative', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                                        {thumbnails[idx] ? (
                                            <img src={thumbnails[idx]} alt="PDF preview" style={{ width: 90, height: 120, objectFit: 'contain', borderRadius: 6, marginBottom: 6 }} />
                                        ) : (
                                            <div style={{ width: 90, height: 120, background: '#eee', borderRadius: 6, margin: '0 auto 6px auto', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>No Preview</div>
                                        )}
                                        <div style={{ fontSize: 13, color: '#333', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: 2 }}>{file.name}</div>
                                        <button onClick={() => handleRemove(idx)} style={{ position: 'absolute', top: 6, right: 6, background: '#e53935', color: '#fff', border: 'none', borderRadius: '50%', width: 22, height: 22, cursor: 'pointer', fontWeight: 700, fontSize: 14, lineHeight: '22px', padding: 0 }}>×</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                <form onSubmit={handleSubmit} style={{ width: '100%', marginTop: 8 }}>
                    <button
                        type="submit"
                        disabled={loading || files.length < 2}
                        style={{
                            width: '100%',
                            background: '#1976d2',
                            color: '#fff',
                            fontWeight: 600,
                            fontSize: '1.2rem',
                            border: 'none',
                            borderRadius: '12px',
                            padding: '1.1rem 0',
                            cursor: loading || files.length < 2 ? 'not-allowed' : 'pointer',
                            marginTop: '1.5rem',
                            opacity: loading || files.length < 2 ? 0.7 : 1,
                            outline: 'none',
                            boxShadow: '0 2px 8px rgba(25,118,210,0.10)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 10,
                        }}
                    >
                        {loading ? 'Merging...' : 'Merge PDF'}
                    </button>
                </form>
                {error && <p style={{ color: 'red', marginTop: '1rem' }}>{error}</p>}
                {downloadUrl && (
                    <div style={{ marginTop: '1.5rem', width: '100%' }}>
                        <a
                            href={downloadUrl}
                            download="merged.pdf"
                            style={{
                                background: '#43a047',
                                color: '#fff',
                                padding: '0.9rem 0',
                                borderRadius: '10px',
                                textDecoration: 'none',
                                fontWeight: 600,
                                fontSize: '1.1rem',
                                boxShadow: '0 2px 8px rgba(67,160,71,0.12)',
                                width: '100%',
                                display: 'block',
                                textAlign: 'center',
                            }}
                        >
                            Download Merged PDF
                        </a>
                    </div>
                )}
            </div>
            {showPreview && (
                <div
                    style={{
                        flex: 1,
                        minWidth: 350,
                        maxWidth: 600,
                        background: '#fff',
                        borderRadius: 16,
                        boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
                        padding: '2rem 1.5rem',
                        marginLeft: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        height: 'fit-content',
                    }}
                >
                    <h2 style={{ color: '#1976d2', fontWeight: 600, fontSize: '1.3rem', marginBottom: 16 }}>Preview Merged PDF</h2>
                    <iframe
                        src={downloadUrl}
                        title="Merged PDF Preview"
                        style={{ width: '100%', minHeight: 500, border: '1px solid #e0e0e0', borderRadius: 8 }}
                    />
                </div>
            )}
            {!showPreview && (
                <div style={{ marginTop: 18, color: '#888', fontSize: 13, textAlign: 'center', maxWidth: 600 }}>
                    Your files will be securely handled by the server and deleted unless you sign in to save them.<br />
                    By using this service, you agree to the website <a href="#" style={{ color: '#1976d2', textDecoration: 'underline' }}>Terms of Use</a> and <a href="#" style={{ color: '#1976d2', textDecoration: 'underline' }}>Privacy Policy</a>.
                </div>
            )}
        </div>
    );
}
