import React, { useState, useRef, useEffect, useCallback } from 'react';
import ICONS from './icons';

/* ── Menu structure ────────────────────────────────────────────── */
const MENU = [
  {
    label: 'Organise',
    items: [
      { id: 'merge', title: 'Merge PDF', desc: 'Combine multiple PDFs into one' },
      { id: 'split', title: 'Split PDF', desc: 'Extract or separate pages' },
      { id: 'compress', title: 'Compress PDF', desc: 'Reduce file size smartly' },
      { id: 'rotate', title: 'Rotate PDF', desc: 'Rotate pages in seconds' },
    ],
  },
  {
    label: 'Convert to PDF',
    items: [
      { id: 'word_to_pdf', title: 'Word → PDF', desc: 'DOCX to PDF' },
      { id: 'jpg_to_pdf', title: 'JPG → PDF', desc: 'Images to PDF' },
      { id: 'pptx_to_pdf', title: 'PPT → PDF', desc: 'Slides to PDF' },
      { id: 'excel_to_pdf', title: 'Excel → PDF', desc: 'Spreadsheets to PDF' },
    ],
  },
  {
    label: 'Convert from PDF',
    items: [
      { id: 'pdf_to_word', title: 'PDF → Word', desc: 'PDF to editable DOCX' },
      { id: 'pdf_to_jpg', title: 'PDF → JPG', desc: 'Pages to images' },
      { id: 'pdf_to_pptx', title: 'PDF → PPT', desc: 'PDF to slides' },
      { id: 'pdf_to_excel', title: 'PDF → Excel', desc: 'Tables to spreadsheets' },
    ],
  },
  {
    label: 'Image Tools',
    items: [
      { id: 'image_to_text', title: 'Image to Text', desc: 'AI-powered OCR' },
      { id: 'remove_background', title: 'Remove BG', desc: 'AI background removal' },
    ],
  },
];

/* ── Dropdown ────────────────────────────────────────────────────── */
function Dropdown({ label, items, onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const timer = useRef(null);

  const enter = () => { clearTimeout(timer.current); setOpen(true); };
  const leave = () => { timer.current = setTimeout(() => setOpen(false), 180); };

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="vr-dd" onMouseEnter={enter} onMouseLeave={leave}>
      <button className={`vr-dd-btn${open ? ' open' : ''}`} onClick={() => setOpen(o => !o)}>
        {label}
        <svg width="10" height="6" viewBox="0 0 10 6" style={{ marginLeft: 4, transition: 'transform .2s', transform: open ? 'rotate(180deg)' : '' }}>
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className={`vr-dd-panel${open ? ' show' : ''}`}>
        {items.map(t => (
          <button key={t.id} className="vr-dd-item" onClick={() => { onSelect(t); setOpen(false); }}>
            <span className="vr-dd-icon">{ICONS[t.id]}</span>
            <div>
              <div className="vr-dd-title">{t.title}</div>
              <div className="vr-dd-desc">{t.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Mobile Drawer ──────────────────────────────────────────────── */
function MobileDrawer({ open, onClose, onSelect, onPricing, isPro }) {
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      <div className={`vr-overlay${open ? ' show' : ''}`} onClick={onClose} />
      <aside className={`vr-drawer${open ? ' open' : ''}`}>
        <div className="vr-drawer-head">
          <span className="vr-drawer-title">Menu</span>
          {isPro && <span className="vr-pro-badge">PRO</span>}
          <button className="vr-drawer-x" onClick={onClose} aria-label="Close menu">
            <svg width="18" height="18" viewBox="0 0 18 18"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className="vr-drawer-body">
          {MENU.map(g => (
            <div key={g.label} className="vr-drawer-sec">
              <button className="vr-drawer-sec-btn" onClick={() => setExpanded(e => e === g.label ? null : g.label)}>
                {g.label}
                <svg width="10" height="6" viewBox="0 0 10 6" style={{ transition: 'transform .2s', transform: expanded === g.label ? 'rotate(180deg)' : '' }}>
                  <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {expanded === g.label && (
                <div className="vr-drawer-items">
                  {g.items.map(t => (
                    <button key={t.id} className="vr-drawer-item" onClick={() => { onSelect(t); onClose(); setExpanded(null); }}>
                      <span className="vr-dd-icon">{ICONS[t.id]}</span>
                      <span>{t.title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {/* Pricing link */}
          <div className="vr-drawer-sec">
            <button className="vr-drawer-sec-btn vr-drawer-pricing" onClick={() => { onPricing(); onClose(); }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
              {isPro ? 'My Plan (Pro)' : 'Pricing — Upgrade to Pro'}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

/* ── Navbar ──────────────────────────────────────────────────────── */
export default function Navbar({ onHome, onSelectTool, onPricing, isPro }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const select = useCallback(t => onSelectTool?.(t), [onSelectTool]);

  return (
    <>
      <nav className="vr-nav">
        {/* Logo */}
        <div className="vr-logo" onClick={onHome} role="button" tabIndex={0}>
          <svg className="vr-logo-svg" width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="10" fill="url(#vrlg)" />
            <path d="M10 9l6 14 6-14" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <defs><linearGradient id="vrlg" x1="0" y1="0" x2="32" y2="32"><stop stopColor="#7c6fff" /><stop offset="1" stopColor="#a78bfa" /></linearGradient></defs>
          </svg>
          <span className="vr-logo-text">Virona</span>
          {isPro && <span className="vr-pro-badge">PRO</span>}
        </div>

        {/* Desktop links */}
        <div className="vr-nav-links">
          {MENU.map(g => (
            <Dropdown key={g.label} label={g.label} items={g.items} onSelect={select} />
          ))}
          <button className="vr-nav-all" onClick={onHome}>All Tools</button>
          <button className="vr-nav-pricing" onClick={onPricing}>
            {isPro
              ? <><span className="vr-pro-badge nav">PRO</span> My Plan</>
              : <>Pricing</>
            }
          </button>
        </div>

        {/* Hamburger */}
        <button className="vr-burger" onClick={() => setDrawerOpen(true)} aria-label="Open menu">
          <svg width="22" height="16" viewBox="0 0 22 16">
            <rect width="22" height="2" rx="1" fill="currentColor" />
            <rect y="7" width="22" height="2" rx="1" fill="currentColor" />
            <rect y="14" width="22" height="2" rx="1" fill="currentColor" />
          </svg>
        </button>
      </nav>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onSelect={select} onPricing={onPricing} isPro={isPro} />
    </>
  );
}
