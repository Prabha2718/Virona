import React from 'react';

export default function ProgressBar({ progress, label }) {
  return (
    <div style={{ width: '100%' }}>
      {/* Label row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        {label && (
          <span style={{ fontSize: 13, color: '#44405a', fontWeight: 600 }}>
            {label}
          </span>
        )}
        <span style={{ fontSize: 13, color: '#7c6fff', fontWeight: 700, marginLeft: 'auto' }}>
          {Math.round(progress)}%
        </span>
      </div>

      {/* Track */}
      <div style={{
        height: 8, borderRadius: 99,
        background: 'rgba(200,190,240,0.25)',
        border: '1px solid rgba(200,190,240,0.30)',
        overflow: 'hidden',
        position: 'relative',
      }}>
        {/* Fill */}
        <div style={{
          height: '100%', borderRadius: 99,
          background: 'linear-gradient(90deg, #7c6fff 0%, #a78bfa 50%, #60a5fa 100%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.8s linear infinite',
          width: `${Math.min(100, Math.max(0, progress))}%`,
          transition: 'width .35s ease',
          boxShadow: '0 0 12px rgba(124,111,255,0.35)',
        }} />
      </div>
    </div>
  );
}
