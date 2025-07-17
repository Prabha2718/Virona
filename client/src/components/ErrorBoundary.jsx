import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null
        };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
        this.setState({
            error,
            errorInfo
        });
    }

    handleRetry = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null
        });
    };

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '60px 40px',
                    color: '#ef4444',
                    textAlign: 'center',
                    background: '#fff',
                    borderRadius: '12px',
                    border: '2px solid #fecaca',
                    margin: '20px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
                    minHeight: '300px'
                }}>
                    <div style={{
                        width: 80,
                        height: 80,
                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                        borderRadius: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 24,
                        boxShadow: '0 8px 25px rgba(239, 68, 68, 0.3)'
                    }}>
                        <svg style={{ width: 40, height: 40, color: '#fff' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.992-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#374151', marginBottom: 8 }}>
                        Something went wrong
                    </div>
                    <div style={{ fontSize: 16, color: '#6b7280', marginBottom: 24, lineHeight: 1.5 }}>
                        The PDF viewer encountered an unexpected error
                    </div>
                    <button
                        onClick={this.handleRetry}
                        style={{
                            padding: '12px 24px',
                            background: '#667eea',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '600',
                            transition: 'all 0.2s ease',
                            boxShadow: '0 2px 4px rgba(102, 126, 234, 0.3)'
                        }}
                        onMouseOver={(e) => {
                            e.target.style.background = '#5a67d8';
                            e.target.style.transform = 'translateY(-1px)';
                        }}
                        onMouseOut={(e) => {
                            e.target.style.background = '#667eea';
                            e.target.style.transform = 'translateY(0)';
                        }}
                    >
                        Try Again
                    </button>
                    {process.env.NODE_ENV === 'development' && (
                        <details style={{ marginTop: 24, textAlign: 'left', fontSize: 12, color: '#6b7280' }}>
                            <summary style={{ cursor: 'pointer', marginBottom: 8 }}>Error Details</summary>
                            <pre style={{
                                background: '#f9fafb',
                                padding: 12,
                                borderRadius: 6,
                                overflow: 'auto',
                                border: '1px solid #e5e7eb',
                                whiteSpace: 'pre-wrap'
                            }}>
                                {this.state.error && this.state.error.toString()}
                                {this.state.errorInfo && this.state.errorInfo.componentStack}
                            </pre>
                        </details>
                    )}
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
