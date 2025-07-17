import React, { useState, useEffect } from 'react';

const PerformanceMonitor = ({ show }) => {
    const [metrics, setMetrics] = useState({
        uploadTime: 0,
        processingTime: 0,
        totalTime: 0,
        fileSize: 0,
        uploadSpeed: 0
    });

    const [isVisible, setIsVisible] = useState(show);

    useEffect(() => {
        setIsVisible(show);
    }, [show]);

    const updateMetrics = (newMetrics) => {
        setMetrics(prev => ({ ...prev, ...newMetrics }));
    };

    const formatTime = (ms) => {
        if (ms < 1000) return `${ms}ms`;
        return `${(ms / 1000).toFixed(1)}s`;
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return `${bytes}B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
    };

    const formatSpeed = (bytesPerSecond) => {
        if (bytesPerSecond < 1024) return `${bytesPerSecond}B/s`;
        if (bytesPerSecond < 1024 * 1024) return `${(bytesPerSecond / 1024).toFixed(1)}KB/s`;
        return `${(bytesPerSecond / (1024 * 1024)).toFixed(1)}MB/s`;
    };

    if (!isVisible) return null;

    return (
        <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: '#1f2937',
            color: 'white',
            padding: '16px',
            borderRadius: '8px',
            fontSize: '12px',
            fontFamily: 'monospace',
            minWidth: '200px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            zIndex: 1000
        }}>
            <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Performance Monitor</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div>Upload Time: {formatTime(metrics.uploadTime)}</div>
                <div>Processing Time: {formatTime(metrics.processingTime)}</div>
                <div>Total Time: {formatTime(metrics.totalTime)}</div>
                <div>File Size: {formatFileSize(metrics.fileSize)}</div>
                <div>Upload Speed: {formatSpeed(metrics.uploadSpeed)}</div>
            </div>
        </div>
    );
};

// Hook to use the performance monitor
export const usePerformanceMonitor = () => {
    const [startTime, setStartTime] = useState(null);
    const [uploadStartTime, setUploadStartTime] = useState(null);
    const [uploadEndTime, setUploadEndTime] = useState(null);
    const [metrics, setMetrics] = useState({});

    const startUpload = (fileSize) => {
        const now = Date.now();
        setStartTime(now);
        setUploadStartTime(now);
        setMetrics({ fileSize });
    };

    const uploadComplete = () => {
        const now = Date.now();
        setUploadEndTime(now);
        if (uploadStartTime) {
            const uploadTime = now - uploadStartTime;
            setMetrics(prev => ({
                ...prev,
                uploadTime,
                uploadSpeed: prev.fileSize / (uploadTime / 1000)
            }));
        }
    };

    const processingComplete = () => {
        const now = Date.now();
        if (uploadEndTime) {
            const processingTime = now - uploadEndTime;
            setMetrics(prev => ({
                ...prev,
                processingTime
            }));
        }
        if (startTime) {
            const totalTime = now - startTime;
            setMetrics(prev => ({
                ...prev,
                totalTime
            }));
        }
    };

    const reset = () => {
        setStartTime(null);
        setUploadStartTime(null);
        setUploadEndTime(null);
        setMetrics({});
    };

    return {
        metrics,
        startUpload,
        uploadComplete,
        processingComplete,
        reset
    };
};

export default PerformanceMonitor;
