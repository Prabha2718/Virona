import React, { useCallback, useState } from 'react';

/* SVG icons for the drop zone */
const UploadIcon = (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);
const SparkleIcon = (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74L12 2z" />
    <path d="M19 15l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" opacity=".6" />
  </svg>
);

export default function DropZone({ multiple = false, accept = '.pdf', onFiles, label }) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) onFiles(multiple ? files : [files[0]]);
  }, [multiple, onFiles]);

  const handleInput = (e) => {
    const files = Array.from(e.target.files);
    if (files.length) onFiles(multiple ? files : [files[0]]);
  };

  return (
    <label
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        borderRadius: 20,
        padding: '52px 32px',
        minHeight: 210,
        cursor: 'pointer',
        gap: 14,
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all .2s ease',
        /* Glass — light on lavender */
        background: dragging
          ? 'rgba(124,111,255,0.10)'
          : 'rgba(255,255,255,0.50)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: `2px dashed ${dragging ? 'rgba(124,111,255,0.60)' : 'rgba(200,190,240,0.50)'}`,
        boxShadow: dragging
          ? '0 0 0 4px rgba(124,111,255,0.10), 0 8px 32px rgba(124,111,255,0.12)'
          : '0 4px 24px rgba(124,111,255,0.04)',
      }}
    >
      {/* Subtle glow when dragging */}
      {dragging && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at center, rgba(124,111,255,0.10) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
      )}

      {/* Icon */}
      <div style={{
        width: 64, height: 64, borderRadius: 18,
        background: dragging
          ? 'linear-gradient(135deg, #7c6fff 0%, #a78bfa 100%)'
          : 'rgba(124,111,255,0.08)',
        border: '1px solid rgba(200,190,240,0.35)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: dragging ? '#fff' : '#7c6fff',
        boxShadow: dragging ? '0 8px 24px rgba(124,111,255,0.25)' : 'none',
        transition: 'all .2s ease',
      }}>
        {dragging ? SparkleIcon : UploadIcon}
      </div>

      <div style={{ fontWeight: 700, fontSize: 16, color: dragging ? '#5a4fdb' : '#1e1b3a' }}>
        {dragging ? 'Drop to upload!' : (label || 'Drop your PDF here')}
      </div>

      <div style={{ fontSize: 13, color: '#7a7494' }}>
        or{' '}
        <span style={{
          color: '#7c6fff', fontWeight: 600,
          background: 'linear-gradient(90deg, #7c6fff, #a78bfa)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          click to browse
        </span>
      </div>

      <input type="file" accept={accept} multiple={multiple} onChange={handleInput} style={{ display: 'none' }} />
    </label>
  );
}
