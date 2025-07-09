import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AccountSidebar = ({
    isOpen,
    onClose,
    onNavigateToAssistant, // Function to navigate to PDF assistant
    user: initialUser = null
}) => {
    const [user, setUser] = useState(initialUser);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch account data from backend API
    useEffect(() => {
        if (isOpen && !user) {
            fetchAccountData();
        }
    }, [isOpen]);

    const fetchAccountData = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await axios.get('/api/account-info');
            setUser(response.data);
        } catch (err) {
            console.error('Failed to fetch account data:', err);
            setError('Failed to load account information');
            // Fallback to default user data
            setUser({
                name: 'John Doe',
                email: 'john.doe@example.com',
                lastLogin: '2025-07-09 10:30 AM',
                profilePicture: null,
                plan: 'Pro',
                totalPDFs: 34,
                summariesGenerated: 234,
                quota: 100,
                nextRenewal: '2025-08-09',
                recentFiles: [
                    { id: 1, name: 'Contract_Review.pdf', uploadDate: '2025-07-08', size: '2.4 MB', filename: 'contract_review.pdf' },
                    { id: 2, name: 'Financial_Report.pdf', uploadDate: '2025-07-07', size: '1.8 MB', filename: 'financial_report.pdf' },
                    { id: 3, name: 'Legal_Agreement.pdf', uploadDate: '2025-07-06', size: '3.2 MB', filename: 'legal_agreement.pdf' },
                    { id: 4, name: 'Business_Plan.pdf', uploadDate: '2025-07-05', size: '5.1 MB', filename: 'business_plan.pdf' },
                    { id: 5, name: 'Research_Paper.pdf', uploadDate: '2025-07-04', size: '4.3 MB', filename: 'research_paper.pdf' }
                ],
                integrations: {
                    googleDrive: true,
                    dropbox: false,
                    oneDrive: false
                }
            });
        } finally {
            setLoading(false);
        }
    };

    // Handle file actions
    const handleViewFile = (file) => {
        // Open file in a new tab or route to PDF viewer
        window.open(`/pdf-viewer/${file.filename}`, '_blank');
    };

    const handleSummaryFile = (file) => {
        // Navigate to Assistant page with selected file
        if (onNavigateToAssistant) {
            onNavigateToAssistant(file.filename);
        }
        onClose();
    };

    const handleDownloadFile = async (file) => {
        try {
            const response = await axios.get(`/api/download-file/${file.filename}`, {
                responseType: 'blob'
            });

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', file.name);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Failed to download file:', err);
            alert('Failed to download file. Please try again.');
        }
    };

    const handleDeleteFile = async (file) => {
        if (window.confirm(`Are you sure you want to delete "${file.name}"?`)) {
            try {
                await axios.delete(`/api/delete-file/${file.filename}`);

                // Update local state
                setUser(prevUser => ({
                    ...prevUser,
                    recentFiles: prevUser.recentFiles.filter(f => f.id !== file.id),
                    totalPDFs: prevUser.totalPDFs - 1
                }));

                alert('File deleted successfully');
            } catch (err) {
                console.error('Failed to delete file:', err);
                alert('Failed to delete file. Please try again.');
            }
        }
    };

    if (!isOpen) return null;

    if (loading) {
        return (
            <>
                {/* Backdrop */}
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0, 0, 0, 0.5)',
                        backdropFilter: 'blur(4px)',
                        zIndex: 1000,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}
                    onClick={onClose}
                >
                    <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        padding: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
                    }}>
                        <div style={{
                            width: 32,
                            height: 32,
                            border: '3px solid #f3f4f6',
                            borderTop: '3px solid #667eea',
                            borderRadius: '50%',
                            animation: 'spin 1s linear infinite'
                        }}></div>
                        <span style={{ fontSize: 16, fontWeight: 600, color: '#374151' }}>Loading account data...</span>
                    </div>
                </div>
            </>
        );
    }

    const usagePercentage = user ? (user.totalPDFs / user.quota) * 100 : 0;

    return (
        <>
            <style>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
            {/* Backdrop */}
            <div
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.5)',
                    backdropFilter: 'blur(4px)',
                    zIndex: 1000,
                    display: 'flex',
                    justifyContent: 'flex-end'
                }}
                onClick={onClose}
            >
                {/* Account Sidebar */}
                <div
                    style={{
                        width: '480px',
                        height: '100vh',
                        background: 'rgba(255, 255, 255, 0.98)',
                        backdropFilter: 'blur(20px)',
                        borderLeft: '1px solid rgba(102, 126, 234, 0.2)',
                        boxShadow: '-20px 0 40px rgba(0, 0, 0, 0.15)',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column'
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        padding: '24px 28px',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.2)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                <div style={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: '50%',
                                    background: 'rgba(255, 255, 255, 0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#fff',
                                    fontSize: 20,
                                    fontWeight: 700,
                                    border: '2px solid rgba(255, 255, 255, 0.3)'
                                }}>
                                    <svg style={{ width: 24, height: 24 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 style={{ color: '#fff', fontSize: 24, fontWeight: 700, margin: 0 }}>Account</h2>
                                    <p style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: 14, margin: 0, fontWeight: 500 }}>Manage your profile and settings</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.2)',
                                    border: '1px solid rgba(255, 255, 255, 0.3)',
                                    borderRadius: '8px',
                                    color: '#fff',
                                    cursor: 'pointer',
                                    padding: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <svg style={{ width: 20, height: 20 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, padding: '28px' }}>

                        {/* Profile Summary */}
                        <div style={{
                            background: 'rgba(102, 126, 234, 0.05)',
                            borderRadius: '16px',
                            padding: '24px',
                            marginBottom: '24px',
                            border: '1px solid rgba(102, 126, 234, 0.1)'
                        }}>
                            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1f2937', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#667eea' }}></div>
                                Profile Summary
                            </h3>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20 }}>
                                <div style={{
                                    width: 72,
                                    height: 72,
                                    borderRadius: '50%',
                                    background: user.profilePicture ? `url(${user.profilePicture})` : 'linear-gradient(135deg, #667eea, #764ba2)',
                                    backgroundSize: 'cover',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#fff',
                                    fontSize: 24,
                                    fontWeight: 700,
                                    border: '3px solid rgba(102, 126, 234, 0.2)'
                                }}>
                                    {!user.profilePicture && user.name.charAt(0)}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 20, fontWeight: 700, color: '#1f2937', marginBottom: 4 }}>
                                        {user.name}
                                    </div>
                                    <div style={{ fontSize: 14, color: '#6b7280', marginBottom: 2 }}>
                                        {user.email}
                                    </div>
                                    <div style={{ fontSize: 12, color: '#9ca3af' }}>
                                        Last login: {user.lastLogin}
                                    </div>
                                </div>
                            </div>

                            <button style={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '10px',
                                padding: '12px 20px',
                                fontSize: 14,
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
                            }}>
                                <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                </svg>
                                Change Password
                            </button>
                        </div>

                        {/* Plan & Usage Stats */}
                        <div style={{
                            background: 'rgba(16, 185, 129, 0.05)',
                            borderRadius: '16px',
                            padding: '24px',
                            marginBottom: '24px',
                            border: '1px solid rgba(16, 185, 129, 0.1)'
                        }}>
                            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1f2937', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }}></div>
                                Plan & Usage
                            </h3>

                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                                <div>
                                    <div style={{ fontSize: 24, fontWeight: 700, color: '#10b981' }}>{user.plan}</div>
                                    <div style={{ fontSize: 12, color: '#6b7280' }}>Current Plan</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: 16, fontWeight: 600, color: '#1f2937' }}>{user.summariesGenerated}</div>
                                    <div style={{ fontSize: 12, color: '#6b7280' }}>Summaries Generated</div>
                                </div>
                            </div>

                            {/* Enhanced Progress Bar */}
                            <div style={{ marginBottom: 16 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                    <span style={{ fontSize: 14, fontWeight: 600, color: '#1f2937' }}>PDF Upload Quota</span>
                                    <span style={{
                                        fontSize: 14,
                                        fontWeight: 700,
                                        color: usagePercentage > 90 ? '#ef4444' : usagePercentage > 70 ? '#f59e0b' : '#10b981'
                                    }}>
                                        {user.totalPDFs}/{user.quota}
                                    </span>
                                </div>

                                {/* Progress Bar Container */}
                                <div style={{
                                    width: '100%',
                                    height: 12,
                                    background: 'rgba(229, 231, 235, 0.5)',
                                    borderRadius: 8,
                                    overflow: 'hidden',
                                    position: 'relative',
                                    boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.06)'
                                }}>
                                    {/* Progress Fill */}
                                    <div style={{
                                        width: `${Math.min(usagePercentage, 100)}%`,
                                        height: '100%',
                                        background: usagePercentage > 90
                                            ? 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)'
                                            : usagePercentage > 70
                                                ? 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)'
                                                : 'linear-gradient(90deg, #10b981 0%, #059669 100%)',
                                        borderRadius: 8,
                                        transition: 'width 0.3s ease, background 0.3s ease',
                                        position: 'relative',
                                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                                    }}>
                                        {/* Progress Glow Effect */}
                                        <div style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            height: '50%',
                                            background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, transparent 100%)',
                                            borderRadius: '8px 8px 0 0'
                                        }}></div>
                                    </div>
                                </div>

                                <div style={{
                                    fontSize: 12,
                                    color: usagePercentage > 90 ? '#ef4444' : '#6b7280',
                                    marginTop: 6,
                                    fontWeight: usagePercentage > 90 ? 600 : 400
                                }}>
                                    {usagePercentage.toFixed(1)}% of quota used
                                    {usagePercentage > 90 && (
                                        <span style={{ marginLeft: 8, color: '#ef4444', fontWeight: 600 }}>
                                            ⚠️ Quota almost full
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Recent Files */}
                        <div style={{
                            background: 'rgba(139, 92, 246, 0.05)',
                            borderRadius: '16px',
                            padding: '24px',
                            marginBottom: '24px',
                            border: '1px solid rgba(139, 92, 246, 0.1)'
                        }}>
                            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1f2937', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#8b5cf6' }}></div>
                                Recent Files ({user.recentFiles?.length || 0})
                            </h3>

                            {user.recentFiles && user.recentFiles.length > 0 ? (
                                <div style={{ border: '1px solid rgba(139, 92, 246, 0.1)', borderRadius: '12px', overflow: 'hidden' }}>
                                    {user.recentFiles.map((file, index) => (
                                        <div key={file.id} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '14px 16px',
                                            borderBottom: index < user.recentFiles.length - 1 ? '1px solid rgba(139, 92, 246, 0.1)' : 'none',
                                            background: index % 2 === 0 ? 'rgba(139, 92, 246, 0.02)' : 'transparent',
                                            transition: 'background-color 0.2s ease'
                                        }}>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{
                                                    fontSize: 14,
                                                    fontWeight: 600,
                                                    color: '#1f2937',
                                                    marginBottom: 4,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}>
                                                    📄 {file.name}
                                                </div>
                                                <div style={{ fontSize: 12, color: '#6b7280' }}>
                                                    {file.uploadDate} • {file.size}
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: 6, marginLeft: 12, flexShrink: 0 }}>
                                                {/* View Button */}
                                                <button
                                                    onClick={() => handleViewFile(file)}
                                                    style={{
                                                        background: 'rgba(139, 92, 246, 0.1)',
                                                        border: '1px solid rgba(139, 92, 246, 0.2)',
                                                        borderRadius: '6px',
                                                        padding: '6px 10px',
                                                        cursor: 'pointer',
                                                        fontSize: 11,
                                                        fontWeight: 600,
                                                        color: '#8b5cf6',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 4,
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.target.style.background = 'rgba(139, 92, 246, 0.2)';
                                                        e.target.style.transform = 'translateY(-1px)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.target.style.background = 'rgba(139, 92, 246, 0.1)';
                                                        e.target.style.transform = 'translateY(0)';
                                                    }}
                                                    title="Open PDF viewer"
                                                >
                                                    <svg style={{ width: 12, height: 12 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                    View
                                                </button>

                                                {/* Summary Button */}
                                                <button
                                                    onClick={() => handleSummaryFile(file)}
                                                    style={{
                                                        background: 'rgba(16, 185, 129, 0.1)',
                                                        border: '1px solid rgba(16, 185, 129, 0.2)',
                                                        borderRadius: '6px',
                                                        padding: '6px 10px',
                                                        cursor: 'pointer',
                                                        fontSize: 11,
                                                        fontWeight: 600,
                                                        color: '#10b981',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 4,
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.target.style.background = 'rgba(16, 185, 129, 0.2)';
                                                        e.target.style.transform = 'translateY(-1px)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.target.style.background = 'rgba(16, 185, 129, 0.1)';
                                                        e.target.style.transform = 'translateY(0)';
                                                    }}
                                                    title="Generate AI summary"
                                                >
                                                    <svg style={{ width: 12, height: 12 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                    Summary
                                                </button>

                                                {/* Download Button */}
                                                <button
                                                    onClick={() => handleDownloadFile(file)}
                                                    style={{
                                                        background: 'rgba(59, 130, 246, 0.1)',
                                                        border: '1px solid rgba(59, 130, 246, 0.2)',
                                                        borderRadius: '6px',
                                                        padding: '6px 10px',
                                                        cursor: 'pointer',
                                                        fontSize: 11,
                                                        fontWeight: 600,
                                                        color: '#3b82f6',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 4,
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.target.style.background = 'rgba(59, 130, 246, 0.2)';
                                                        e.target.style.transform = 'translateY(-1px)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.target.style.background = 'rgba(59, 130, 246, 0.1)';
                                                        e.target.style.transform = 'translateY(0)';
                                                    }}
                                                    title="Download file"
                                                >
                                                    <svg style={{ width: 12, height: 12 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                    Download
                                                </button>

                                                {/* Delete Button */}
                                                <button
                                                    onClick={() => handleDeleteFile(file)}
                                                    style={{
                                                        background: 'rgba(239, 68, 68, 0.1)',
                                                        border: '1px solid rgba(239, 68, 68, 0.2)',
                                                        borderRadius: '6px',
                                                        padding: '6px',
                                                        cursor: 'pointer',
                                                        color: '#ef4444',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.target.style.background = 'rgba(239, 68, 68, 0.2)';
                                                        e.target.style.transform = 'translateY(-1px)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.target.style.background = 'rgba(239, 68, 68, 0.1)';
                                                        e.target.style.transform = 'translateY(0)';
                                                    }}
                                                    title="Delete file"
                                                >
                                                    <svg style={{ width: 12, height: 12 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{
                                    textAlign: 'center',
                                    padding: '32px 16px',
                                    color: '#6b7280',
                                    fontSize: 14
                                }}>
                                    <div style={{ fontSize: 48, marginBottom: 16 }}>📄</div>
                                    <div style={{ fontWeight: 600, marginBottom: 8 }}>No files uploaded yet</div>
                                    <div>Upload your first PDF to get started with AI analysis</div>
                                </div>
                            )}
                        </div>

                        {/* Billing & Subscription */}
                        <div style={{
                            background: 'rgba(245, 158, 11, 0.05)',
                            borderRadius: '16px',
                            padding: '24px',
                            marginBottom: '24px',
                            border: '1px solid rgba(245, 158, 11, 0.1)'
                        }}>
                            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1f2937', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#f59e0b' }}></div>
                                Billing & Subscription
                            </h3>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                <div>
                                    <div style={{ fontSize: 16, fontWeight: 600, color: '#1f2937' }}>{user.plan} Plan</div>
                                    <div style={{ fontSize: 12, color: '#6b7280' }}>Next renewal: {user.nextRenewal}</div>
                                </div>
                                <div style={{ fontSize: 20, fontWeight: 700, color: '#f59e0b' }}>$19/mo</div>
                            </div>

                            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                                <button style={{
                                    flex: 1,
                                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: '10px',
                                    padding: '12px 16px',
                                    fontSize: 14,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
                                }}>
                                    Upgrade Plan
                                </button>
                                <button style={{
                                    flex: 1,
                                    background: 'rgba(245, 158, 11, 0.1)',
                                    color: '#f59e0b',
                                    border: '1px solid rgba(245, 158, 11, 0.2)',
                                    borderRadius: '10px',
                                    padding: '12px 16px',
                                    fontSize: 14,
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}>
                                    Cancel Plan
                                </button>
                            </div>

                            <button style={{
                                background: 'transparent',
                                color: '#f59e0b',
                                border: 'none',
                                fontSize: 13,
                                fontWeight: 600,
                                cursor: 'pointer',
                                textDecoration: 'underline'
                            }}>
                                Download Past Invoices
                            </button>
                        </div>

                        {/* Integrations */}
                        <div style={{
                            background: 'rgba(59, 130, 246, 0.05)',
                            borderRadius: '16px',
                            padding: '24px',
                            marginBottom: '24px',
                            border: '1px solid rgba(59, 130, 246, 0.1)'
                        }}>
                            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1f2937', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#3b82f6' }}></div>
                                Integrations
                            </h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {[
                                    { name: 'Google Drive', connected: user.integrations.googleDrive, icon: '📁' },
                                    { name: 'Dropbox', connected: user.integrations.dropbox, icon: '📦' },
                                    { name: 'OneDrive', connected: user.integrations.oneDrive, icon: '☁️' }
                                ].map((integration) => (
                                    <div key={integration.name} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '12px 16px',
                                        background: 'rgba(59, 130, 246, 0.02)',
                                        border: '1px solid rgba(59, 130, 246, 0.1)',
                                        borderRadius: '10px'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <span style={{ fontSize: 20 }}>{integration.icon}</span>
                                            <div>
                                                <div style={{ fontSize: 14, fontWeight: 600, color: '#1f2937' }}>
                                                    {integration.name}
                                                </div>
                                                <div style={{ fontSize: 12, color: integration.connected ? '#10b981' : '#6b7280' }}>
                                                    {integration.connected ? 'Connected' : 'Not connected'}
                                                </div>
                                            </div>
                                        </div>
                                        <button style={{
                                            background: integration.connected ? '#10b981' : '#3b82f6',
                                            color: '#fff',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '8px 12px',
                                            fontSize: 12,
                                            fontWeight: 600,
                                            cursor: 'pointer'
                                        }}>
                                            {integration.connected ? 'Disconnect' : 'Connect'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Delete Account Section */}
                        <div style={{
                            background: 'rgba(239, 68, 68, 0.05)',
                            borderRadius: '16px',
                            padding: '24px',
                            border: '1px solid rgba(239, 68, 68, 0.2)'
                        }}>
                            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#ef4444', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ef4444' }}></div>
                                Danger Zone
                            </h3>
                            <p style={{ fontSize: 14, color: '#6b7280', margin: '0 0 16px 0', lineHeight: 1.5 }}>
                                Once you delete your account, there is no going back. Please be certain.
                            </p>
                            <button
                                onClick={() => setShowDeleteConfirm(true)}
                                style={{
                                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: '10px',
                                    padding: '12px 20px',
                                    fontSize: 14,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
                                }}
                            >
                                <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                </svg>
                                Delete Account
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1100
                }}>
                    <div style={{
                        background: '#fff',
                        borderRadius: '16px',
                        padding: '32px',
                        maxWidth: '400px',
                        width: '90%',
                        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)'
                    }}>
                        <div style={{ textAlign: 'center', marginBottom: 24 }}>
                            <div style={{
                                width: 64,
                                height: 64,
                                borderRadius: '50%',
                                background: 'rgba(239, 68, 68, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 16px'
                            }}>
                                <svg style={{ width: 32, height: 32, color: '#ef4444' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                </svg>
                            </div>
                            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#1f2937', margin: '0 0 8px 0' }}>
                                Delete Account
                            </h3>
                            <p style={{ fontSize: 14, color: '#6b7280', margin: 0, lineHeight: 1.5 }}>
                                Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: 12 }}>
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                style={{
                                    flex: 1,
                                    background: 'rgba(107, 114, 128, 0.1)',
                                    color: '#6b7280',
                                    border: '1px solid rgba(107, 114, 128, 0.2)',
                                    borderRadius: '10px',
                                    padding: '12px 16px',
                                    fontSize: 14,
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                            <button style={{
                                flex: 1,
                                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '10px',
                                padding: '12px 16px',
                                fontSize: 14,
                                fontWeight: 600,
                                cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
                            }}>
                                Delete Account
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default AccountSidebar;
