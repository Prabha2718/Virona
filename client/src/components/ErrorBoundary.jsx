import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({ error, errorInfo });
        // Optionally log error to an external service
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: 32, color: '#b91c1c', background: '#fef2f2', borderRadius: 12, margin: 32 }}>
                    <h2>Something went wrong.</h2>
                    <pre style={{ whiteSpace: 'pre-wrap', color: '#991b1b' }}>{this.state.error && this.state.error.toString()}</pre>
                    {this.state.errorInfo && <details style={{ color: '#991b1b' }}>
                        <summary>Stack Trace</summary>
                        <pre>{this.state.errorInfo.componentStack}</pre>
                    </details>}
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
