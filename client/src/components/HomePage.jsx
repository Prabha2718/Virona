import React from 'react';

/* ─── Inject preview animations ──────────────────────────────────── */
if (typeof document !== 'undefined' && !document.querySelector('#virona-preview-styles')) {
  const s = document.createElement('style');
  s.id = 'virona-preview-styles';
  s.textContent = `
    @keyframes merge-slide-l { 0%,100%{transform:translateX(0)} 50%{transform:translateX(10px)} }
    @keyframes merge-slide-r { 0%,100%{transform:translateX(0)} 50%{transform:translateX(-10px)} }
    @keyframes merge-appear  { 0%,40%{opacity:0;transform:scaleY(0.4)} 70%,100%{opacity:1;transform:scaleY(1)} }
    @keyframes split-cut     { 0%,100%{transform:translateY(0)} 50%{transform:translateY(6px)} }
    @keyframes split-open-l  { 0%,40%{transform:translateX(0)} 100%{transform:translateX(-14px)} }
    @keyframes split-open-r  { 0%,40%{transform:translateX(0)} 100%{transform:translateX(14px)} }
    @keyframes compress-h    { 0%,100%{transform:scaleY(1)} 50%{transform:scaleY(0.55)} }
    @keyframes compress-arr  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(4px)} }
    @keyframes word-lines    { 0%{width:0} 100%{width:100%} }
    @keyframes pdf-stamp     { 0%,60%{opacity:0;transform:scale(1.4)} 100%{opacity:1;transform:scale(1)} }
    @keyframes rotate-spin   { 0%{transform:rotate(0deg)} 100%{transform:rotate(90deg)} }
    @keyframes rotate-arrow  { 0%,100%{opacity:1} 50%{opacity:0.3} }
    @keyframes float-page    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
    @keyframes img-fade-in   { 0%,40%{opacity:0;transform:scale(0.85)} 80%,100%{opacity:1;transform:scale(1)} }
    @keyframes img-pixel     { 0%,100%{opacity:0.3} 50%{opacity:1} }
    @keyframes pptx-slide-in { 0%{transform:translateX(18px);opacity:0} 60%,100%{transform:translateX(0);opacity:1} }
    @keyframes excel-row     { 0%{width:0} 100%{width:56px} }
    @keyframes bar-grow      { 0%,100%{height:8px} 50%{height:28px} }
    @keyframes ocr-scan      { 0%{transform:translateY(0)} 100%{transform:translateY(44px)} }
    @keyframes ocr-line      { 0%{width:0} 100%{width:100%} }
    @keyframes bg-fade-out   { 0%,30%{opacity:1} 80%,100%{opacity:0} }
    @keyframes subject-glow  { 0%,40%{filter:drop-shadow(0 0 0px #a78bfa)} 100%{filter:drop-shadow(0 0 6px #a78bfa)} }
    @keyframes checker-in    { 0%,40%{opacity:0} 80%,100%{opacity:1} }
  `;
  document.head.appendChild(s);
}

/* ── Per-tool preview illustrations ─────────────────────────────── */

function MergePreview({ active, gradient }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Left doc */}
      <g style={{ animation: active ? 'merge-slide-l 1.6s ease infinite' : 'none' }}>
        <rect x="8" y="10" width="36" height="46" rx="4" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
        <rect x="14" y="20" width="22" height="2.5" rx="1" fill="rgba(255,255,255,0.35)" />
        <rect x="14" y="26" width="16" height="2.5" rx="1" fill="rgba(255,255,255,0.25)" />
        <rect x="14" y="32" width="19" height="2.5" rx="1" fill="rgba(255,255,255,0.20)" />
        <rect x="14" y="38" width="14" height="2.5" rx="1" fill="rgba(255,255,255,0.15)" />
      </g>
      {/* Right doc */}
      <g style={{ animation: active ? 'merge-slide-r 1.6s ease infinite' : 'none' }}>
        <rect x="116" y="10" width="36" height="46" rx="4" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
        <rect x="122" y="20" width="22" height="2.5" rx="1" fill="rgba(255,255,255,0.35)" />
        <rect x="122" y="26" width="18" height="2.5" rx="1" fill="rgba(255,255,255,0.25)" />
        <rect x="122" y="32" width="20" height="2.5" rx="1" fill="rgba(255,255,255,0.20)" />
        <rect x="122" y="38" width="15" height="2.5" rx="1" fill="rgba(255,255,255,0.15)" />
      </g>
      {/* Merged result */}
      <g style={{ animation: active ? 'merge-appear 1.6s ease infinite' : 'none', transformOrigin: '80px 33px' }}>
        <rect x="62" y="10" width="36" height="46" rx="4" fill="url(#mg)" stroke="rgba(255,255,255,0.30)" strokeWidth="1.5" />
        <rect x="68" y="20" width="22" height="2.5" rx="1" fill="rgba(255,255,255,0.70)" />
        <rect x="68" y="26" width="16" height="2.5" rx="1" fill="rgba(255,255,255,0.50)" />
        <rect x="68" y="32" width="19" height="2.5" rx="1" fill="rgba(255,255,255,0.40)" />
        <rect x="68" y="38" width="14" height="2.5" rx="1" fill="rgba(255,255,255,0.30)" />
        <rect x="68" y="44" width="20" height="2.5" rx="1" fill="rgba(255,255,255,0.20)" />
      </g>
      {/* Arrows */}
      <path d="M50 33 L60 33" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M57 29 L62 33 L57 37" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M110 33 L100 33" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M103 29 L98 33 L103 37" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id="mg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7c6fff" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function SplitPreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Source doc */}
      <rect x="62" y="6" width="36" height="46" rx="4" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
      <rect x="68" y="16" width="22" height="2.5" rx="1" fill="rgba(255,255,255,0.40)" />
      <rect x="68" y="22" width="16" height="2.5" rx="1" fill="rgba(255,255,255,0.30)" />
      <rect x="68" y="28" width="19" height="2.5" rx="1" fill="rgba(255,255,255,0.20)" />
      {/* Scissors */}
      <g style={{ animation: active ? 'split-cut 1.4s ease infinite' : 'none', transformOrigin: '80px 36px' }}>
        <circle cx="75" cy="39" r="3.5" fill="none" stroke="#fb7185" strokeWidth="1.5" />
        <circle cx="85" cy="39" r="3.5" fill="none" stroke="#fb7185" strokeWidth="1.5" />
        <line x1="77" y1="37" x2="89" y2="30" stroke="#fb7185" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="83" y1="37" x2="71" y2="30" stroke="#fb7185" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      {/* Output pages */}
      <g style={{ animation: active ? 'split-open-l 1.4s ease infinite' : 'none', transformOrigin: '38px 40px' }}>
        <rect x="14" y="28" width="28" height="36" rx="3" fill="rgba(244,63,94,0.25)" stroke="rgba(244,63,94,0.5)" strokeWidth="1.5" />
        <rect x="19" y="35" width="16" height="2" rx="1" fill="rgba(255,255,255,0.45)" />
        <rect x="19" y="40" width="12" height="2" rx="1" fill="rgba(255,255,255,0.30)" />
      </g>
      <g style={{ animation: active ? 'split-open-r 1.4s ease infinite' : 'none', transformOrigin: '118px 40px' }}>
        <rect x="104" y="28" width="28" height="36" rx="3" fill="rgba(244,63,94,0.25)" stroke="rgba(244,63,94,0.5)" strokeWidth="1.5" />
        <rect x="109" y="35" width="16" height="2" rx="1" fill="rgba(255,255,255,0.45)" />
        <rect x="109" y="40" width="12" height="2" rx="1" fill="rgba(255,255,255,0.30)" />
      </g>
    </svg>
  );
}

function CompressPreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Original */}
      <g style={{ animation: active ? 'compress-h 1.8s ease infinite' : 'none', transformOrigin: '40px 33px' }}>
        <rect x="16" y="10" width="48" height="46" rx="5" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
        <rect x="23" y="20" width="32" height="3" rx="1.5" fill="rgba(255,255,255,0.45)" />
        <rect x="23" y="27" width="24" height="3" rx="1.5" fill="rgba(255,255,255,0.30)" />
        <rect x="23" y="34" width="28" height="3" rx="1.5" fill="rgba(255,255,255,0.22)" />
        <rect x="23" y="41" width="20" height="3" rx="1.5" fill="rgba(255,255,255,0.15)" />
      </g>
      {/* Arrows compress */}
      <g style={{ animation: active ? 'compress-arr 1.8s ease infinite' : 'none' }}>
        <path d="M74 22 L80 28 L86 22" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M74 42 L80 36 L86 42" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* Compressed */}
      <rect x="96" y="18" width="48" height="28" rx="5" fill="rgba(245,158,11,0.30)" stroke="rgba(245,158,11,0.6)" strokeWidth="1.5" />
      <rect x="103" y="25" width="32" height="2.5" rx="1" fill="rgba(255,255,255,0.55)" />
      <rect x="103" y="31" width="24" height="2.5" rx="1" fill="rgba(255,255,255,0.35)" />
      {/* Size label */}
      <text x="120" y="58" textAnchor="middle" fontSize="9" fill="rgba(251,191,36,0.8)" fontWeight="700">-60%</text>
    </svg>
  );
}

function PdfToWordPreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* PDF doc */}
      <rect x="12" y="8" width="38" height="48" rx="4" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
      <rect x="12" y="8" width="38" height="14" rx="4" fill="rgba(255,255,255,0.08)" />
      <text x="31" y="20" textAnchor="middle" fontSize="8" fill="#fb7185" fontWeight="900">PDF</text>
      <rect x="18" y="28" width="24" height="2" rx="1" fill="rgba(255,255,255,0.30)" />
      <rect x="18" y="33" width="18" height="2" rx="1" fill="rgba(255,255,255,0.22)" />
      <rect x="18" y="38" width="22" height="2" rx="1" fill="rgba(255,255,255,0.16)" />
      <rect x="18" y="43" width="16" height="2" rx="1" fill="rgba(255,255,255,0.12)" />
      {/* Arrow with animation */}
      <g style={{ animation: active ? 'float-page 1.2s ease infinite' : 'none' }}>
        <path d="M56 32 L104 32" stroke="rgba(52,211,153,0.7)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
        <path d="M99 27 L105 32 L99 37" stroke="rgba(52,211,153,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* Word doc */}
      <rect x="110" y="8" width="38" height="48" rx="4" fill="rgba(16,185,129,0.20)" stroke="rgba(52,211,153,0.5)" strokeWidth="1.5" />
      <rect x="110" y="8" width="38" height="14" rx="4" fill="rgba(16,185,129,0.25)" />
      <text x="129" y="20" textAnchor="middle" fontSize="8" fill="#34d399" fontWeight="900">DOC</text>
      {/* Animated lines appearing */}
      <g style={{ animation: active ? 'word-lines 0.8s ease infinite alternate' : 'none' }}>
        <rect x="116" y="28" width="24" height="2" rx="1" fill="rgba(52,211,153,0.60)" />
        <rect x="116" y="33" width="18" height="2" rx="1" fill="rgba(52,211,153,0.45)" />
        <rect x="116" y="38" width="22" height="2" rx="1" fill="rgba(52,211,153,0.32)" />
        <rect x="116" y="43" width="16" height="2" rx="1" fill="rgba(52,211,153,0.22)" />
      </g>
    </svg>
  );
}

function WordToPdfPreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Word doc */}
      <rect x="12" y="8" width="38" height="48" rx="4" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
      <rect x="12" y="8" width="38" height="14" rx="4" fill="rgba(59,130,246,0.18)" />
      <text x="31" y="20" textAnchor="middle" fontSize="8" fill="#60a5fa" fontWeight="900">DOC</text>
      <rect x="18" y="28" width="24" height="2" rx="1" fill="rgba(255,255,255,0.30)" />
      <rect x="18" y="33" width="18" height="2" rx="1" fill="rgba(255,255,255,0.22)" />
      <rect x="18" y="38" width="22" height="2" rx="1" fill="rgba(255,255,255,0.16)" />
      <rect x="18" y="43" width="16" height="2" rx="1" fill="rgba(255,255,255,0.12)" />
      {/* Arrow */}
      <g style={{ animation: active ? 'float-page 1.2s ease infinite' : 'none' }}>
        <path d="M56 32 L104 32" stroke="rgba(251,146,60,0.7)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
        <path d="M99 27 L105 32 L99 37" stroke="rgba(251,146,60,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* PDF stamp appearing */}
      <rect x="110" y="8" width="38" height="48" rx="4" fill="rgba(249,115,22,0.22)" stroke="rgba(251,146,60,0.5)" strokeWidth="1.5" />
      <rect x="110" y="8" width="38" height="14" rx="4" fill="rgba(249,115,22,0.28)" />
      <text x="129" y="20" textAnchor="middle" fontSize="8" fill="#fb923c" fontWeight="900">PDF</text>
      <g style={{ animation: active ? 'pdf-stamp 1.2s ease infinite' : 'none', transformOrigin: '129px 40px' }}>
        <rect x="118" y="30" width="22" height="14" rx="3" fill="none" stroke="rgba(251,146,60,0.6)" strokeWidth="1.5" />
        <text x="129" y="41" textAnchor="middle" fontSize="7.5" fill="rgba(251,146,60,0.9)" fontWeight="800">✓ PDF</text>
      </g>
    </svg>
  );
}

function RotatePreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Page rotating */}
      <g style={{
        animation: active ? 'rotate-spin 1.6s ease infinite' : 'none',
        transformOrigin: '80px 32px',
      }}>
        <rect x="56" y="8" width="48" height="48" rx="5" fill="rgba(59,130,246,0.22)" stroke="rgba(96,165,250,0.55)" strokeWidth="1.5" />
        <rect x="63" y="18" width="32" height="3" rx="1.5" fill="rgba(255,255,255,0.55)" />
        <rect x="63" y="25" width="24" height="3" rx="1.5" fill="rgba(255,255,255,0.38)" />
        <rect x="63" y="32" width="28" height="3" rx="1.5" fill="rgba(255,255,255,0.28)" />
        <rect x="63" y="39" width="20" height="3" rx="1.5" fill="rgba(255,255,255,0.18)" />
      </g>
      {/* Rotation arrows around it */}
      <g style={{ animation: active ? 'rotate-arrow 1.6s ease infinite' : 'none' }}>
        <path d="M38 20 Q36 32 44 44" stroke="rgba(96,165,250,0.6)" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M40 18 L38 23 L44 22" stroke="rgba(96,165,250,0.6)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M122 44 Q124 32 116 20" stroke="rgba(96,165,250,0.6)" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M120 46 L122 41 L116 42" stroke="rgba(96,165,250,0.6)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* 90° label */}
      <text x="80" y="62" textAnchor="middle" fontSize="9" fill="rgba(96,165,250,0.75)" fontWeight="700">90°</text>
    </svg>
  );
}

/* ── New tool previews ───────────────────────────────────────────── */

function JpgToPdfPreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none">
      {/* Image frame */}
      <rect x="8" y="10" width="44" height="44" rx="5" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
      {/* Mountain/image icon */}
      <rect x="12" y="14" width="36" height="28" rx="3" fill="rgba(236,72,153,0.20)" />
      <circle cx="20" cy="22" r="4" fill="rgba(236,72,153,0.45)" />
      <path d="M12 36 L22 24 L30 32 L36 26 L48 36" stroke="rgba(236,72,153,0.6)" strokeWidth="1.5" fill="rgba(236,72,153,0.15)" strokeLinejoin="round" />
      <text x="30" y="50" textAnchor="middle" fontSize="8" fill="rgba(236,72,153,0.8)" fontWeight="700">JPG</text>
      {/* Arrow */}
      <g style={{ animation: active ? 'float-page 1.3s ease infinite' : 'none' }}>
        <path d="M58 32 L102 32" stroke="rgba(236,72,153,0.65)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
        <path d="M97 27 L103 32 L97 37" stroke="rgba(236,72,153,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* PDF output */}
      <g style={{ animation: active ? 'img-fade-in 1.3s ease infinite' : 'none', transformOrigin: '131px 33px' }}>
        <rect x="108" y="10" width="44" height="44" rx="5" fill="rgba(236,72,153,0.22)" stroke="rgba(236,72,153,0.5)" strokeWidth="1.5" />
        <text x="130" y="27" textAnchor="middle" fontSize="9" fill="#f472b6" fontWeight="900">PDF</text>
        <rect x="114" y="32" width="28" height="2.5" rx="1" fill="rgba(255,255,255,0.45)" />
        <rect x="114" y="38" width="20" height="2.5" rx="1" fill="rgba(255,255,255,0.30)" />
        <rect x="114" y="44" width="24" height="2.5" rx="1" fill="rgba(255,255,255,0.20)" />
      </g>
    </svg>
  );
}

function PdfToJpgPreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none">
      {/* PDF source */}
      <rect x="8" y="10" width="44" height="44" rx="5" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
      <text x="30" y="27" textAnchor="middle" fontSize="9" fill="#fb7185" fontWeight="900">PDF</text>
      <rect x="14" y="32" width="28" height="2.5" rx="1" fill="rgba(255,255,255,0.35)" />
      <rect x="14" y="38" width="20" height="2.5" rx="1" fill="rgba(255,255,255,0.22)" />
      <rect x="14" y="44" width="24" height="2.5" rx="1" fill="rgba(255,255,255,0.16)" />
      {/* Arrow */}
      <g style={{ animation: active ? 'float-page 1.3s ease infinite' : 'none' }}>
        <path d="M58 32 L102 32" stroke="rgba(251,113,133,0.65)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
        <path d="M97 27 L103 32 L97 37" stroke="rgba(251,113,133,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* JPG output - image frame with pixels */}
      <rect x="108" y="10" width="44" height="44" rx="5" fill="rgba(251,113,133,0.20)" stroke="rgba(251,113,133,0.50)" strokeWidth="1.5" />
      <rect x="112" y="14" width="36" height="24" rx="3" fill="rgba(251,113,133,0.15)" />
      <g style={{ animation: active ? 'img-pixel 1.1s ease infinite' : 'none' }}>
        <circle cx="120" cy="22" r="3.5" fill="rgba(251,113,133,0.5)" />
        <path d="M112 32 L120 22 L128 28 L134 22 L148 32" stroke="rgba(251,113,133,0.65)" strokeWidth="1.5" fill="rgba(251,113,133,0.15)" strokeLinejoin="round" />
      </g>
      <text x="130" y="46" textAnchor="middle" fontSize="8" fill="rgba(251,113,133,0.85)" fontWeight="700">JPG</text>
    </svg>
  );
}

function PptxToPdfPreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none">
      {/* PPTX slide */}
      <rect x="8" y="10" width="52" height="40" rx="4" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
      <rect x="8" y="10" width="52" height="12" rx="4" fill="rgba(234,88,12,0.25)" />
      <text x="34" y="20" textAnchor="middle" fontSize="7" fill="#fb923c" fontWeight="800">PPTX</text>
      <rect x="14" y="26" width="38" height="3" rx="1.5" fill="rgba(255,255,255,0.35)" />
      <rect x="14" y="32" width="28" height="2.5" rx="1" fill="rgba(255,255,255,0.22)" />
      <rect x="14" y="37" width="34" height="2.5" rx="1" fill="rgba(255,255,255,0.16)" />
      <text x="34" y="56" textAnchor="middle" fontSize="8" fill="rgba(251,146,60,0.6)" fontWeight="600">slide</text>
      {/* Arrow */}
      <g style={{ animation: active ? 'float-page 1.4s ease infinite' : 'none' }}>
        <path d="M66 30 L94 30" stroke="rgba(251,146,60,0.65)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
        <path d="M90 25 L96 30 L90 35" stroke="rgba(251,146,60,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* PDF output */}
      <g style={{ animation: active ? 'pptx-slide-in 1.4s ease infinite' : 'none', transformOrigin: '128px 32px' }}>
        <rect x="100" y="10" width="52" height="44" rx="5" fill="rgba(251,146,60,0.22)" stroke="rgba(251,146,60,0.5)" strokeWidth="1.5" />
        <text x="126" y="26" textAnchor="middle" fontSize="9" fill="#fb923c" fontWeight="900">PDF</text>
        <rect x="106" y="30" width="34" height="2.5" rx="1" fill="rgba(255,255,255,0.45)" />
        <rect x="106" y="36" width="26" height="2.5" rx="1" fill="rgba(255,255,255,0.30)" />
        <rect x="106" y="42" width="30" height="2.5" rx="1" fill="rgba(255,255,255,0.20)" />
      </g>
    </svg>
  );
}

function PdfToPptxPreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none">
      {/* PDF source */}
      <rect x="8" y="10" width="44" height="44" rx="5" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
      <text x="30" y="27" textAnchor="middle" fontSize="9" fill="#fb7185" fontWeight="900">PDF</text>
      <rect x="14" y="32" width="28" height="2.5" rx="1" fill="rgba(255,255,255,0.35)" />
      <rect x="14" y="38" width="22" height="2.5" rx="1" fill="rgba(255,255,255,0.22)" />
      <rect x="14" y="44" width="26" height="2.5" rx="1" fill="rgba(255,255,255,0.16)" />
      {/* Arrow */}
      <g style={{ animation: active ? 'float-page 1.4s ease infinite' : 'none' }}>
        <path d="M58 32 L96 32" stroke="rgba(251,146,60,0.65)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
        <path d="M92 27 L98 32 L92 37" stroke="rgba(251,146,60,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* PPTX output */}
      <g style={{ animation: active ? 'pptx-slide-in 1.4s ease infinite' : 'none', transformOrigin: '128px 32px' }}>
        <rect x="104" y="12" width="48" height="36" rx="4" fill="rgba(251,146,60,0.22)" stroke="rgba(251,146,60,0.5)" strokeWidth="1.5" />
        <rect x="104" y="12" width="48" height="11" rx="4" fill="rgba(234,88,12,0.30)" />
        <text x="128" y="22" textAnchor="middle" fontSize="7" fill="#fb923c" fontWeight="800">PPTX</text>
        <rect x="110" y="27" width="34" height="2.5" rx="1" fill="rgba(255,255,255,0.45)" />
        <rect x="110" y="33" width="26" height="2.5" rx="1" fill="rgba(255,255,255,0.30)" />
        <rect x="110" y="39" width="30" height="2.5" rx="1" fill="rgba(255,255,255,0.20)" />
      </g>
    </svg>
  );
}

function ExcelToPdfPreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none">
      {/* Excel sheet */}
      <rect x="8" y="8" width="52" height="48" rx="4" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
      {/* Grid lines */}
      <line x1="8" y1="20" x2="60" y2="20" stroke="rgba(34,197,94,0.35)" strokeWidth="1" />
      <line x1="8" y1="30" x2="60" y2="30" stroke="rgba(34,197,94,0.25)" strokeWidth="1" />
      <line x1="8" y1="40" x2="60" y2="40" stroke="rgba(34,197,94,0.25)" strokeWidth="1" />
      <line x1="30" y1="8" x2="30" y2="56" stroke="rgba(34,197,94,0.20)" strokeWidth="1" />
      <text x="34" y="17" textAnchor="middle" fontSize="7" fill="#4ade80" fontWeight="800">XLSX</text>
      <g style={{ animation: active ? 'excel-row 1.5s ease infinite alternate' : 'none' }}>
        <rect x="12" y="22" rx="1" height="5" fill="rgba(74,222,128,0.55)" />
        <rect x="12" y="32" rx="1" height="5" fill="rgba(74,222,128,0.40)" />
        <rect x="12" y="42" rx="1" height="5" fill="rgba(74,222,128,0.30)" />
      </g>
      <rect x="32" y="22" width="22" height="5" rx="1" fill="rgba(74,222,128,0.35)" />
      <rect x="32" y="32" width="16" height="5" rx="1" fill="rgba(74,222,128,0.25)" />
      <rect x="32" y="42" width="20" height="5" rx="1" fill="rgba(74,222,128,0.18)" />
      {/* Arrow */}
      <g style={{ animation: active ? 'float-page 1.5s ease infinite' : 'none' }}>
        <path d="M66 32 L98 32" stroke="rgba(74,222,128,0.65)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
        <path d="M94 27 L100 32 L94 37" stroke="rgba(74,222,128,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* PDF output */}
      <g style={{ animation: active ? 'img-fade-in 1.5s ease infinite' : 'none', transformOrigin: '131px 32px' }}>
        <rect x="104" y="10" width="48" height="44" rx="5" fill="rgba(74,222,128,0.20)" stroke="rgba(74,222,128,0.50)" strokeWidth="1.5" />
        <text x="128" y="27" textAnchor="middle" fontSize="9" fill="#4ade80" fontWeight="900">PDF</text>
        <rect x="110" y="32" width="30" height="2.5" rx="1" fill="rgba(255,255,255,0.45)" />
        <rect x="110" y="38" width="22" height="2.5" rx="1" fill="rgba(255,255,255,0.30)" />
        <rect x="110" y="44" width="26" height="2.5" rx="1" fill="rgba(255,255,255,0.20)" />
      </g>
    </svg>
  );
}

function PdfToExcelPreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none">
      {/* PDF source */}
      <rect x="8" y="10" width="44" height="44" rx="5" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
      <text x="30" y="27" textAnchor="middle" fontSize="9" fill="#fb7185" fontWeight="900">PDF</text>
      <rect x="14" y="32" width="28" height="2.5" rx="1" fill="rgba(255,255,255,0.35)" />
      <rect x="14" y="38" width="22" height="2.5" rx="1" fill="rgba(255,255,255,0.22)" />
      <rect x="14" y="44" width="26" height="2.5" rx="1" fill="rgba(255,255,255,0.16)" />
      {/* Arrow */}
      <g style={{ animation: active ? 'float-page 1.5s ease infinite' : 'none' }}>
        <path d="M58 32 L96 32" stroke="rgba(74,222,128,0.65)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
        <path d="M92 27 L98 32 L92 37" stroke="rgba(74,222,128,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* Excel output */}
      <g style={{ animation: active ? 'pptx-slide-in 1.5s ease infinite' : 'none', transformOrigin: '128px 32px' }}>
        <rect x="102" y="8" width="52" height="48" rx="4" fill="rgba(74,222,128,0.20)" stroke="rgba(74,222,128,0.50)" strokeWidth="1.5" />
        <line x1="102" y1="20" x2="154" y2="20" stroke="rgba(34,197,94,0.40)" strokeWidth="1" />
        <line x1="102" y1="30" x2="154" y2="30" stroke="rgba(34,197,94,0.28)" strokeWidth="1" />
        <line x1="102" y1="40" x2="154" y2="40" stroke="rgba(34,197,94,0.28)" strokeWidth="1" />
        <line x1="126" y1="8" x2="126" y2="56" stroke="rgba(34,197,94,0.22)" strokeWidth="1" />
        <text x="128" y="17" textAnchor="middle" fontSize="7" fill="#4ade80" fontWeight="800">XLSX</text>
        <rect x="106" y="22" width="16" height="5" rx="1" fill="rgba(74,222,128,0.55)" />
        <rect x="106" y="32" width="16" height="5" rx="1" fill="rgba(74,222,128,0.40)" />
        <rect x="106" y="42" width="16" height="5" rx="1" fill="rgba(74,222,128,0.30)" />
        <rect x="128" y="22" width="20" height="5" rx="1" fill="rgba(74,222,128,0.35)" />
        <rect x="128" y="32" width="14" height="5" rx="1" fill="rgba(74,222,128,0.25)" />
        <rect x="128" y="42" width="18" height="5" rx="1" fill="rgba(74,222,128,0.18)" />
      </g>
    </svg>
  );
}

function ImageToTextPreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none">
      {/* image source */}
      <rect x="6" y="8" width="52" height="48" rx="5" fill="rgba(99,102,241,0.20)" stroke="rgba(99,102,241,0.45)" strokeWidth="1.5" />
      {/* sky */}
      <rect x="6" y="8" width="52" height="22" rx="5" fill="rgba(14,165,233,0.28)" />
      <rect x="6" y="24" width="52" height="6" fill="rgba(14,165,233,0.28)" />
      {/* sun */}
      <circle cx="48" cy="17" r="6" fill="rgba(251,191,36,0.60)" />
      {/* mountains */}
      <polygon points="10,30 24,16 38,30" fill="rgba(99,102,241,0.55)" />
      <polygon points="28,30 42,19 56,30" fill="rgba(99,102,241,0.40)" />
      {/* scan line */}
      <line x1="6" y1="12" x2="58" y2="12" stroke="rgba(167,139,250,0.90)" strokeWidth="1.5"
        style={{ animation: active ? 'ocr-scan 1.8s linear infinite' : 'none' }} />
      {/* arrow */}
      <g style={{ animation: active ? 'float-page 1.5s ease infinite' : 'none' }}>
        <path d="M64 32 L92 32" stroke="rgba(167,139,250,0.65)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
        <path d="M88 27 L94 32 L88 37" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* TXT output */}
      <rect x="98" y="8" width="56" height="48" rx="5" fill="rgba(124,111,255,0.18)" stroke="rgba(167,139,250,0.45)" strokeWidth="1.5" />
      <text x="126" y="20" textAnchor="middle" fontSize="7" fill="#c4b5fd" fontWeight="900">TXT</text>
      {[24, 31, 38, 45, 52].map((y, i) => (
        <rect key={y} x="104" y={y} rx="1.5" height="4"
          fill={`rgba(196,181,253,${0.55 - i * 0.08})`}
          style={{ animation: active ? `ocr-line 1.8s ease ${(i * 0.1).toFixed(1)}s infinite` : 'none' }} />
      ))}
    </svg>
  );
}

function RemoveBackgroundPreview({ active }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 160 64" fill="none">
      {/* Original with blue background */}
      <rect x="6" y="8" width="52" height="48" rx="5" fill="rgba(14,165,233,0.28)" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
      {/* bg fades out */}
      <rect x="6" y="8" width="52" height="48" rx="5" fill="rgba(14,165,233,0.30)"
        style={{ animation: active ? 'bg-fade-out 1.8s ease-in-out infinite' : 'none' }} />
      {/* person */}
      <ellipse cx="32" cy="25" rx="9" ry="9" fill="rgba(251,191,36,0.85)" />
      <rect x="22" y="32" width="20" height="18" rx="5" fill="rgba(124,111,255,0.85)" />
      <rect x="16" y="33" width="7" height="13" rx="3.5" fill="rgba(124,111,255,0.75)" />
      <rect x="37" y="33" width="7" height="13" rx="3.5" fill="rgba(124,111,255,0.75)" />
      <rect x="23" y="48" width="7" height="10" rx="3.5" fill="rgba(99,102,241,0.85)" />
      <rect x="33" y="48" width="7" height="10" rx="3.5" fill="rgba(99,102,241,0.85)" />
      {/* arrow + wand */}
      <g style={{ animation: active ? 'float-page 1.5s ease infinite' : 'none' }}>
        <path d="M64 32 L92 32" stroke="rgba(167,139,250,0.65)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
        <path d="M88 27 L94 32 L88 37" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <line x1="72" y1="26" x2="80" y2="18" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="80" cy="17" r="2" fill="#fbbf24" />
      </g>
      {/* output — checkerboard + subject only */}
      <clipPath id="hp-rmbg">
        <rect x="98" y="8" width="56" height="48" rx="5" />
      </clipPath>
      <g clipPath="url(#hp-rmbg)" style={{ animation: active ? 'checker-in 1.8s ease-in-out infinite' : 'none' }}>
        {Array.from({ length: 6 }, (_, row) =>
          Array.from({ length: 4 }, (_, col) =>
            (row + col) % 2 === 0 ? (
              <rect key={`${row}-${col}`} x={98 + col * 14} y={8 + row * 14} width="14" height="14" fill="rgba(255,255,255,0.07)" />
            ) : null
          )
        )}
      </g>
      <rect x="98" y="8" width="56" height="48" rx="5" fill="none" stroke="rgba(167,139,250,0.45)" strokeWidth="1.5" />
      {/* subject — no bg */}
      <g style={{ animation: active ? 'subject-glow 1.8s ease-in-out infinite' : 'none' }}>
        <ellipse cx="126" cy="25" rx="9" ry="9" fill="rgba(251,191,36,0.92)" />
        <rect x="116" y="32" width="20" height="18" rx="5" fill="rgba(124,111,255,0.92)" />
        <rect x="110" y="33" width="7" height="13" rx="3.5" fill="rgba(124,111,255,0.82)" />
        <rect x="131" y="33" width="7" height="13" rx="3.5" fill="rgba(124,111,255,0.82)" />
        <rect x="117" y="48" width="7" height="10" rx="3.5" fill="rgba(99,102,241,0.90)" />
        <rect x="127" y="48" width="7" height="10" rx="3.5" fill="rgba(99,102,241,0.90)" />
      </g>
    </svg>
  );
}

const PREVIEW_MAP = {
  merge: MergePreview,
  split: SplitPreview,
  compress: CompressPreview,
  pdf_to_word: PdfToWordPreview,
  word_to_pdf: WordToPdfPreview,
  rotate: RotatePreview,
  jpg_to_pdf: JpgToPdfPreview,
  pdf_to_jpg: PdfToJpgPreview,
  pptx_to_pdf: PptxToPdfPreview,
  pdf_to_pptx: PdfToPptxPreview,
  excel_to_pdf: ExcelToPdfPreview,
  pdf_to_excel: PdfToExcelPreview,
  image_to_text: ImageToTextPreview,
  remove_background: RemoveBackgroundPreview,
};

/* ── Tool definitions grouped by section ────────────────────────── */
const SECTIONS = [
  {
    label: 'Organise PDF',
    accent: '#7c6fff',
    tools: [
      {
        id: 'merge', icon: '🔗', title: 'Merge PDF',
        desc: 'Combine multiple PDFs into one document in the order you choose.',
        gradient: 'linear-gradient(135deg, #7c6fff 0%, #a78bfa 100%)',
        glow: 'rgba(124,111,255,0.45)', tag: 'Most Popular',
      },
      {
        id: 'split', icon: '✂️', title: 'Split PDF',
        desc: 'Extract pages or split a PDF into separate files instantly.',
        gradient: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)',
        glow: 'rgba(244,63,94,0.40)', tag: null,
      },
      {
        id: 'compress', icon: '📦', title: 'Compress PDF',
        desc: 'Reduce file size while keeping the best possible quality.',
        gradient: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
        glow: 'rgba(245,158,11,0.40)', tag: null,
      },
      {
        id: 'rotate', icon: '🔃', title: 'Rotate PDF',
        desc: 'Rotate all pages by 90°, 180°, or 270° in seconds.',
        gradient: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
        glow: 'rgba(59,130,246,0.40)', tag: null,
      },
    ],
  },
  {
    label: 'Convert to PDF',
    accent: '#f97316',
    tools: [
      {
        id: 'word_to_pdf', icon: '📄', title: 'Word to PDF',
        desc: 'Convert Word documents (.docx) to perfect, shareable PDFs.',
        gradient: 'linear-gradient(135deg, #f97316 0%, #fb923c 100%)',
        glow: 'rgba(249,115,22,0.40)', tag: null,
      },
      {
        id: 'jpg_to_pdf', icon: '🖼️', title: 'JPG to PDF',
        desc: 'Turn any image or set of images into a single PDF instantly.',
        gradient: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
        glow: 'rgba(236,72,153,0.40)', tag: null,
      },
      {
        id: 'pptx_to_pdf', icon: '📊', title: 'PowerPoint to PDF',
        desc: 'Convert your .pptx presentations into portable, printable PDFs.',
        gradient: 'linear-gradient(135deg, #ea580c 0%, #fb923c 100%)',
        glow: 'rgba(234,88,12,0.42)', tag: null,
      },
      {
        id: 'excel_to_pdf', icon: '📈', title: 'Excel to PDF',
        desc: 'Export spreadsheets to PDF and preserve formatting perfectly.',
        gradient: 'linear-gradient(135deg, #16a34a 0%, #4ade80 100%)',
        glow: 'rgba(22,163,74,0.42)', tag: null,
      },
    ],
  },
  {
    label: 'Convert from PDF',
    accent: '#34d399',
    tools: [
      {
        id: 'pdf_to_word', icon: '📝', title: 'PDF to Word',
        desc: 'Turn any PDF into a fully editable Word document in seconds.',
        gradient: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
        glow: 'rgba(16,185,129,0.40)', tag: null,
      },
      {
        id: 'pdf_to_jpg', icon: '🖼️', title: 'PDF to JPG',
        desc: 'Convert each PDF page into a high-quality JPG image.',
        gradient: 'linear-gradient(135deg, #db2777 0%, #f472b6 100%)',
        glow: 'rgba(219,39,119,0.40)', tag: null,
      },
      {
        id: 'pdf_to_pptx', icon: '📊', title: 'PDF to PowerPoint',
        desc: 'Convert PDF slides back into editable PowerPoint presentations.',
        gradient: 'linear-gradient(135deg, #c2410c 0%, #fb923c 100%)',
        glow: 'rgba(194,65,12,0.42)', tag: null,
      },
      {
        id: 'pdf_to_excel', icon: '📈', title: 'PDF to Excel',
        desc: 'Extract tables and data from PDFs into editable spreadsheets.',
        gradient: 'linear-gradient(135deg, #15803d 0%, #4ade80 100%)',
        glow: 'rgba(21,128,61,0.42)', tag: null,
      },
    ],
  },
  {
    label: 'Image Tools',
    accent: '#a78bfa',
    tools: [
      {
        id: 'image_to_text', icon: '🔍', title: 'Image to Text (OCR)',
        desc: 'Extract text from any image using AI-powered OCR. Supports 5+ languages.',
        gradient: 'linear-gradient(135deg, #7c3aed 0%, #c4b5fd 100%)',
        glow: 'rgba(124,58,237,0.45)', tag: 'New',
      },
      {
        id: 'remove_background', icon: '✨', title: 'Remove Background',
        desc: 'AI instantly removes the background from any photo — outputs a transparent PNG.',
        gradient: 'linear-gradient(135deg, #7c6fff 0%, #f472b6 100%)',
        glow: 'rgba(124,111,255,0.45)', tag: 'New',
      },
    ],
  },
];

/* ── Tool card ───────────────────────────────────────────────────── */
function ToolCard({ tool, idx, hovered, setHovered, onSelectTool }) {
  const isHov = hovered === tool.id;
  const Preview = PREVIEW_MAP[tool.id];
  return (
    <div
      key={tool.id}
      onClick={() => onSelectTool(tool)}
      onMouseEnter={() => setHovered(tool.id)}
      onMouseLeave={() => setHovered(null)}
      style={{
        position: 'relative', borderRadius: 22, padding: '26px 22px 22px',
        cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 0,
        overflow: 'hidden',
        background: isHov ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.07)',
        backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        border: `1px solid ${isHov ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.12)'}`,
        boxShadow: isHov
          ? `0 20px 60px ${tool.glow}, 0 0 0 1px rgba(255,255,255,0.06)`
          : '0 4px 24px rgba(0,0,0,0.20)',
        transform: isHov ? 'translateY(-6px) scale(1.012)' : 'translateY(0) scale(1)',
        transition: 'all .25s cubic-bezier(.4,0,.2,1)',
        animation: `fadeUp .5s ease ${idx * 0.07}s both`,
      }}
    >
      {/* Corner glow blob */}
      <div style={{
        position: 'absolute', top: -40, right: -40, width: 130, height: 130,
        borderRadius: '50%', background: tool.gradient,
        opacity: isHov ? 0.22 : 0.08, filter: 'blur(36px)',
        transition: 'opacity .3s ease', pointerEvents: 'none',
      }} />

      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 14, background: tool.gradient,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
          boxShadow: isHov ? `0 8px 24px ${tool.glow}` : `0 4px 12px ${tool.glow}80`,
          transition: 'box-shadow .25s ease', flexShrink: 0,
        }}>
          {tool.icon}
        </div>
        {tool.tag && (
          <div style={{
            padding: '3px 10px', borderRadius: 99,
            background: 'rgba(124,111,255,0.22)', border: '1px solid rgba(124,111,255,0.40)',
            color: '#c4b5fd', fontSize: 10, fontWeight: 700, letterSpacing: '0.5px',
          }}>
            {tool.tag}
          </div>
        )}
      </div>

      {/* Title + desc */}
      <div style={{ fontWeight: 800, fontSize: 16, color: '#fff', letterSpacing: '-0.3px', marginBottom: 6 }}>
        {tool.title}
      </div>
      <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.50)', lineHeight: 1.6, marginBottom: 14 }}>
        {tool.desc}
      </div>

      {/* Animated Preview */}
      <div style={{
        borderRadius: 12, background: 'rgba(0,0,0,0.22)', border: '1px solid rgba(255,255,255,0.08)',
        overflow: 'hidden', marginBottom: 14, padding: '4px 0 0', position: 'relative',
      }}>
        <div style={{
          position: 'absolute', top: 6, left: 8, fontSize: 9, fontWeight: 700,
          letterSpacing: '0.8px', color: 'rgba(255,255,255,0.30)', textTransform: 'uppercase',
        }}>preview</div>
        {Preview && <Preview active={isHov} />}
      </div>

      {/* CTA */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700,
        background: tool.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        marginTop: 'auto',
      }}>
        Use tool
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 22, height: 22, borderRadius: '50%',
          background: tool.gradient, WebkitTextFillColor: '#fff',
          fontSize: 13, flexShrink: 0, boxShadow: `0 2px 8px ${tool.glow}`,
          transform: isHov ? 'translateX(5px)' : 'translateX(0)', transition: 'transform .2s ease',
        }}>→</span>
      </div>

      {/* Bottom shine */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
        background: tool.gradient, opacity: isHov ? 1 : 0,
        transition: 'opacity .25s ease', borderRadius: '0 0 22px 22px',
      }} />
    </div>
  );
}

export default function HomePage({ onSelectTool }) {
  const [hovered, setHovered] = React.useState(null);

  return (
    <main style={{ flex: 1, padding: '60px 32px 80px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>

      {/* ── Hero ── */}
      <div style={{ textAlign: 'center', marginBottom: 64, animation: 'fadeUp .6s ease both' }}>
        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '6px 18px', borderRadius: 99,
          background: 'rgba(124,111,255,0.18)',
          border: '1px solid rgba(124,111,255,0.35)',
          color: '#c4b5fd', fontSize: 12, fontWeight: 700, letterSpacing: '0.5px',
          marginBottom: 24, backdropFilter: 'blur(8px)',
        }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#7c6fff', display: 'inline-block' }} />
          FREE · FAST · NO SIGN-UP
        </div>

        <h1 style={{
          fontSize: 'clamp(36px, 5.5vw, 62px)',
          fontWeight: 900, lineHeight: 1.1, letterSpacing: '-2px',
          background: 'linear-gradient(135deg, #ffffff 0%, #c4b5fd 60%, #a78bfa 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          Every PDF tool<br />you'll ever need
        </h1>

        <p style={{
          marginTop: 20, fontSize: 18, color: 'rgba(255,255,255,0.60)',
          maxWidth: 520, margin: '20px auto 0', lineHeight: 1.65,
        }}>
          Merge, split, compress, convert and rotate PDFs — all in one beautiful place. Free, forever.
        </p>
      </div>

      {/* ── Sections ── */}
      {SECTIONS.map((section, sIdx) => (
        <div key={section.label} style={{ marginBottom: 56 }}>
          {/* Section heading */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
            <div style={{ width: 4, height: 28, borderRadius: 99, background: section.accent, flexShrink: 0 }} />
            <h2 style={{
              fontSize: 20, fontWeight: 800, color: '#fff', letterSpacing: '-0.4px', margin: 0,
            }}>
              {section.label}
            </h2>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)', borderRadius: 99 }} />
          </div>

          {/* Cards grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
            gap: 22,
          }}>
            {section.tools.map((tool, idx) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                idx={sIdx * 4 + idx}
                hovered={hovered}
                setHovered={setHovered}
                onSelectTool={onSelectTool}
              />
            ))}
          </div>
        </div>
      ))}

      {/* ── Footer note ── */}
      <p style={{
        textAlign: 'center', marginTop: 32,
        color: 'rgba(255,255,255,0.28)', fontSize: 13, fontWeight: 500,
      }}>
        Files are processed securely and deleted after download.
      </p>
    </main>
  );
}
