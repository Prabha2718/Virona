import React, { useState, useCallback, useEffect } from 'react';
import DropZone from './DropZone';
import ProgressBar from './ProgressBar';
import FilePreview from './FilePreview';
import axios from 'axios';

/* ══════════════════════════════════════════════════════════════════
   TOOL PREVIEW ILLUSTRATIONS
   Each component renders an animated SVG that loops continuously
   showing what the tool does, displayed on the right side panel.
══════════════════════════════════════════════════════════════════ */

/* Inject preview keyframe animations once */
if (typeof document !== 'undefined' && !document.querySelector('#vtp-styles')) {
  const s = document.createElement('style');
  s.id = 'vtp-styles';
  s.textContent = `
    @keyframes vtp-merge-l    { 0%,100%{transform:translateX(0)}  55%{transform:translateX(28px)} }
    @keyframes vtp-merge-r    { 0%,100%{transform:translateX(0)}  55%{transform:translateX(-28px)} }
    @keyframes vtp-merge-pop  { 0%,40%{opacity:0;transform:scaleY(0.3) translateY(10px)} 70%,100%{opacity:1;transform:scaleY(1) translateY(0)} }
    @keyframes vtp-cut        { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(8px) rotate(-8deg)} }
    @keyframes vtp-slide-l    { 0%,35%{transform:translateX(0);opacity:1} 80%,100%{transform:translateX(-50px);opacity:0.7} }
    @keyframes vtp-slide-r    { 0%,35%{transform:translateX(0);opacity:1} 80%,100%{transform:translateX(50px);opacity:0.7} }
    @keyframes vtp-squish     { 0%,100%{transform:scaleY(1)}   55%{transform:scaleY(0.45)} }
    @keyframes vtp-pct        { 0%,40%{opacity:0} 70%,100%{opacity:1} }
    @keyframes vtp-arr-down   { 0%,100%{transform:translateY(-4px)} 50%{transform:translateY(4px)} }
    @keyframes vtp-line-grow  { 0%{width:0px} 100%{width:60px} }
    @keyframes vtp-stamp      { 0%,50%{opacity:0;transform:scale(1.5)} 85%,100%{opacity:1;transform:scale(1)} }
    @keyframes vtp-rotate-doc { 0%{transform:rotate(0deg)}  100%{transform:rotate(90deg)} }
    @keyframes vtp-orbit      { 0%{stroke-dashoffset:200} 100%{stroke-dashoffset:0} }
    @keyframes vtp-float      { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
    @keyframes vtp-pulse-ring { 0%{r:38;opacity:0.5} 100%{r:56;opacity:0} }
    @keyframes vtp-img-in     { 0%,40%{opacity:0;transform:scale(0.82)} 80%,100%{opacity:1;transform:scale(1)} }
    @keyframes vtp-pixel-pulse{ 0%,100%{opacity:0.35} 50%{opacity:1} }
    @keyframes vtp-slide-in-r { 0%{transform:translateX(22px);opacity:0} 65%,100%{transform:translateX(0);opacity:1} }
    @keyframes vtp-excel-row  { 0%{width:0px} 100%{width:44px} }
    @keyframes vtp-bar-bounce { 0%,100%{transform:scaleY(0.35)} 50%{transform:scaleY(1)} }
    @keyframes vtp-scan-line  { 0%{transform:translateY(0)} 100%{transform:translateY(130px)} }
    @keyframes vtp-text-row   { 0%{width:0px} 100%{width:var(--tw)} }
    @keyframes vtp-cursor     { 0%,100%{opacity:1} 50%{opacity:0} }
    @keyframes vtp-bg-fade    { 0%,30%{opacity:1} 80%,100%{opacity:0} }
    @keyframes vtp-subject-in { 0%,40%{filter:drop-shadow(0 0 0px #a78bfa)} 100%{filter:drop-shadow(0 0 10px #a78bfa)} }
    @keyframes vtp-checker    { 0%,40%{opacity:0} 80%,100%{opacity:1} }
    @keyframes vtp-eraser     { 0%{transform:translateX(-20px) translateY(-20px)} 100%{transform:translateX(20px) translateY(20px)} }
  `;
  document.head.appendChild(s);
}

/* ── Merge preview ─────────────────────────────────────────────── */
function PreviewMerge() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* left doc */}
      <g style={{ animation: 'vtp-merge-l 2.4s cubic-bezier(.4,0,.2,1) infinite', transformOrigin: '68px 90px' }}>
        <rect x="28" y="34" width="80" height="112" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        <rect x="40" y="52" width="54" height="5" rx="2.5" fill="rgba(255,255,255,0.40)" />
        <rect x="40" y="62" width="40" height="4" rx="2" fill="rgba(255,255,255,0.28)" />
        <rect x="40" y="71" width="48" height="4" rx="2" fill="rgba(255,255,255,0.20)" />
        <rect x="40" y="80" width="34" height="4" rx="2" fill="rgba(255,255,255,0.15)" />
        <rect x="40" y="89" width="44" height="4" rx="2" fill="rgba(255,255,255,0.12)" />
        <rect x="40" y="98" width="38" height="4" rx="2" fill="rgba(255,255,255,0.10)" />
      </g>
      {/* right doc */}
      <g style={{ animation: 'vtp-merge-r 2.4s cubic-bezier(.4,0,.2,1) infinite', transformOrigin: '212px 90px' }}>
        <rect x="172" y="34" width="80" height="112" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        <rect x="184" y="52" width="54" height="5" rx="2.5" fill="rgba(255,255,255,0.40)" />
        <rect x="184" y="62" width="44" height="4" rx="2" fill="rgba(255,255,255,0.28)" />
        <rect x="184" y="71" width="36" height="4" rx="2" fill="rgba(255,255,255,0.20)" />
        <rect x="184" y="80" width="50" height="4" rx="2" fill="rgba(255,255,255,0.15)" />
        <rect x="184" y="89" width="40" height="4" rx="2" fill="rgba(255,255,255,0.12)" />
        <rect x="184" y="98" width="30" height="4" rx="2" fill="rgba(255,255,255,0.10)" />
      </g>
      {/* merged result */}
      <g style={{ animation: 'vtp-merge-pop 2.4s cubic-bezier(.4,0,.2,1) infinite', transformOrigin: '140px 90px' }}>
        <rect x="100" y="24" width="80" height="132" rx="8" fill="url(#mg2)" stroke="rgba(167,139,250,0.55)" strokeWidth="2" />
        <rect x="113" y="42" width="54" height="5" rx="2.5" fill="rgba(255,255,255,0.70)" />
        <rect x="113" y="52" width="40" height="4" rx="2" fill="rgba(255,255,255,0.50)" />
        <rect x="113" y="61" width="48" height="4" rx="2" fill="rgba(255,255,255,0.40)" />
        <rect x="113" y="70" width="34" height="4" rx="2" fill="rgba(255,255,255,0.30)" />
        <rect x="113" y="79" width="50" height="4" rx="2" fill="rgba(255,255,255,0.25)" />
        <rect x="113" y="88" width="38" height="4" rx="2" fill="rgba(255,255,255,0.20)" />
        <rect x="113" y="97" width="44" height="4" rx="2" fill="rgba(255,255,255,0.16)" />
        <rect x="113" y="106" width="30" height="4" rx="2" fill="rgba(255,255,255,0.12)" />
      </g>
      {/* arrows */}
      <path d="M112 90 L102 90" stroke="rgba(167,139,250,0.6)" strokeWidth="2" strokeLinecap="round" />
      <path d="M105 85 L100 90 L105 95" stroke="rgba(167,139,250,0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M168 90 L178 90" stroke="rgba(167,139,250,0.6)" strokeWidth="2" strokeLinecap="round" />
      <path d="M175 85 L180 90 L175 95" stroke="rgba(167,139,250,0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <defs>
        <linearGradient id="mg2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7c6fff" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.5" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ── Split preview ─────────────────────────────────────────────── */
function PreviewSplit() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* source doc */}
      <rect x="100" y="14" width="80" height="100" rx="8" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
      <rect x="114" y="30" width="50" height="5" rx="2.5" fill="rgba(255,255,255,0.38)" />
      <rect x="114" y="40" width="38" height="4" rx="2" fill="rgba(255,255,255,0.25)" />
      <rect x="114" y="49" width="44" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
      <rect x="114" y="58" width="32" height="4" rx="2" fill="rgba(255,255,255,0.13)" />
      {/* dashed cut line */}
      <line x1="100" y1="72" x2="180" y2="72" stroke="#fb7185" strokeWidth="1.5" strokeDasharray="5 3" opacity="0.8" />
      {/* scissors */}
      <g style={{ animation: 'vtp-cut 1.8s ease-in-out infinite', transformOrigin: '140px 72px' }}>
        <circle cx="133" cy="76" r="5" fill="none" stroke="#fb7185" strokeWidth="2" />
        <circle cx="147" cy="76" r="5" fill="none" stroke="#fb7185" strokeWidth="2" />
        <line x1="136" y1="73" x2="154" y2="60" stroke="#fb7185" strokeWidth="2" strokeLinecap="round" />
        <line x1="144" y1="73" x2="126" y2="60" stroke="#fb7185" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* output page left */}
      <g style={{ animation: 'vtp-slide-l 1.8s ease-in-out infinite', transformOrigin: '66px 145px' }}>
        <rect x="26" y="122" width="80" height="50" rx="6" fill="rgba(244,63,94,0.22)" stroke="rgba(244,63,94,0.55)" strokeWidth="1.5" />
        <rect x="38" y="134" width="54" height="4" rx="2" fill="rgba(255,255,255,0.45)" />
        <rect x="38" y="142" width="40" height="4" rx="2" fill="rgba(255,255,255,0.28)" />
        <rect x="38" y="150" width="46" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
        <text x="66" y="138" textAnchor="middle" fontSize="8" fill="rgba(251,113,133,0.7)" fontWeight="700">pg 1</text>
      </g>
      {/* output page right */}
      <g style={{ animation: 'vtp-slide-r 1.8s ease-in-out infinite', transformOrigin: '214px 145px' }}>
        <rect x="174" y="122" width="80" height="50" rx="6" fill="rgba(244,63,94,0.22)" stroke="rgba(244,63,94,0.55)" strokeWidth="1.5" />
        <rect x="186" y="134" width="54" height="4" rx="2" fill="rgba(255,255,255,0.45)" />
        <rect x="186" y="142" width="40" height="4" rx="2" fill="rgba(255,255,255,0.28)" />
        <rect x="186" y="150" width="46" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
        <text x="214" y="138" textAnchor="middle" fontSize="8" fill="rgba(251,113,133,0.7)" fontWeight="700">pg 2</text>
      </g>
    </svg>
  );
}

/* ── Compress preview ──────────────────────────────────────────── */
function PreviewCompress() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* original (big) */}
      <g style={{ animation: 'vtp-squish 2.2s ease-in-out infinite', transformOrigin: '76px 90px' }}>
        <rect x="26" y="24" width="100" height="132" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        <rect x="38" y="42" width="74" height="6" rx="3" fill="rgba(255,255,255,0.40)" />
        <rect x="38" y="54" width="56" height="5" rx="2.5" fill="rgba(255,255,255,0.28)" />
        <rect x="38" y="64" width="66" height="5" rx="2.5" fill="rgba(255,255,255,0.20)" />
        <rect x="38" y="74" width="46" height="5" rx="2.5" fill="rgba(255,255,255,0.15)" />
        <rect x="38" y="84" width="60" height="5" rx="2.5" fill="rgba(255,255,255,0.12)" />
        <rect x="38" y="94" width="52" height="5" rx="2.5" fill="rgba(255,255,255,0.10)" />
        <rect x="38" y="104" width="40" height="5" rx="2.5" fill="rgba(255,255,255,0.08)" />
      </g>
      {/* arrows */}
      <g style={{ animation: 'vtp-arr-down 2.2s ease-in-out infinite' }}>
        <path d="M148 74 L158 84 L168 74" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M148 106 L158 96 L168 106" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <line x1="158" y1="84" x2="158" y2="96" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* compressed (small) */}
      <rect x="184" y="54" width="70" height="72" rx="8" fill="rgba(245,158,11,0.28)" stroke="rgba(251,191,36,0.60)" strokeWidth="1.5" />
      <rect x="196" y="68" width="44" height="5" rx="2.5" fill="rgba(255,255,255,0.55)" />
      <rect x="196" y="78" width="34" height="4" rx="2" fill="rgba(255,255,255,0.38)" />
      <rect x="196" y="87" width="40" height="4" rx="2" fill="rgba(255,255,255,0.28)" />
      <rect x="196" y="96" width="28" height="4" rx="2" fill="rgba(255,255,255,0.20)" />
      {/* -60% badge */}
      <g style={{ animation: 'vtp-pct 2.2s ease-in-out infinite' }}>
        <rect x="190" y="136" width="56" height="22" rx="11" fill="rgba(245,158,11,0.85)" />
        <text x="218" y="152" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="900">-60% size</text>
      </g>
    </svg>
  );
}

/* ── PDF → Word preview ────────────────────────────────────────── */
function PreviewPdfToWord() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* PDF doc */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite', transformOrigin: '70px 90px' }}>
        <rect x="20" y="24" width="100" height="132" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        <rect x="20" y="24" width="100" height="28" rx="8" fill="rgba(255,255,255,0.07)" />
        <rect x="20" y="44" width="100" height="8" fill="rgba(255,255,255,0.07)" />
        <text x="70" y="44" textAnchor="middle" fontSize="13" fill="#fb7185" fontWeight="900">PDF</text>
        <rect x="34" y="62" width="72" height="5" rx="2.5" fill="rgba(255,255,255,0.32)" />
        <rect x="34" y="72" width="56" height="4" rx="2" fill="rgba(255,255,255,0.22)" />
        <rect x="34" y="81" width="64" height="4" rx="2" fill="rgba(255,255,255,0.16)" />
        <rect x="34" y="90" width="44" height="4" rx="2" fill="rgba(255,255,255,0.12)" />
        <rect x="34" y="99" width="60" height="4" rx="2" fill="rgba(255,255,255,0.10)" />
        <rect x="34" y="108" width="50" height="4" rx="2" fill="rgba(255,255,255,0.08)" />
      </g>
      {/* animated dashed arrow */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite' }}>
        <line x1="128" y1="90" x2="158" y2="90" stroke="rgba(52,211,153,0.70)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 3" />
        <path d="M153 84 L160 90 L153 96" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* Word doc */}
      <rect x="164" y="24" width="100" height="132" rx="8" fill="rgba(16,185,129,0.18)" stroke="rgba(52,211,153,0.50)" strokeWidth="1.5" />
      <rect x="164" y="24" width="100" height="28" rx="8" fill="rgba(16,185,129,0.22)" />
      <rect x="164" y="44" width="100" height="8" fill="rgba(16,185,129,0.22)" />
      <text x="214" y="44" textAnchor="middle" fontSize="13" fill="#34d399" fontWeight="900">DOCX</text>
      {/* lines appearing one by one */}
      <rect x="178" y="62" rx="2.5" height="5" fill="rgba(52,211,153,0.60)" style={{ animation: 'vtp-line-grow 2s ease-in-out 0s infinite' }} />
      <rect x="178" y="72" rx="2" height="4" fill="rgba(52,211,153,0.45)" style={{ animation: 'vtp-line-grow 2s ease-in-out 0.2s infinite' }} />
      <rect x="178" y="81" rx="2" height="4" fill="rgba(52,211,153,0.35)" style={{ animation: 'vtp-line-grow 2s ease-in-out 0.4s infinite' }} />
      <rect x="178" y="90" rx="2" height="4" fill="rgba(52,211,153,0.28)" style={{ animation: 'vtp-line-grow 2s ease-in-out 0.6s infinite' }} />
      <rect x="178" y="99" rx="2" height="4" fill="rgba(52,211,153,0.20)" style={{ animation: 'vtp-line-grow 2s ease-in-out 0.8s infinite' }} />
      <rect x="178" y="108" rx="2" height="4" fill="rgba(52,211,153,0.14)" style={{ animation: 'vtp-line-grow 2s ease-in-out 1.0s infinite' }} />
    </svg>
  );
}

/* ── Word → PDF preview ────────────────────────────────────────── */
function PreviewWordToPdf() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* Word doc */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite', transformOrigin: '70px 90px' }}>
        <rect x="20" y="24" width="100" height="132" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        <rect x="20" y="24" width="100" height="28" rx="8" fill="rgba(59,130,246,0.18)" />
        <rect x="20" y="44" width="100" height="8" fill="rgba(59,130,246,0.18)" />
        <text x="70" y="44" textAnchor="middle" fontSize="13" fill="#60a5fa" fontWeight="900">DOCX</text>
        <rect x="34" y="62" width="72" height="5" rx="2.5" fill="rgba(255,255,255,0.32)" />
        <rect x="34" y="72" width="56" height="4" rx="2" fill="rgba(255,255,255,0.22)" />
        <rect x="34" y="81" width="64" height="4" rx="2" fill="rgba(255,255,255,0.16)" />
        <rect x="34" y="90" width="44" height="4" rx="2" fill="rgba(255,255,255,0.12)" />
        <rect x="34" y="99" width="60" height="4" rx="2" fill="rgba(255,255,255,0.10)" />
        <rect x="34" y="108" width="50" height="4" rx="2" fill="rgba(255,255,255,0.08)" />
      </g>
      {/* animated arrow */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite' }}>
        <line x1="128" y1="90" x2="158" y2="90" stroke="rgba(251,146,60,0.70)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 3" />
        <path d="M153 84 L160 90 L153 96" stroke="#fb923c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* PDF output */}
      <rect x="164" y="24" width="100" height="132" rx="8" fill="rgba(249,115,22,0.18)" stroke="rgba(251,146,60,0.50)" strokeWidth="1.5" />
      <rect x="164" y="24" width="100" height="28" rx="8" fill="rgba(249,115,22,0.25)" />
      <rect x="164" y="44" width="100" height="8" fill="rgba(249,115,22,0.25)" />
      <text x="214" y="44" textAnchor="middle" fontSize="13" fill="#fb923c" fontWeight="900">PDF</text>
      <rect x="178" y="62" width="72" height="5" rx="2.5" fill="rgba(255,255,255,0.38)" />
      <rect x="178" y="72" width="56" height="4" rx="2" fill="rgba(255,255,255,0.26)" />
      <rect x="178" y="81" width="64" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
      <rect x="178" y="90" width="44" height="4" rx="2" fill="rgba(255,255,255,0.14)" />
      {/* stamp animation */}
      <g style={{ animation: 'vtp-stamp 2s ease-in-out infinite', transformOrigin: '214px 116px' }}>
        <rect x="182" y="104" width="64" height="28" rx="6" fill="none" stroke="rgba(251,146,60,0.70)" strokeWidth="2" />
        <text x="214" y="122" textAnchor="middle" fontSize="11" fill="rgba(251,146,60,0.90)" fontWeight="800">✓ SEALED</text>
      </g>
    </svg>
  );
}

/* ── Rotate preview ────────────────────────────────────────────── */
function PreviewRotate() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* pulse ring */}
      <circle cx="140" cy="90" r="38" fill="none" stroke="rgba(96,165,250,0.18)" strokeWidth="2"
        style={{ animation: 'vtp-pulse-ring 2s ease-out infinite' }} />
      {/* rotating page */}
      <g style={{ animation: 'vtp-rotate-doc 2.4s cubic-bezier(.4,0,.2,1) infinite', transformOrigin: '140px 90px' }}>
        <rect x="100" y="50" width="80" height="80" rx="8" fill="rgba(59,130,246,0.22)" stroke="rgba(96,165,250,0.55)" strokeWidth="2" />
        <rect x="113" y="66" width="52" height="5" rx="2.5" fill="rgba(255,255,255,0.55)" />
        <rect x="113" y="76" width="40" height="4" rx="2" fill="rgba(255,255,255,0.38)" />
        <rect x="113" y="85" width="48" height="4" rx="2" fill="rgba(255,255,255,0.28)" />
        <rect x="113" y="94" width="36" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
        <rect x="113" y="103" width="44" height="4" rx="2" fill="rgba(255,255,255,0.12)" />
      </g>
      {/* orbit arc left */}
      <path d="M72 56 Q56 90 72 124" stroke="rgba(96,165,250,0.5)" strokeWidth="2.5" fill="none" strokeLinecap="round"
        strokeDasharray="60" style={{ animation: 'vtp-orbit 2.4s ease infinite' }} />
      <path d="M68 52 L73 60 L80 55" stroke="rgba(96,165,250,0.6)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* orbit arc right */}
      <path d="M208 124 Q224 90 208 56" stroke="rgba(96,165,250,0.5)" strokeWidth="2.5" fill="none" strokeLinecap="round"
        strokeDasharray="60" style={{ animation: 'vtp-orbit 2.4s ease infinite' }} />
      <path d="M212 128 L207 120 L200 125" stroke="rgba(96,165,250,0.6)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* 90° label */}
      <text x="140" y="168" textAnchor="middle" fontSize="12" fill="rgba(96,165,250,0.80)" fontWeight="800">90° / 180° / 270°</text>
    </svg>
  );
}

/* ── JPG → PDF preview ─────────────────────────────────────────── */
function PreviewJpgToPdf() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* Image source */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite', transformOrigin: '70px 90px' }}>
        <rect x="20" y="24" width="100" height="100" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        <rect x="20" y="24" width="100" height="70" rx="8" fill="rgba(236,72,153,0.12)" />
        <circle cx="50" cy="54" r="12" fill="rgba(236,72,153,0.40)" />
        <path d="M20 88 L48 60 L68 78 L84 62 L120 88" stroke="rgba(236,72,153,0.65)" strokeWidth="2.5" fill="rgba(236,72,153,0.18)" strokeLinejoin="round" />
        <text x="70" y="112" textAnchor="middle" fontSize="14" fill="#f472b6" fontWeight="900">JPG</text>
        <text x="70" y="128" textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.35)" fontWeight="600">image file</text>
      </g>
      {/* Arrow */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite' }}>
        <line x1="128" y1="74" x2="156" y2="74" stroke="rgba(236,72,153,0.65)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 3" />
        <path d="M151 68 L158 74 L151 80" stroke="#f472b6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* PDF output */}
      <g style={{ animation: 'vtp-img-in 2s ease-in-out infinite', transformOrigin: '214px 90px' }}>
        <rect x="164" y="24" width="96" height="132" rx="8" fill="rgba(236,72,153,0.18)" stroke="rgba(244,114,182,0.50)" strokeWidth="1.5" />
        <rect x="164" y="24" width="96" height="28" rx="8" fill="rgba(236,72,153,0.22)" />
        <rect x="164" y="44" width="96" height="8" fill="rgba(236,72,153,0.22)" />
        <text x="212" y="44" textAnchor="middle" fontSize="14" fill="#f472b6" fontWeight="900">PDF</text>
        <rect x="178" y="62" width="68" height="52" rx="5" fill="rgba(236,72,153,0.12)" />
        <circle cx="196" cy="80" r="8" fill="rgba(236,72,153,0.35)" />
        <path d="M178 108 L194 88 L206 100 L216 88 L260 108" stroke="rgba(236,72,153,0.50)" strokeWidth="2" fill="rgba(236,72,153,0.12)" strokeLinejoin="round" />
        <rect x="178" y="122" width="68" height="4" rx="2" fill="rgba(255,255,255,0.30)" />
        <rect x="178" y="130" width="52" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
        <rect x="178" y="138" width="60" height="4" rx="2" fill="rgba(255,255,255,0.12)" />
      </g>
    </svg>
  );
}

/* ── PDF → JPG preview ─────────────────────────────────────────── */
function PreviewPdfToJpg() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* PDF source */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite', transformOrigin: '70px 90px' }}>
        <rect x="20" y="24" width="100" height="132" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        <rect x="20" y="24" width="100" height="28" rx="8" fill="rgba(244,63,94,0.18)" />
        <rect x="20" y="44" width="100" height="8" fill="rgba(244,63,94,0.18)" />
        <text x="70" y="44" textAnchor="middle" fontSize="14" fill="#fb7185" fontWeight="900">PDF</text>
        <rect x="34" y="62" width="72" height="5" rx="2.5" fill="rgba(255,255,255,0.30)" />
        <rect x="34" y="72" width="56" height="4" rx="2" fill="rgba(255,255,255,0.20)" />
        <rect x="34" y="81" width="64" height="4" rx="2" fill="rgba(255,255,255,0.14)" />
      </g>
      {/* Arrow */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite' }}>
        <line x1="128" y1="90" x2="156" y2="90" stroke="rgba(244,114,182,0.65)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 3" />
        <path d="M151 84 L158 90 L151 96" stroke="#f472b6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* Multiple JPG outputs */}
      <g style={{ animation: 'vtp-slide-in-r 2s ease-in-out infinite', transformOrigin: '214px 90px' }}>
        {/* page 3 (back) */}
        <rect x="184" y="38" width="80" height="84" rx="7" fill="rgba(219,39,119,0.10)" stroke="rgba(219,39,119,0.25)" strokeWidth="1" />
        {/* page 2 */}
        <rect x="176" y="30" width="80" height="84" rx="7" fill="rgba(219,39,119,0.14)" stroke="rgba(219,39,119,0.35)" strokeWidth="1.2" />
        {/* page 1 (front) */}
        <rect x="168" y="22" width="80" height="84" rx="7" fill="rgba(219,39,119,0.20)" stroke="rgba(244,114,182,0.55)" strokeWidth="1.5" />
        <rect x="174" y="28" width="68" height="48" rx="4" fill="rgba(219,39,119,0.15)" />
        <circle cx="190" cy="44" r="7" fill="rgba(244,114,182,0.45)" />
        <path d="M174 70 L188 52 L198 64 L208 52 L236 70" stroke="rgba(244,114,182,0.60)" strokeWidth="2" fill="rgba(219,39,119,0.15)" strokeLinejoin="round" />
        <text x="208" y="98" textAnchor="middle" fontSize="11" fill="#f472b6" fontWeight="900">JPG</text>
        <text x="208" y="112" textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.35)">pages → images</text>
      </g>
      {/* pixel-pulse effect */}
      <g style={{ animation: 'vtp-pixel-pulse 1.4s ease-in-out infinite', transformOrigin: '208px 44px' }}>
        <rect x="196" y="36" width="6" height="6" rx="1" fill="rgba(244,114,182,0.5)" />
        <rect x="206" y="30" width="4" height="4" rx="1" fill="rgba(244,114,182,0.35)" />
        <rect x="218" y="34" width="5" height="5" rx="1" fill="rgba(244,114,182,0.45)" />
      </g>
    </svg>
  );
}

/* ── PPTX → PDF preview ────────────────────────────────────────── */
function PreviewPptxToPdf() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* PPTX slide */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite', transformOrigin: '70px 80px' }}>
        <rect x="14" y="20" width="112" height="84" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        <rect x="14" y="20" width="112" height="24" rx="8" fill="rgba(234,88,12,0.28)" />
        <rect x="14" y="36" width="112" height="8" fill="rgba(234,88,12,0.28)" />
        <text x="70" y="36" textAnchor="middle" fontSize="13" fill="#fb923c" fontWeight="900">PPTX</text>
        <rect x="28" y="52" width="84" height="6" rx="3" fill="rgba(255,255,255,0.40)" />
        <rect x="28" y="62" width="64" height="5" rx="2.5" fill="rgba(255,255,255,0.28)" />
        <rect x="28" y="71" width="76" height="5" rx="2.5" fill="rgba(255,255,255,0.20)" />
        <rect x="28" y="80" width="54" height="5" rx="2.5" fill="rgba(255,255,255,0.14)" />
        <text x="70" y="118" textAnchor="middle" fontSize="9" fill="rgba(251,146,60,0.60)" fontWeight="600">presentation slide</text>
      </g>
      {/* Arrow */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite' }}>
        <line x1="134" y1="82" x2="156" y2="82" stroke="rgba(251,146,60,0.65)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 3" />
        <path d="M151 76 L158 82 L151 88" stroke="#fb923c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* PDF output */}
      <g style={{ animation: 'vtp-slide-in-r 2s ease-in-out infinite', transformOrigin: '214px 90px' }}>
        <rect x="164" y="24" width="100" height="132" rx="8" fill="rgba(234,88,12,0.18)" stroke="rgba(251,146,60,0.50)" strokeWidth="1.5" />
        <rect x="164" y="24" width="100" height="28" rx="8" fill="rgba(234,88,12,0.25)" />
        <rect x="164" y="44" width="100" height="8" fill="rgba(234,88,12,0.25)" />
        <text x="214" y="44" textAnchor="middle" fontSize="13" fill="#fb923c" fontWeight="900">PDF</text>
        <rect x="178" y="62" width="72" height="5" rx="2.5" fill="rgba(255,255,255,0.45)" />
        <rect x="178" y="72" width="56" height="4" rx="2" fill="rgba(255,255,255,0.32)" />
        <rect x="178" y="81" width="64" height="4" rx="2" fill="rgba(255,255,255,0.22)" />
        <rect x="178" y="90" width="44" height="4" rx="2" fill="rgba(255,255,255,0.16)" />
        <rect x="178" y="99" width="60" height="4" rx="2" fill="rgba(255,255,255,0.12)" />
        <g style={{ animation: 'vtp-stamp 2s ease-in-out infinite', transformOrigin: '214px 130px' }}>
          <rect x="182" y="118" width="64" height="26" rx="6" fill="none" stroke="rgba(251,146,60,0.65)" strokeWidth="2" />
          <text x="214" y="135" textAnchor="middle" fontSize="10" fill="rgba(251,146,60,0.90)" fontWeight="800">✓ READY</text>
        </g>
      </g>
    </svg>
  );
}

/* ── PDF → PPTX preview ────────────────────────────────────────── */
function PreviewPdfToPptx() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* PDF source */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite', transformOrigin: '70px 90px' }}>
        <rect x="20" y="24" width="100" height="132" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        <rect x="20" y="24" width="100" height="28" rx="8" fill="rgba(244,63,94,0.18)" />
        <rect x="20" y="44" width="100" height="8" fill="rgba(244,63,94,0.18)" />
        <text x="70" y="44" textAnchor="middle" fontSize="13" fill="#fb7185" fontWeight="900">PDF</text>
        <rect x="34" y="62" width="72" height="5" rx="2.5" fill="rgba(255,255,255,0.30)" />
        <rect x="34" y="72" width="56" height="4" rx="2" fill="rgba(255,255,255,0.20)" />
        <rect x="34" y="81" width="64" height="4" rx="2" fill="rgba(255,255,255,0.14)" />
      </g>
      {/* Arrow */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite' }}>
        <line x1="128" y1="90" x2="156" y2="90" stroke="rgba(251,146,60,0.65)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 3" />
        <path d="M151 84 L158 90 L151 96" stroke="#fb923c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* PPTX slides (stacked) */}
      <g style={{ animation: 'vtp-slide-in-r 2s ease-in-out infinite', transformOrigin: '214px 90px' }}>
        <rect x="184" y="46" width="76" height="58" rx="6" fill="rgba(234,88,12,0.10)" stroke="rgba(234,88,12,0.22)" strokeWidth="1" />
        <rect x="178" y="38" width="76" height="58" rx="6" fill="rgba(234,88,12,0.14)" stroke="rgba(234,88,12,0.30)" strokeWidth="1.2" />
        <rect x="172" y="30" width="76" height="58" rx="6" fill="rgba(234,88,12,0.22)" stroke="rgba(251,146,60,0.52)" strokeWidth="1.5" />
        <rect x="172" y="30" width="76" height="18" rx="6" fill="rgba(234,88,12,0.35)" />
        <rect x="172" y="42" width="76" height="6" fill="rgba(234,88,12,0.35)" />
        <text x="210" y="43" textAnchor="middle" fontSize="11" fill="#fb923c" fontWeight="900">PPTX</text>
        <rect x="180" y="54" width="60" height="4" rx="2" fill="rgba(255,255,255,0.40)" />
        <rect x="180" y="62" width="46" height="4" rx="2" fill="rgba(255,255,255,0.28)" />
        <rect x="180" y="70" width="52" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
        <text x="210" y="114" textAnchor="middle" fontSize="8" fill="rgba(251,146,60,0.55)">editable slides</text>
      </g>
    </svg>
  );
}

/* ── Excel → PDF preview ───────────────────────────────────────── */
function PreviewExcelToPdf() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* Spreadsheet */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite', transformOrigin: '70px 90px' }}>
        <rect x="14" y="24" width="112" height="132" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        {/* column/row headers */}
        <rect x="14" y="24" width="112" height="20" rx="8" fill="rgba(21,128,61,0.28)" />
        <rect x="14" y="36" width="112" height="8" fill="rgba(21,128,61,0.28)" />
        <text x="70" y="38" textAnchor="middle" fontSize="11" fill="#4ade80" fontWeight="900">XLSX</text>
        {/* horizontal grid */}
        {[52, 64, 76, 88, 100, 112, 124].map(y => (
          <line key={y} x1="14" y1={y} x2="126" y2={y} stroke="rgba(74,222,128,0.18)" strokeWidth="1" />
        ))}
        {/* vertical grid */}
        {[56, 84].map(x => (
          <line key={x} x1={x} y1="44" x2={x} y2="132" stroke="rgba(74,222,128,0.15)" strokeWidth="1" />
        ))}
        {/* data cells */}
        <g style={{ animation: 'vtp-excel-row 2s ease-in-out infinite alternate' }}>
          <rect x="18" y="46" rx="2" height="5" fill="rgba(74,222,128,0.55)" />
          <rect x="18" y="58" rx="2" height="5" fill="rgba(74,222,128,0.40)" />
          <rect x="18" y="70" rx="2" height="5" fill="rgba(74,222,128,0.32)" />
          <rect x="18" y="82" rx="2" height="5" fill="rgba(74,222,128,0.25)" />
        </g>
        <rect x="60" y="46" width="24" height="5" rx="2" fill="rgba(74,222,128,0.35)" />
        <rect x="60" y="58" width="18" height="5" rx="2" fill="rgba(74,222,128,0.25)" />
        <rect x="60" y="70" width="22" height="5" rx="2" fill="rgba(74,222,128,0.18)" />
        <rect x="88" y="46" width="30" height="5" rx="2" fill="rgba(74,222,128,0.30)" />
        <rect x="88" y="58" width="24" height="5" rx="2" fill="rgba(74,222,128,0.22)" />
        <rect x="88" y="70" width="28" height="5" rx="2" fill="rgba(74,222,128,0.15)" />
        {/* bar chart preview */}
        <g style={{ transformOrigin: '70px 125px' }}>
          {[
            { x: 28, h: 22, delay: '0s' },
            { x: 44, h: 14, delay: '0.15s' },
            { x: 60, h: 30, delay: '0.30s' },
            { x: 76, h: 18, delay: '0.45s' },
            { x: 92, h: 26, delay: '0.60s' },
          ].map(({ x, h, delay }) => (
            <rect key={x} x={x} y={132 - h} width="10" height={h} rx="2"
              fill="rgba(74,222,128,0.45)"
              style={{ animation: `vtp-bar-bounce 1.8s ease-in-out ${delay} infinite`, transformOrigin: `${x + 5}px 132px` }} />
          ))}
          <line x1="18" y1="132" x2="108" y2="132" stroke="rgba(74,222,128,0.35)" strokeWidth="1.5" />
        </g>
      </g>
      {/* Arrow */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite' }}>
        <line x1="134" y1="90" x2="156" y2="90" stroke="rgba(74,222,128,0.65)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 3" />
        <path d="M151 84 L158 90 L151 96" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* PDF output */}
      <g style={{ animation: 'vtp-img-in 2s ease-in-out infinite', transformOrigin: '214px 90px' }}>
        <rect x="164" y="24" width="100" height="132" rx="8" fill="rgba(21,128,61,0.18)" stroke="rgba(74,222,128,0.50)" strokeWidth="1.5" />
        <rect x="164" y="24" width="100" height="28" rx="8" fill="rgba(21,128,61,0.25)" />
        <rect x="164" y="44" width="100" height="8" fill="rgba(21,128,61,0.25)" />
        <text x="214" y="44" textAnchor="middle" fontSize="13" fill="#4ade80" fontWeight="900">PDF</text>
        <rect x="178" y="62" width="72" height="5" rx="2.5" fill="rgba(255,255,255,0.42)" />
        <rect x="178" y="72" width="56" height="4" rx="2" fill="rgba(255,255,255,0.28)" />
        <rect x="178" y="81" width="64" height="4" rx="2" fill="rgba(255,255,255,0.20)" />
        {/* mini chart in pdf */}
        {[{ x: 182, h: 18 }, { x: 196, h: 12 }, { x: 210, h: 24 }, { x: 224, h: 16 }, { x: 238, h: 20 }].map(({ x, h }) => (
          <rect key={x} x={x} y={118 - h} width="9" height={h} rx="2" fill="rgba(74,222,128,0.40)" />
        ))}
        <line x1="178" y1="118" x2="252" y2="118" stroke="rgba(74,222,128,0.35)" strokeWidth="1.2" />
        <rect x="178" y="126" width="44" height="4" rx="2" fill="rgba(255,255,255,0.20)" />
        <rect x="178" y="134" width="60" height="4" rx="2" fill="rgba(255,255,255,0.14)" />
      </g>
    </svg>
  );
}

/* ── PDF → Excel preview ───────────────────────────────────────── */
function PreviewPdfToExcel() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* PDF source */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite', transformOrigin: '70px 90px' }}>
        <rect x="20" y="24" width="100" height="132" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        <rect x="20" y="24" width="100" height="28" rx="8" fill="rgba(244,63,94,0.18)" />
        <rect x="20" y="44" width="100" height="8" fill="rgba(244,63,94,0.18)" />
        <text x="70" y="44" textAnchor="middle" fontSize="13" fill="#fb7185" fontWeight="900">PDF</text>
        {/* table-like content in PDF */}
        {[60, 70, 80, 90, 100].map((y, i) => (
          <rect key={y} x="34" y={y} width={[72, 56, 64, 44, 60][i]} height="4" rx="2" fill={`rgba(255,255,255,${[0.30, 0.22, 0.16, 0.12, 0.10][i]})`} />
        ))}
        <line x1="34" y1="112" x2="106" y2="112" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="3 2" />
        {[120, 128, 136, 144].map((y, i) => (
          <rect key={y} x="34" y={y} width={[72, 56, 64, 44][i]} height="4" rx="2" fill={`rgba(255,255,255,${[0.25, 0.18, 0.12, 0.08][i]})`} />
        ))}
      </g>
      {/* Arrow */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite' }}>
        <line x1="128" y1="90" x2="156" y2="90" stroke="rgba(74,222,128,0.65)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 3" />
        <path d="M151 84 L158 90 L151 96" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* Excel output */}
      <g style={{ animation: 'vtp-slide-in-r 2s ease-in-out infinite', transformOrigin: '214px 90px' }}>
        <rect x="164" y="24" width="100" height="132" rx="8" fill="rgba(21,128,61,0.18)" stroke="rgba(74,222,128,0.50)" strokeWidth="1.5" />
        <rect x="164" y="24" width="100" height="20" rx="8" fill="rgba(21,128,61,0.28)" />
        <rect x="164" y="38" width="100" height="6" fill="rgba(21,128,61,0.28)" />
        <text x="214" y="38" textAnchor="middle" fontSize="11" fill="#4ade80" fontWeight="900">XLSX</text>
        {/* grid lines */}
        {[50, 62, 74, 86, 98, 110, 122].map(y => (
          <line key={y} x1="164" y1={y} x2="264" y2={y} stroke="rgba(74,222,128,0.18)" strokeWidth="1" />
        ))}
        <line x1="210" y1="44" x2="210" y2="156" stroke="rgba(74,222,128,0.14)" strokeWidth="1" />
        <line x1="237" y1="44" x2="237" y2="156" stroke="rgba(74,222,128,0.12)" strokeWidth="1" />
        {/* data cells appearing */}
        <g style={{ animation: 'vtp-excel-row 2s ease-in-out infinite alternate' }}>
          <rect x="168" y="52" rx="2" height="5" fill="rgba(74,222,128,0.55)" />
          <rect x="168" y="64" rx="2" height="5" fill="rgba(74,222,128,0.42)" />
          <rect x="168" y="76" rx="2" height="5" fill="rgba(74,222,128,0.32)" />
          <rect x="168" y="88" rx="2" height="5" fill="rgba(74,222,128,0.24)" />
        </g>
        <rect x="214" y="52" width="20" height="5" rx="2" fill="rgba(74,222,128,0.35)" />
        <rect x="214" y="64" width="14" height="5" rx="2" fill="rgba(74,222,128,0.25)" />
        <rect x="214" y="76" width="18" height="5" rx="2" fill="rgba(74,222,128,0.18)" />
        <rect x="241" y="52" width="18" height="5" rx="2" fill="rgba(74,222,128,0.30)" />
        <rect x="241" y="64" width="12" height="5" rx="2" fill="rgba(74,222,128,0.22)" />
        <rect x="241" y="76" width="16" height="5" rx="2" fill="rgba(74,222,128,0.15)" />
        <text x="214" y="148" textAnchor="middle" fontSize="9" fill="rgba(74,222,128,0.65)" fontWeight="700">data extracted ✓</text>
      </g>
    </svg>
  );
}

/* ── Image → Text (OCR) preview ────────────────────────────────── */
function PreviewImageToText() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* Source image frame */}
      <g style={{ animation: 'vtp-float 2.2s ease-in-out infinite', transformOrigin: '70px 90px' }}>
        <rect x="20" y="20" width="100" height="140" rx="8" fill="rgba(99,102,241,0.15)" stroke="rgba(255,255,255,0.20)" strokeWidth="1.5" />
        {/* sky */}
        <rect x="20" y="20" width="100" height="60" rx="8" fill="rgba(14,165,233,0.25)" />
        <rect x="20" y="72" width="100" height="8" fill="rgba(14,165,233,0.25)" />
        {/* sun */}
        <circle cx="100" cy="40" r="10" fill="rgba(251,191,36,0.55)" />
        {/* mountains */}
        <polygon points="30,80 55,48 80,80" fill="rgba(99,102,241,0.55)" />
        <polygon points="60,80 85,52 110,80" fill="rgba(99,102,241,0.40)" />
        {/* ground */}
        <rect x="20" y="78" width="100" height="6" fill="rgba(34,197,94,0.38)" />
        {/* scanning line */}
        <line x1="20" y1="30" x2="120" y2="30" stroke="rgba(167,139,250,0.90)" strokeWidth="2"
          style={{ animation: 'vtp-scan-line 2.2s linear 0.2s infinite' }} />
        {/* text rows */}
        {[96, 106, 116, 126, 136, 146].map((y, i) => (
          <rect key={y} x="28" y={y} width={[80, 62, 72, 50, 66, 44][i]} height="4" rx="2" fill={`rgba(255,255,255,${0.30 - i * 0.03})`} />
        ))}
      </g>

      {/* Arrow */}
      <g style={{ animation: 'vtp-float 2.2s ease-in-out infinite' }}>
        <line x1="128" y1="90" x2="152" y2="90" stroke="rgba(167,139,250,0.65)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 3" />
        <path d="M147 84 L154 90 L147 96" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>

      {/* TXT output doc */}
      <g style={{ animation: 'vtp-slide-in-r 2.2s ease-in-out infinite', transformOrigin: '214px 90px' }}>
        <rect x="162" y="20" width="100" height="140" rx="8" fill="rgba(124,111,255,0.15)" stroke="rgba(167,139,250,0.45)" strokeWidth="1.5" />
        <rect x="162" y="20" width="100" height="26" rx="8" fill="rgba(124,111,255,0.30)" />
        <rect x="162" y="38" width="100" height="8" fill="rgba(124,111,255,0.30)" />
        <text x="212" y="38" textAnchor="middle" fontSize="11" fill="#c4b5fd" fontWeight="900">TXT</text>
        {[50, 62, 74, 86, 98, 110, 122].map((y, i) => (
          <rect key={y} x="174" y={y} rx="2" height="5"
            fill={`rgba(196,181,253,${0.55 - i * 0.06})`}
            style={{ animation: `vtp-line-grow 2.2s ease-in-out ${(i * 0.12).toFixed(2)}s infinite` }} />
        ))}
        <rect x="174" y="132" width="2" height="10" rx="1" fill="#a78bfa"
          style={{ animation: 'vtp-cursor 1s step-end infinite' }} />
        <text x="212" y="155" textAnchor="middle" fontSize="9" fill="rgba(167,139,250,0.65)" fontWeight="700">text extracted ✓</text>
      </g>
    </svg>
  );
}

/* ── Remove Background preview ─────────────────────────────────── */
function PreviewRemoveBackground() {
  return (
    <svg viewBox="0 0 280 180" width="100%" style={{ maxHeight: 180 }}>
      {/* Original with background */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite', transformOrigin: '70px 90px' }}>
        <rect x="20" y="20" width="100" height="140" rx="8" fill="rgba(14,165,233,0.28)" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
        {/* Background fade-out */}
        <rect x="20" y="20" width="100" height="140" rx="8" fill="rgba(14,165,233,0.28)"
          style={{ animation: 'vtp-bg-fade 2s ease-in-out infinite' }} />
        {/* Person silhouette */}
        <ellipse cx="70" cy="62" rx="18" ry="18" fill="rgba(251,191,36,0.80)" />
        <rect x="50" y="78" width="40" height="48" rx="10" fill="rgba(124,111,255,0.80)" />
        <rect x="38" y="80" width="13" height="35" rx="6.5" fill="rgba(124,111,255,0.70)" />
        <rect x="89" y="80" width="13" height="35" rx="6.5" fill="rgba(124,111,255,0.70)" />
        <rect x="54" y="124" width="14" height="28" rx="7" fill="rgba(99,102,241,0.80)" />
        <rect x="72" y="124" width="14" height="28" rx="7" fill="rgba(99,102,241,0.80)" />
      </g>

      {/* Arrow + wand */}
      <g style={{ animation: 'vtp-float 2s ease-in-out infinite' }}>
        <line x1="128" y1="90" x2="152" y2="90" stroke="rgba(167,139,250,0.65)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 3" />
        <path d="M147 84 L154 90 L147 96" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <line x1="134" y1="80" x2="147" y2="67" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
        <circle cx="147" cy="66" r="3" fill="#fbbf24" />
      </g>

      {/* Output — checkerboard transparency */}
      <g style={{ animation: 'vtp-slide-in-r 2s ease-in-out infinite', transformOrigin: '214px 90px' }}>
        <clipPath id="rmbg-clip">
          <rect x="162" y="20" width="100" height="140" rx="8" />
        </clipPath>
        <g clipPath="url(#rmbg-clip)" style={{ animation: 'vtp-checker 2s ease-in-out infinite' }}>
          {Array.from({ length: 10 }, (_, row) =>
            Array.from({ length: 7 }, (_, col) =>
              (row + col) % 2 === 0 ? (
                <rect key={`${row}-${col}`}
                  x={162 + col * 15} y={20 + row * 15}
                  width="15" height="15"
                  fill="rgba(255,255,255,0.07)" />
              ) : null
            )
          )}
        </g>
        <rect x="162" y="20" width="100" height="140" rx="8" fill="none" stroke="rgba(167,139,250,0.45)" strokeWidth="1.5" />
        {/* Subject only */}
        <g style={{ animation: 'vtp-subject-in 2s ease-in-out infinite' }}>
          <ellipse cx="212" cy="62" rx="18" ry="18" fill="rgba(251,191,36,0.92)" />
          <rect x="192" y="78" width="40" height="48" rx="10" fill="rgba(124,111,255,0.92)" />
          <rect x="180" y="80" width="13" height="35" rx="6.5" fill="rgba(124,111,255,0.82)" />
          <rect x="231" y="80" width="13" height="35" rx="6.5" fill="rgba(124,111,255,0.82)" />
          <rect x="196" y="124" width="14" height="28" rx="7" fill="rgba(99,102,241,0.88)" />
          <rect x="214" y="124" width="14" height="28" rx="7" fill="rgba(99,102,241,0.88)" />
        </g>
        <text x="212" y="168" textAnchor="middle" fontSize="9" fill="rgba(167,139,250,0.65)" fontWeight="700">PNG · no bg ✓</text>
      </g>
    </svg>
  );
}

const PREVIEW_COMPONENTS = {
  merge: PreviewMerge,
  split: PreviewSplit,
  compress: PreviewCompress,
  pdf_to_word: PreviewPdfToWord,
  word_to_pdf: PreviewWordToPdf,
  rotate: PreviewRotate,
  jpg_to_pdf: PreviewJpgToPdf,
  pdf_to_jpg: PreviewPdfToJpg,
  pptx_to_pdf: PreviewPptxToPdf,
  pdf_to_pptx: PreviewPdfToPptx,
  excel_to_pdf: PreviewExcelToPdf,
  pdf_to_excel: PreviewPdfToExcel,
  image_to_text: PreviewImageToText,
  remove_background: PreviewRemoveBackground,
};

/* ── Preview descriptions per tool ─────────────────────────────── */
const PREVIEW_INFO = {
  merge: {
    title: 'How it works',
    steps: ['Upload 2 or more PDF files', 'Files are joined in upload order', 'Download the merged PDF'],
    color: '#a78bfa',
  },
  split: {
    title: 'How it works',
    steps: ['Upload a single PDF file', 'Every page is extracted separately', 'Download a ZIP with all pages'],
    color: '#fb7185',
  },
  compress: {
    title: 'How it works',
    steps: ['Upload your PDF file', 'Images & fonts are optimised', 'Download the smaller PDF'],
    color: '#fbbf24',
  },
  pdf_to_word: {
    title: 'How it works',
    steps: ['Upload a PDF document', 'Content is extracted & converted', 'Download the editable .docx'],
    color: '#34d399',
  },
  word_to_pdf: {
    title: 'How it works',
    steps: ['Upload a .docx / .doc file', 'Document is rendered to PDF', 'Download the shareable PDF'],
    color: '#fb923c',
  },
  rotate: {
    title: 'How it works',
    steps: ['Choose rotation: 90°, 180° or 270°', 'Upload your PDF file', 'Download the rotated PDF'],
    color: '#60a5fa',
  },
  jpg_to_pdf: {
    title: 'How it works',
    steps: ['Upload one or more JPG/PNG images', 'Images are stitched into one PDF', 'Download the final PDF'],
    color: '#f472b6',
  },
  pdf_to_jpg: {
    title: 'How it works',
    steps: ['Upload a PDF document', 'Each page is rendered as an image', 'Download a ZIP of JPG images'],
    color: '#f472b6',
  },
  pptx_to_pdf: {
    title: 'How it works',
    steps: ['Upload a .pptx presentation', 'Slides are converted to PDF pages', 'Download the portable PDF'],
    color: '#fb923c',
  },
  pdf_to_pptx: {
    title: 'How it works',
    steps: ['Upload a PDF document', 'Each page becomes a PPTX slide', 'Download the editable presentation'],
    color: '#fb923c',
  },
  excel_to_pdf: {
    title: 'How it works',
    steps: ['Upload an .xlsx spreadsheet', 'Sheets are rendered with formatting', 'Download the PDF document'],
    color: '#4ade80',
  },
  pdf_to_excel: {
    title: 'How it works',
    steps: ['Upload a PDF with tables', 'Tables and data are extracted', 'Download the editable .xlsx'],
    color: '#4ade80',
  },
  image_to_text: {
    title: 'How it works',
    steps: ['Upload one or more images', 'AI-powered OCR reads the text', 'Download a .txt or .docx file'],
    color: '#c4b5fd',
  },
  remove_background: {
    title: 'How it works',
    steps: ['Upload a JPG, PNG or WEBP image', 'AI detects and removes the background', 'Download a transparent PNG'],
    color: '#a78bfa',
  },
};

// In production REACT_APP_API_URL is '' → relative URLs (nginx proxies /api → FastAPI)
// In development it is 'http://localhost:8000'
const API = process.env.REACT_APP_API_URL ?? 'http://localhost:8000';

const TOOL_CONFIG = {
  merge: {
    title: 'Merge PDF', icon: '🔗',
    gradient: 'linear-gradient(135deg, #7c6fff 0%, #a78bfa 100%)',
    glow: 'rgba(124,111,255,0.45)',
    multiple: true, accept: '.pdf',
    dropLabel: 'Drop 2 or more PDF files here',
    hint: 'Files will be merged in the order shown below.',
    buildForm: (files) => { const fd = new FormData(); files.forEach(f => fd.append('files', f)); return { fd, endpoint: '/api/merge' }; },
  },
  split: {
    title: 'Split PDF', icon: '✂️',
    gradient: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)',
    glow: 'rgba(244,63,94,0.40)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to split into pages',
    hint: 'Each page will be extracted into its own PDF, packed in a ZIP.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/split' }; },
  },
  compress: {
    title: 'Compress PDF', icon: '📦',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
    glow: 'rgba(245,158,11,0.40)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to compress',
    hint: 'Images and fonts will be optimised for a smaller file size.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/compress' }; },
  },
  pdf_to_word: {
    title: 'PDF to Word', icon: '📝',
    gradient: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
    glow: 'rgba(16,185,129,0.40)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to convert to Word',
    hint: 'Converts your PDF into a fully editable .docx Word document.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); fd.append('direction', 'pdf_to_word'); return { fd, endpoint: '/api/convert' }; },
  },
  word_to_pdf: {
    title: 'Word to PDF', icon: '📄',
    gradient: 'linear-gradient(135deg, #f97316 0%, #fb923c 100%)',
    glow: 'rgba(249,115,22,0.40)',
    multiple: false, accept: '.docx,.doc',
    dropLabel: 'Drop a Word document (.docx) to convert to PDF',
    hint: 'Converts your Word document into a shareable, print-ready PDF.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); fd.append('direction', 'word_to_pdf'); return { fd, endpoint: '/api/convert' }; },
  },
  rotate: {
    title: 'Rotate PDF', icon: '🔃',
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
    glow: 'rgba(59,130,246,0.40)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to rotate',
    hint: 'Choose a rotation angle below, then upload your PDF.',
    buildForm: (files, extra) => { const fd = new FormData(); fd.append('file', files[0]); fd.append('degrees', extra.degrees); return { fd, endpoint: '/api/rotate' }; },
  },
  jpg_to_pdf: {
    title: 'JPG to PDF', icon: '🖼️',
    gradient: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
    glow: 'rgba(236,72,153,0.40)',
    multiple: true, accept: '.jpg,.jpeg,.png,.webp',
    dropLabel: 'Drop JPG / PNG images here',
    hint: 'Upload one or more images — they will be combined into a single PDF in order.',
    buildForm: (files) => { const fd = new FormData(); files.forEach(f => fd.append('files', f)); return { fd, endpoint: '/api/jpg-to-pdf' }; },
  },
  pdf_to_jpg: {
    title: 'PDF to JPG', icon: '🖼️',
    gradient: 'linear-gradient(135deg, #db2777 0%, #f472b6 100%)',
    glow: 'rgba(219,39,119,0.40)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to convert to images',
    hint: 'Each PDF page will be exported as a high-quality JPG image, packed in a ZIP.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/pdf-to-jpg' }; },
  },
  pptx_to_pdf: {
    title: 'PowerPoint to PDF', icon: '📊',
    gradient: 'linear-gradient(135deg, #ea580c 0%, #fb923c 100%)',
    glow: 'rgba(234,88,12,0.42)',
    multiple: false, accept: '.pptx,.ppt',
    dropLabel: 'Drop a PowerPoint file (.pptx) to convert',
    hint: 'Converts your presentation slides into a portable, print-ready PDF.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/pptx-to-pdf' }; },
  },
  pdf_to_pptx: {
    title: 'PDF to PowerPoint', icon: '📊',
    gradient: 'linear-gradient(135deg, #c2410c 0%, #fb923c 100%)',
    glow: 'rgba(194,65,12,0.42)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to convert to PowerPoint',
    hint: 'Each PDF page becomes an editable slide in a .pptx presentation.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/pdf-to-pptx' }; },
  },
  excel_to_pdf: {
    title: 'Excel to PDF', icon: '📈',
    gradient: 'linear-gradient(135deg, #16a34a 0%, #4ade80 100%)',
    glow: 'rgba(22,163,74,0.42)',
    multiple: false, accept: '.xlsx,.xls',
    dropLabel: 'Drop an Excel spreadsheet (.xlsx) to convert',
    hint: 'Converts your spreadsheet into a formatted, portable PDF document.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/excel-to-pdf' }; },
  },
  pdf_to_excel: {
    title: 'PDF to Excel', icon: '📈',
    gradient: 'linear-gradient(135deg, #15803d 0%, #4ade80 100%)',
    glow: 'rgba(21,128,61,0.42)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to extract data into Excel',
    hint: 'Tables and structured data are extracted into an editable .xlsx spreadsheet.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/pdf-to-excel' }; },
  },
  image_to_text: {
    title: 'Image to Text (OCR)', icon: '🔍',
    gradient: 'linear-gradient(135deg, #7c3aed 0%, #c4b5fd 100%)',
    glow: 'rgba(124,58,237,0.45)',
    multiple: true, accept: '.jpg,.jpeg,.png,.webp,.bmp,.tiff,.tif',
    dropLabel: 'Drop image(s) to extract text',
    hint: 'OCR reads text from images and exports it as a .txt or .docx file.',
    buildForm: (files, extra = {}) => {
      const fd = new FormData();
      files.forEach(f => fd.append('files', f));
      fd.append('output_format', extra.ocrFormat || 'txt');
      fd.append('language', extra.ocrLang || 'eng');
      return { fd, endpoint: '/api/image-to-text' };
    },
  },
  remove_background: {
    title: 'Remove Background', icon: '✨',
    gradient: 'linear-gradient(135deg, #7c6fff 0%, #f472b6 100%)',
    glow: 'rgba(124,111,255,0.45)',
    multiple: false, accept: '.jpg,.jpeg,.png,.webp,.bmp',
    dropLabel: 'Drop an image to remove its background',
    hint: 'AI detects the subject and removes the background — outputs a transparent PNG.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/remove-background' }; },
  },
};

function fmt(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

/* ── Shared glass panel ──────────────────────────────────────────── */
function GlassPanel({ children, style = {} }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.07)',
      backdropFilter: 'blur(18px)',
      WebkitBackdropFilter: 'blur(18px)',
      border: '1px solid rgba(255,255,255,0.13)',
      borderRadius: 20,
      boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
      ...style,
    }}>
      {children}
    </div>
  );
}

/* ── Toggle pill button ──────────────────────────────────────────── */
function PillBtn({ active, gradient, glow, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '10px 22px', borderRadius: 99, fontWeight: 700, fontSize: 14,
        background: active ? gradient : 'rgba(255,255,255,0.08)',
        color: active ? '#fff' : 'rgba(255,255,255,0.55)',
        border: `1px solid ${active ? 'transparent' : 'rgba(255,255,255,0.15)'}`,
        boxShadow: active ? `0 4px 16px ${glow}` : 'none',
        cursor: 'pointer', transition: 'all .2s ease',
      }}
    >
      {children}
    </button>
  );
}

export default function ToolPage({ tool, onBack }) {
  const cfg = TOOL_CONFIG[tool.id];
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [degrees, setDegrees] = useState(90);
  const [ocrFormat, setOcrFormat] = useState('txt');   // 'txt' | 'docx'
  const [ocrLang, setOcrLang] = useState('eng');       // tesseract lang code

  const onFiles = useCallback((incoming) => {
    setFiles(incoming); setStatus('idle'); setResult(null); setError(''); setProgress(0);
  }, []);

  // Called when user removes a file from the preview thumbnails
  const onFilesChange = useCallback((next) => {
    setFiles(next); setStatus('idle'); setResult(null); setError(''); setProgress(0);
  }, []);

  const handleProcess = async () => {
    if (!files.length) return;
    setStatus('uploading'); setProgress(0); setError(''); setResult(null);
    const { fd, endpoint } = cfg.buildForm(files, { degrees, ocrFormat, ocrLang });
    try {
      const res = await axios.post(`${API}${endpoint}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => setProgress(e.total ? Math.round((e.loaded / e.total) * 80) : 40),
      });
      setProgress(100); setStatus('done'); setResult(res.data);
    } catch (err) {
      setStatus('error');
      setError(err.response?.data?.detail || err.message || 'Something went wrong.');
    }
  };

  const downloadUrl = result?.download_url ? `${API}${result.download_url}` : null;
  const PreviewComp = PREVIEW_COMPONENTS[tool.id];
  const previewInfo = PREVIEW_INFO[tool.id];

  return (
    <main style={{ flex: 1, padding: '44px 24px 80px', maxWidth: 1160, margin: '0 auto', width: '100%' }}>

      {/* ── Back button ── */}
      <button
        onClick={onBack}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(255,255,255,0.08)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.14)',
          borderRadius: 99, padding: '8px 18px',
          color: 'rgba(255,255,255,0.70)', fontSize: 13, fontWeight: 600,
          cursor: 'pointer', marginBottom: 32,
          transition: 'all .18s ease',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.14)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
      >
        ← All Tools
      </button>

      {/* ── Two-column layout ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0,1fr) 320px',
        gap: 28,
        alignItems: 'start',
      }}
        className="tool-page-grid"
      >
        {/* ══ LEFT COLUMN — upload form ══ */}
        <div>

          {/* ── Header card ── */}
          <GlassPanel style={{ padding: '28px 32px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 20, overflow: 'hidden', position: 'relative' }}>
            {/* Glow behind icon */}
            <div style={{
              position: 'absolute', top: -30, left: -20, width: 160, height: 160,
              borderRadius: '50%', background: cfg.gradient,
              opacity: 0.15, filter: 'blur(40px)', pointerEvents: 'none',
            }} />
            <div style={{
              width: 60, height: 60, borderRadius: 18, flexShrink: 0,
              background: cfg.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 28, boxShadow: `0 8px 24px ${cfg.glow}`,
            }}>
              {cfg.icon}
            </div>
            <div>
              <h2 style={{
                fontSize: 26, fontWeight: 900, letterSpacing: '-0.5px',
                background: 'linear-gradient(90deg, #fff 0%, #c4b5fd 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>{cfg.title}</h2>
              {cfg.hint && (
                <p style={{ color: 'rgba(255,255,255,0.50)', fontSize: 14, marginTop: 5 }}>{cfg.hint}</p>
              )}
            </div>
          </GlassPanel>

          {/* ── Extra options — Rotate only ── */}
          {tool.id === 'rotate' && (
            <GlassPanel style={{ padding: '18px 24px', marginBottom: 20, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: 600, marginRight: 4 }}>Rotation:</span>
              {[90, 180, 270].map(d => (
                <PillBtn key={d} active={degrees === d} gradient={cfg.gradient} glow={cfg.glow} onClick={() => setDegrees(d)}>
                  {d}°
                </PillBtn>
              ))}
            </GlassPanel>
          )}

          {/* ── Extra options — OCR ── */}
          {tool.id === 'image_to_text' && (
            <GlassPanel style={{ padding: '18px 24px', marginBottom: 20, display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
              {/* Output format */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: 600 }}>Output:</span>
                {['txt', 'docx'].map(fmt => (
                  <PillBtn key={fmt} active={ocrFormat === fmt} gradient={cfg.gradient} glow={cfg.glow} onClick={() => setOcrFormat(fmt)}>
                    .{fmt.toUpperCase()}
                  </PillBtn>
                ))}
              </div>
              {/* Language */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: 600 }}>Language:</span>
                {[
                  { code: 'eng', label: '🇬🇧 English' },
                  { code: 'fra', label: '🇫🇷 French' },
                  { code: 'deu', label: '🇩🇪 German' },
                  { code: 'spa', label: '🇪🇸 Spanish' },
                  { code: 'ara', label: '🇸🇦 Arabic' },
                ].map(({ code, label }) => (
                  <PillBtn key={code} active={ocrLang === code} gradient={cfg.gradient} glow={cfg.glow} onClick={() => setOcrLang(code)}>
                    {label}
                  </PillBtn>
                ))}
              </div>
            </GlassPanel>
          )}

          {/* ── Drop Zone — hide once files are loaded ── */}
          {files.length === 0 && (
            <DropZone multiple={cfg.multiple} accept={cfg.accept} onFiles={onFiles} label={cfg.dropLabel} />
          )}

          {/* ── Real file preview (thumbnails) ── */}
          {files.length > 0 && status !== 'done' && (
            <>
              <FilePreview
                files={files}
                gradient={cfg.gradient}
                glow={cfg.glow}
                multiple={cfg.multiple}
                accept={cfg.accept}
                onFilesChange={cfg.multiple ? onFilesChange : (next) => onFilesChange(next)}
              />
              {/* "Change file" link for single-file tools only */}
              {!cfg.multiple && (
                <button
                  onClick={() => onFilesChange([])}
                  style={{
                    marginTop: 10, background: 'none', border: 'none',
                    color: 'rgba(255,255,255,0.35)', cursor: 'pointer',
                    fontSize: 12, fontWeight: 600, padding: 0,
                    display: 'flex', alignItems: 'center', gap: 5,
                    transition: 'color .15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.70)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.35)'}
                >
                  ↩ Choose a different file
                </button>
              )}
            </>
          )}

          {/* ── Progress ── */}
          {status === 'uploading' && (
            <GlassPanel style={{ padding: '24px 28px', marginTop: 20 }}>
              <ProgressBar progress={progress} label="Processing your file…" />
            </GlassPanel>
          )}

          {/* ── Error ── */}
          {status === 'error' && (
            <div style={{
              marginTop: 20, padding: '18px 22px', borderRadius: 14,
              background: 'rgba(244,63,94,0.12)',
              border: '1px solid rgba(244,63,94,0.35)',
              backdropFilter: 'blur(10px)',
              color: '#fda4af', fontSize: 14, fontWeight: 600,
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>❌</span>
                <div>
                  <div>{error}</div>
                  {tool.id === 'image_to_text' && error && error.toLowerCase().includes('tesseract') && (
                    <div style={{
                      marginTop: 10, padding: '12px 14px', borderRadius: 10,
                      background: 'rgba(167,139,250,0.12)', border: '1px solid rgba(167,139,250,0.30)',
                      color: '#c4b5fd', fontSize: 13, fontWeight: 500, lineHeight: 1.6,
                    }}>
                      <b>📥 To enable OCR, install Tesseract:</b><br />
                      Run in a terminal: <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 6px', borderRadius: 4 }}>winget install UB-Mannheim.TesseractOCR</code><br />
                      Or download from{' '}
                      <a href="https://github.com/UB-Mannheim/tesseract/wiki" target="_blank" rel="noreferrer"
                        style={{ color: '#a78bfa' }}>github.com/UB-Mannheim/tesseract</a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── Success / Download ── */}
          {status === 'done' && result && downloadUrl && (
            <GlassPanel style={{ marginTop: 20, padding: '28px 28px', background: 'rgba(16,185,129,0.10)', borderColor: 'rgba(16,185,129,0.30)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 12,
                    background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
                    boxShadow: '0 4px 14px rgba(16,185,129,0.4)',
                  }}>✅</div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 16, color: '#6ee7b7' }}>Done! File is ready.</div>
                    {result.pages && (
                      <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>Split into <b style={{ color: '#6ee7b7' }}>{result.pages}</b> pages</div>
                    )}
                    {result.original_size && (
                      <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>
                        {fmt(result.original_size)} → <b style={{ color: '#6ee7b7' }}>{fmt(result.compressed_size)}</b>
                        {result.reduction_pct ? <span style={{ color: '#34d399' }}> ({result.reduction_pct}% smaller)</span> : ''}
                      </div>
                    )}
                    {tool.id === 'image_to_text' && result.format && (
                      <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>
                        Exported as <b style={{ color: '#c4b5fd' }}>.{result.format.toUpperCase()}</b>
                      </div>
                    )}
                    {tool.id === 'remove_background' && (
                      <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>
                        Saved as <b style={{ color: '#c4b5fd' }}>transparent PNG</b> — background removed ✨
                      </div>
                    )}
                  </div>
                </div>

                <a
                  href={downloadUrl}
                  download={result.filename}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 10,
                    alignSelf: 'flex-start',
                    padding: '14px 28px', borderRadius: 12, fontWeight: 800, fontSize: 15,
                    background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                    color: '#fff', textDecoration: 'none',
                    boxShadow: '0 6px 24px rgba(16,185,129,0.45)',
                    transition: 'transform .18s ease, box-shadow .18s ease',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 32px rgba(16,185,129,0.55)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(16,185,129,0.45)'; }}
                >
                  <span style={{ fontSize: 18 }}>⬇️</span> Download {result.filename}
                </a>
              </div>
            </GlassPanel>
          )}

          {/* ── Process button ── */}
          {status !== 'done' && (
            <div style={{ marginTop: 24 }}>
              <button
                onClick={handleProcess}
                disabled={!files.length || status === 'uploading'}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 10,
                  padding: '15px 36px', borderRadius: 14, fontWeight: 800, fontSize: 16,
                  background: (!files.length || status === 'uploading')
                    ? 'rgba(255,255,255,0.10)'
                    : cfg.gradient,
                  color: (!files.length || status === 'uploading') ? 'rgba(255,255,255,0.30)' : '#fff',
                  border: `1px solid ${(!files.length || status === 'uploading') ? 'rgba(255,255,255,0.12)' : 'transparent'}`,
                  boxShadow: (!files.length || status === 'uploading') ? 'none' : `0 6px 24px ${cfg.glow}`,
                  cursor: (!files.length || status === 'uploading') ? 'not-allowed' : 'pointer',
                  transition: 'all .2s ease',
                }}
                onMouseEnter={e => { if (files.length && status !== 'uploading') e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}
              >
                {status === 'uploading'
                  ? <><Spinner /> Processing…</>
                  : <>{cfg.icon} {cfg.title}</>
                }
              </button>
            </div>
          )}

          {/* ── Reset ── */}
          {status === 'done' && (
            <button
              onClick={() => { setFiles([]); setStatus('idle'); setResult(null); setProgress(0); }}
              style={{
                marginTop: 16, background: 'none', border: 'none',
                color: 'rgba(255,255,255,0.40)', cursor: 'pointer',
                fontSize: 13, fontWeight: 600, padding: 0,
                transition: 'color .18s',
              }}
              onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.70)'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.40)'}
            >
              ↩ Process another file
            </button>
          )}

        </div>{/* end left column */}

        {/* ══ RIGHT COLUMN — animated preview panel ══ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, position: 'sticky', top: 24 }}>

          {/* Preview illustration */}
          <GlassPanel style={{ padding: '24px 20px 18px', overflow: 'hidden', position: 'relative' }}>
            {/* Gradient glow behind illustration */}
            <div style={{
              position: 'absolute', top: -20, right: -20, width: 160, height: 160,
              borderRadius: '50%', background: cfg.gradient,
              opacity: 0.12, filter: 'blur(40px)', pointerEvents: 'none',
            }} />
            <div style={{
              fontSize: 11, fontWeight: 700, letterSpacing: '1px',
              color: 'rgba(255,255,255,0.30)', textTransform: 'uppercase',
              marginBottom: 12,
            }}>
              Live Preview
            </div>
            {/* Thin top-border accent */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: 2,
              background: cfg.gradient, borderRadius: '20px 20px 0 0',
            }} />
            <div style={{
              background: 'rgba(0,0,0,0.25)',
              borderRadius: 12,
              padding: '12px 8px 8px',
              border: '1px solid rgba(255,255,255,0.07)',
            }}>
              <PreviewComp />
            </div>
          </GlassPanel>

          {/* Steps */}
          <GlassPanel style={{ padding: '22px 22px' }}>
            <div style={{
              fontSize: 12, fontWeight: 700, letterSpacing: '0.8px',
              color: 'rgba(255,255,255,0.30)', textTransform: 'uppercase',
              marginBottom: 14,
            }}>
              {previewInfo.title}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {previewInfo.steps.map((step, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                    background: cfg.gradient,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 900, color: '#fff',
                    boxShadow: `0 3px 10px ${cfg.glow}`,
                  }}>
                    {i + 1}
                  </div>
                  <span style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.60)', lineHeight: 1.5, paddingTop: 3 }}>
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </GlassPanel>

          {/* Security note */}
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: 10,
            padding: '14px 16px', borderRadius: 12,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}>
            <span style={{ fontSize: 18, flexShrink: 0 }}>🔒</span>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.38)', lineHeight: 1.6 }}>
              Your files are processed securely on our server and deleted automatically after download.
            </span>
          </div>

        </div>{/* end right column */}
      </div>{/* end grid */}
    </main>
  );
}

/* ── Mini spinner ── */
function Spinner() {
  return (
    <span style={{
      display: 'inline-block',
      width: 18, height: 18,
      border: '2.5px solid rgba(255,255,255,0.3)',
      borderTopColor: '#fff',
      borderRadius: '50%',
      animation: 'spin 0.75s linear infinite',
    }} />
  );
}

/* Inject spin keyframe */
if (typeof document !== 'undefined' && !document.querySelector('#virona-spinner')) {
  const s = document.createElement('style');
  s.id = 'virona-spinner';
  s.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
  document.head.appendChild(s);
}
