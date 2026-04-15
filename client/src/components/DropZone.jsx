import React, { useCallback, useState } from 'react';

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
        /* Glass */
        background: dragging
          ? 'rgba(124,111,255,0.18)'
          : 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: `2px dashed ${dragging ? 'rgba(124,111,255,0.8)' : 'rgba(255,255,255,0.20)'}`,
        boxShadow: dragging
          ? '0 0 0 4px rgba(124,111,255,0.15), 0 8px 32px rgba(124,111,255,0.2)'
          : '0 4px 24px rgba(0,0,0,0.15)',
      }}
    >
      {/* Subtle glow when dragging */}
      {dragging && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at center, rgba(124,111,255,0.15) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
      )}

      {/* Icon */}
      <div style={{
        width: 64, height: 64, borderRadius: 18,
        background: dragging
          ? 'linear-gradient(135deg, #7c6fff 0%, #a78bfa 100%)'
          : 'rgba(255,255,255,0.10)',
        border: '1px solid rgba(255,255,255,0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 28,
        boxShadow: dragging ? '0 8px 24px rgba(124,111,255,0.4)' : 'none',
        transition: 'all .2s ease',
      }}>
        {dragging ? '✨' : '📂'}
      </div>

      <div style={{ fontWeight: 700, fontSize: 16, color: dragging ? '#c4b5fd' : 'rgba(255,255,255,0.85)' }}>
        {dragging ? 'Drop to upload!' : (label || 'Drop your PDF here')}
      </div>

      <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.40)' }}>
        or{' '}
        <span style={{
          color: '#a78bfa', fontWeight: 600,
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
