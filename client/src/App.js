import React, { useState } from "react";
import axios from "axios";

const PRIMARY_COLOR = "#7a3576";

const menuItems = [
    { key: "dashboard", label: "Dashboard" }, // Dashboard on top
    { key: "ai_pdf", label: "PDF Assistant" },
    { key: "legal", label: "Legal Advisor" },
    { key: "seo", label: "SEO Assistant" }
];

function AiPdfFeature() {
    const [attachedFile, setAttachedFile] = useState(null);
    const [prompt, setPrompt] = useState("");
    const [response, setResponse] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);

    const promptExamples = [
        "Summarize this PDF for me",
        "Extract all dates from the document",
        "What is the main topic of this PDF?",
        "List all legal terms mentioned"
    ];

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setAttachedFile(e.target.files[0]);
            setResponse("");
            setPrompt("");
        }
    };

    const handlePromptChange = (e) => {
        setPrompt(e.target.value);
    };

    // Call backend API for real answer
    const handleAsk = async () => {
        if (!attachedFile || !prompt.trim()) return;
        setIsProcessing(true);
        setResponse("");
        try {
            const formData = new FormData();
            formData.append("file", attachedFile);
            formData.append("prompt", prompt);

            // Change the URL below to your backend endpoint
            const res = await axios.post("http://localhost:5000/api/ai-pdf", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });

            setResponse(res.data.answer || "No answer received.");
        } catch (err) {
            setResponse("Error: " + (err.response?.data?.error || err.message));
        }
        setIsProcessing(false);
    };

    return (
        <div style={{
            minHeight: "100vh",
            background: "#f5f5f7",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center"
        }}>
            <div style={{ maxWidth: 600, width: "100%", textAlign: "left" }}>
                <h1 style={{ fontWeight: 700, fontSize: 40, marginBottom: 0 }}>
                    Hi there, <span style={{ color: PRIMARY_COLOR }}></span>
                </h1>
                <h2 style={{ fontWeight: 700, fontSize: 32, margin: "8px 0 16px 0" }}>
                    What <span style={{ color: PRIMARY_COLOR }}>would you like to know?</span>
                </h2>
                <div style={{ color: "#888", marginBottom: 24 }}>
                    Use one of the most common prompts below or use your own to begin
                </div>
                <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
                    {promptExamples.map((text, idx) => (
                        <div
                            key={idx}
                            style={{
                                background: "#fff",
                                borderRadius: 12,
                                boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                                padding: "16px 20px",
                                minWidth: 180,
                                fontSize: 15,
                                cursor: attachedFile ? "pointer" : "not-allowed",
                                flex: "1 1 180px",
                                opacity: attachedFile ? 1 : 0.5
                            }}
                            onClick={() => attachedFile && setPrompt(text)}
                        >
                            {text}
                        </div>
                    ))}
                </div>
                <div style={{
                    background: "#f7f8fa",
                    borderRadius: 20,
                    boxShadow: "0 1px 8px rgba(0,0,0,0.03)",
                    padding: "18px 24px 18px 24px",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    minHeight: 64,
                    position: "relative"
                }}>
                    {/* DeepThink and Search buttons */}
                    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                        <input
                            placeholder="Ask your PDF anything..."
                            style={{
                                border: "none",
                                outline: "none",
                                fontSize: 18,
                                background: "transparent",
                                width: "100%",
                                marginBottom: 8,
                                fontFamily: "inherit"
                            }}
                            value={prompt}
                            onChange={handlePromptChange}
                        />
                    </div>
                    {/* Attachment icon */}
                    <label htmlFor="attachment-input" style={{
                        cursor: "pointer",
                        marginRight: 10,
                        display: "flex",
                        alignItems: "center"
                    }}>
                        <svg width="22" height="22" fill="none" stroke="#888" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M16.5 13.5L8.91 21.09a5 5 0 01-7.08-7.08l12-12a5 5 0 017.08 7.08l-9.5 9.5a3 3 0 01-4.24-4.24l8.5-8.5" />
                        </svg>
                        <input
                            type="file"
                            style={{ display: "none" }}
                            id="attachment-input"
                            accept="application/pdf"
                            onChange={handleFileChange}
                        />
                    </label>
                    {/* Send button */}
                    <button
                        onClick={handleAsk}
                        disabled={!attachedFile || !prompt.trim() || isProcessing}
                        style={{
                            background: "#e5e6eb",
                            color: "#7a3576",
                            border: "none",
                            borderRadius: "50%",
                            width: 36,
                            height: 36,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 20,
                            cursor: (!attachedFile || !prompt.trim() || isProcessing) ? "not-allowed" : "pointer",
                            opacity: (!attachedFile || !prompt.trim() || isProcessing) ? 0.6 : 1,
                            marginLeft: 4
                        }}
                    >
                        {isProcessing ? (
                            <span style={{ fontSize: 16 }}>...</span>
                        ) : (
                            <span>&#8594;</span>
                        )}
                    </button>
                </div>
                {/* Show attached file name if present */}
                {attachedFile && (
                    <div style={{ color: "#7a3576", fontSize: 14, marginTop: 8 }}>
                        Attached: {attachedFile.name}
                    </div>
                )}
                {/* Response */}
                {response && (
                    <div style={{
                        marginTop: 24,
                        background: "#f9f7fb",
                        borderRadius: 10,
                        padding: 18,
                        color: "#222",
                        fontSize: 16,
                        border: `1px solid ${PRIMARY_COLOR}22`
                    }}>
                        {typeof response === "string"
                            ? response
                            : response.answer || JSON.stringify(response)}
                    </div>
                )}
            </div>
        </div>
    );
}

const App = () => {
    const [selected, setSelected] = useState("ai_pdf");

    return (
        <div style={{
            display: "flex",
            height: "100vh",
            background: "#f5f5f7"
        }}>
            {/* Sidebar */}
            <div style={{
                width: 240,
                background: PRIMARY_COLOR,
                color: "#fff",
                display: "flex",
                flexDirection: "column",
                padding: "24px 0",
                borderTopLeftRadius: 16,
                borderBottomLeftRadius: 16,
                boxShadow: "2px 0 8px rgba(0,0,0,0.04)"
            }}>
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    marginBottom: 32
                }}>
                    <img
                        src="/handlers_logo.png"
                        alt="Handlers Logo"
                        style={{ width: 56, height: 56, marginBottom: 10, borderRadius: "50%", background: "#fff" }}
                    />
                    <div style={{
                        fontWeight: 700,
                        fontSize: 22,
                        textAlign: "center",
                        fontFamily: "serif",
                        borderTopLeftRadius: 16,
                        background: PRIMARY_COLOR,
                        padding: "0 0 8px 0"
                    }}>
                        Handlers
                    </div>
                </div>
                {menuItems.map(item => (
                    <div
                        key={item.key}
                        onClick={() => setSelected(item.key)}
                        style={{
                            padding: "14px 32px",
                            cursor: "pointer",
                            background: selected === item.key ? "#fff" : "transparent",
                            color: selected === item.key ? PRIMARY_COLOR : "#fff",
                            fontWeight: selected === item.key ? 700 : 400,
                            borderRadius: selected === item.key ? "0 24px 24px 0" : 0,
                            marginBottom: 4,
                            transition: "all 0.2s"
                        }}
                    >
                        {item.label}
                    </div>
                ))}
            </div>
            {/* Main Content */}
            <div style={{ flex: 1, overflow: "auto" }}>
                {selected === "ai_pdf" && <AiPdfFeature />}
                {/* You can add more feature components for other menus here */}
                {selected === "dashboard" && (
                    <div style={{ padding: 40 }}>
                        <h1 style={{ color: PRIMARY_COLOR, textAlign: "center" }}>Dashboard</h1>
                        <div style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 32,
                            justifyContent: "center",
                            marginTop: 40
                        }}>
                            {menuItems.filter(item => item.key !== "dashboard").map((item, idx) => (
                                <div
                                    key={item.key}
                                    onClick={() => setSelected(item.key)}
                                    style={{
                                        background: "#fff",
                                        borderRadius: 18,
                                        boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
                                        padding: "32px 36px",
                                        minWidth: 210,
                                        minHeight: 120,
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        cursor: "pointer",
                                        border: `2px solid ${PRIMARY_COLOR}22`,
                                        transition: "box-shadow 0.2s, border 0.2s",
                                        fontSize: 20,
                                        fontWeight: 600,
                                        color: PRIMARY_COLOR,
                                        position: "relative"
                                    }}
                                >
                                    {/* Icon circle placeholder */}
                                    <div style={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: "50%",
                                        background: "#f5f5f7",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        marginBottom: 18,
                                        fontSize: 28,
                                        color: "#bbb"
                                    }}>
                                        {/* Use first letter as icon placeholder */}
                                        <span>{item.label[0]}</span>
                                    </div>
                                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>
                                        {item.label}
                                    </div>
                                    {/* Removed subtitle (item.key) */}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default App;