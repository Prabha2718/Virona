import React from 'react';

export default function Navbar({ onHome }) {
  return (
    <nav style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 40px', height: 68,
      background: 'rgba(15,12,41,0.55)',
      backdropFilter: 'blur(24px)',
      WebkitBackdropFilter: 'blur(24px)',
      borderBottom: '1px solid rgba(255,255,255,0.10)',
      boxShadow: '0 2px 32px rgba(0,0,0,0.25)',
      position: 'sticky', top: 0, zIndex: 200,
    }}>
      {/* Logo */}
      <div onClick={onHome} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Logo mark */}
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: 'linear-gradient(135deg, #7c6fff 0%, #a78bfa 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 16px rgba(124,111,255,0.5)',
          fontWeight: 900, fontSize: 20, color: '#fff', letterSpacing: '-1px',
          flexShrink: 0,
        }}>V</div>
        <div>
          <div style={{
            fontSize: 22, fontWeight: 800, letterSpacing: '-0.5px',
            background: 'linear-gradient(90deg, #fff 0%, #c4b5fd 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Virona</div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', fontWeight: 600, letterSpacing: '1.5px', marginTop: -2 }}>
            SIMPLE PDF TOOLS
          </div>
        </div>
      </div>

      {/* Nav links */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <NavLink onClick={onHome}>Tools</NavLink>
      </div>
    </nav>
  );
}

function NavLink({ children, onClick }) {
  const [hov, setHov] = React.useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '8px 18px', borderRadius: 8, fontWeight: 600, fontSize: 14,
        background: hov ? 'rgba(255,255,255,0.10)' : 'transparent',
        color: hov ? '#fff' : 'rgba(255,255,255,0.65)',
        border: '1px solid transparent',
        borderColor: hov ? 'rgba(255,255,255,0.15)' : 'transparent',
        transition: 'all .18s ease', cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}
