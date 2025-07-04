import React, { useState, useEffect } from 'react';
import axios from 'axios';

const InitialAnalysis = ({ filename }) => {
    const [analysis, setAnalysis] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (filename) {
            generateInitialAnalysis();
        }
    }, [filename]);

    const generateInitialAnalysis = async () => {
        setIsLoading(true);
        setError('');

        try {
            const response = await axios.post('http://localhost:8000/pdf/chat', {
                filename: filename,
                question: `As a professional document analyst from Handlers AI, provide a comprehensive initial analysis of this document. Structure your response with the following sections:

🔍 DOCUMENT OVERVIEW
- Document type and primary purpose
- Total pages and estimated reading time
- Overall document quality and legibility

📋 KEY INFORMATION EXTRACTION
- Important dates, deadlines, and time-sensitive information
- Names, organizations, and contact details
- Financial figures, amounts, and monetary values
- Critical numbers, percentages, and statistics

⚡ EXECUTIVE SUMMARY
- Main points and key takeaways (3-5 bullet points)
- Document's primary message or purpose
- Target audience and intended use

🎯 CRITICAL FINDINGS
- Most important information requiring attention
- Action items or next steps mentioned
- Requirements, obligations, or commitments

📊 DOCUMENT STRUCTURE
- How the document is organized
- Main sections and their purposes
- Any appendices, attachments, or references

Format your response professionally with clear headings and bullet points. Focus on actionable insights and practical information that would be most valuable to someone reviewing this document.`
            });

            if (response.data && response.data.answer) {
                setAnalysis(response.data.answer);
            } else {
                setError('No analysis generated');
            }
        } catch (err) {
            console.error('Error generating initial analysis:', err);
            setError('Failed to generate analysis. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 16, marginTop: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#8b5cf6', animation: 'pulse 1.5s ease-in-out infinite' }}></div>
                    <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#8b5cf6', animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.1s' }}></div>
                    <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#8b5cf6', animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.2s' }}></div>
                    <span style={{ fontSize: 14, color: '#6b7280', marginLeft: 8 }}>Analyzing document...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ background: '#fee2e2', border: '1px solid #fecaca', borderRadius: 8, padding: 16, marginTop: 12 }}>
                <div style={{ fontSize: 14, color: '#dc2626', fontWeight: 600 }}>Analysis Error</div>
                <div style={{ fontSize: 13, color: '#7f1d1d', marginTop: 4 }}>{error}</div>
                <button
                    onClick={generateInitialAnalysis}
                    style={{
                        marginTop: 8,
                        padding: '4px 8px',
                        background: '#dc2626',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        fontSize: 12,
                        cursor: 'pointer'
                    }}
                >
                    Retry Analysis
                </button>
            </div>
        );
    }

    // Format the analysis text with proper styling
    const formatAnalysis = (text) => {
        // Split by lines and identify headings (lines that end with : or start with numbers/emojis)
        const lines = text.split('\n').filter(line => line.trim());
        const formattedContent = [];

        lines.forEach((line, index) => {
            const trimmedLine = line.trim();

            if (trimmedLine.match(/^[🔍📋⚡🎯📊]/)) {
                // Emoji section headings
                formattedContent.push(
                    <div key={index} style={{ fontWeight: 700, color: '#1e293b', marginTop: index > 0 ? 20 : 0, marginBottom: 12, fontSize: 15, padding: '8px 12px', background: '#f1f5f9', borderRadius: 6, borderLeft: '4px solid #3b82f6' }}>
                        {trimmedLine}
                    </div>
                );
            } else if (trimmedLine.match(/^\d+\./)) {
                // Numbered headings
                formattedContent.push(
                    <div key={index} style={{ fontWeight: 600, color: '#334155', marginTop: index > 0 ? 16 : 0, marginBottom: 8, fontSize: 14 }}>
                        {trimmedLine}
                    </div>
                );
            } else if (trimmedLine.endsWith(':') && trimmedLine.length < 50) {
                // Sub-headings
                formattedContent.push(
                    <div key={index} style={{ fontWeight: 600, color: '#475569', marginTop: 12, marginBottom: 6, fontSize: 13 }}>
                        {trimmedLine}
                    </div>
                );
            } else if (trimmedLine.startsWith('-') || trimmedLine.startsWith('•')) {
                // Bullet points
                formattedContent.push(
                    <div key={index} style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, marginLeft: 16, marginBottom: 4, position: 'relative' }}>
                        <span style={{ position: 'absolute', left: -16, color: '#3b82f6', fontWeight: 600 }}>•</span>
                        {trimmedLine.substring(1).trim()}
                    </div>
                );
            } else if (trimmedLine.length > 0) {
                // Regular content
                formattedContent.push(
                    <div key={index} style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, marginBottom: 8 }}>
                        {trimmedLine}
                    </div>
                );
            }
        });

        return formattedContent;
    };

    return (
        <div style={{ background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, marginTop: 12, boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1a237e, #3f51b5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontSize: 12, fontWeight: 700 }}>
                    H
                </div>
                <span style={{ background: 'linear-gradient(135deg, #1a237e, #3f51b5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                    Handlers AI Document Analysis
                </span>
                <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right, #e2e8f0, transparent)' }}></div>
            </div>
            <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: 8 }}>
                {formatAnalysis(analysis)}
            </div>
            <div style={{ marginTop: 16, padding: '8px 12px', background: 'rgba(26, 35, 126, 0.05)', borderRadius: 6, fontSize: 11, color: '#64748b', fontStyle: 'italic', textAlign: 'center' }}>
                Analysis powered by Handlers AI • DeepSeek Integration
            </div>
        </div>
    );
};

export default InitialAnalysis;
