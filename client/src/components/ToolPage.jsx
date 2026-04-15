import React, { useState, useCallback } from 'react';
import DropZone from './DropZone';
import ProgressBar from './ProgressBar';
import FilePreview from './FilePreview';
import UpgradeModal from './UpgradeModal';
import ICONS from './icons';
import axios from 'axios';

// In production REACT_APP_API_URL is '' → relative URLs (nginx proxies /api → FastAPI)
// In development it is 'http://localhost:8000'
const API = process.env.REACT_APP_API_URL ?? 'http://localhost:8000';

const TOOL_CONFIG = {
  merge: {
    title: 'Merge PDF',
    gradient: 'linear-gradient(135deg, #7c6fff 0%, #a78bfa 100%)',
    glow: 'rgba(124,111,255,0.45)',
    multiple: true, accept: '.pdf',
    dropLabel: 'Drop 2 or more PDF files here',
    hint: 'Files will be merged in the order shown below.',
    buildForm: (files) => { const fd = new FormData(); files.forEach(f => fd.append('files', f)); return { fd, endpoint: '/api/merge' }; },
  },
  split: {
    title: 'Split PDF',
    gradient: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)',
    glow: 'rgba(244,63,94,0.40)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to split into pages',
    hint: 'Each page will be extracted into its own PDF, packed in a ZIP.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/split' }; },
  },
  compress: {
    title: 'Compress PDF',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
    glow: 'rgba(245,158,11,0.40)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to compress',
    hint: 'Upload your PDF, pick a compression level, and compress.',
    buildForm: (files, extra) => {
      const fd = new FormData();
      fd.append('file', files[0]);
      fd.append('level', extra.compressLevel || 'recommended');
      return { fd, endpoint: '/api/compress' };
    },
  },
  pdf_to_word: {
    title: 'PDF to Word',
    gradient: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
    glow: 'rgba(16,185,129,0.40)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to convert to Word',
    hint: 'Converts your PDF into a fully editable .docx Word document.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); fd.append('direction', 'pdf_to_word'); return { fd, endpoint: '/api/convert' }; },
  },
  word_to_pdf: {
    title: 'Word to PDF',
    gradient: 'linear-gradient(135deg, #f97316 0%, #fb923c 100%)',
    glow: 'rgba(249,115,22,0.40)',
    multiple: false, accept: '.docx,.doc',
    dropLabel: 'Drop a Word document (.docx) to convert to PDF',
    hint: 'Converts your Word document into a shareable, print-ready PDF.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); fd.append('direction', 'word_to_pdf'); return { fd, endpoint: '/api/convert' }; },
  },
  rotate: {
    title: 'Rotate PDF',
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
    glow: 'rgba(59,130,246,0.40)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to rotate',
    hint: 'Choose a rotation angle below, then upload your PDF.',
    buildForm: (files, extra) => { const fd = new FormData(); fd.append('file', files[0]); fd.append('degrees', extra.degrees); return { fd, endpoint: '/api/rotate' }; },
  },
  jpg_to_pdf: {
    title: 'JPG to PDF',
    gradient: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
    glow: 'rgba(236,72,153,0.40)',
    multiple: true, accept: '.jpg,.jpeg,.png,.webp',
    dropLabel: 'Drop JPG / PNG images here',
    hint: 'Upload one or more images — they will be combined into a single PDF in order.',
    buildForm: (files) => { const fd = new FormData(); files.forEach(f => fd.append('files', f)); return { fd, endpoint: '/api/jpg-to-pdf' }; },
  },
  pdf_to_jpg: {
    title: 'PDF to JPG',
    gradient: 'linear-gradient(135deg, #db2777 0%, #f472b6 100%)',
    glow: 'rgba(219,39,119,0.40)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to convert to images',
    hint: 'Each PDF page will be exported as a high-quality JPG image, packed in a ZIP.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/pdf-to-jpg' }; },
  },
  pptx_to_pdf: {
    title: 'PowerPoint to PDF',
    gradient: 'linear-gradient(135deg, #ea580c 0%, #fb923c 100%)',
    glow: 'rgba(234,88,12,0.42)',
    multiple: false, accept: '.pptx,.ppt',
    dropLabel: 'Drop a PowerPoint file (.pptx) to convert',
    hint: 'Converts your presentation slides into a portable, print-ready PDF.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/pptx-to-pdf' }; },
  },
  pdf_to_pptx: {
    title: 'PDF to PowerPoint',
    gradient: 'linear-gradient(135deg, #c2410c 0%, #fb923c 100%)',
    glow: 'rgba(194,65,12,0.42)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to convert to PowerPoint',
    hint: 'Each PDF page becomes an editable slide in a .pptx presentation.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/pdf-to-pptx' }; },
  },
  excel_to_pdf: {
    title: 'Excel to PDF',
    gradient: 'linear-gradient(135deg, #16a34a 0%, #4ade80 100%)',
    glow: 'rgba(22,163,74,0.42)',
    multiple: false, accept: '.xlsx,.xls',
    dropLabel: 'Drop an Excel spreadsheet (.xlsx) to convert',
    hint: 'Converts your spreadsheet into a formatted, portable PDF document.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/excel-to-pdf' }; },
  },
  pdf_to_excel: {
    title: 'PDF to Excel',
    gradient: 'linear-gradient(135deg, #15803d 0%, #4ade80 100%)',
    glow: 'rgba(21,128,61,0.42)',
    multiple: false, accept: '.pdf',
    dropLabel: 'Drop a PDF to extract data into Excel',
    hint: 'Tables and structured data are extracted into an editable .xlsx spreadsheet.',
    buildForm: (files) => { const fd = new FormData(); fd.append('file', files[0]); return { fd, endpoint: '/api/pdf-to-excel' }; },
  },
  image_to_text: {
    title: 'Image to Text (OCR)',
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
    title: 'Remove Background',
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

/* ── Shared glass panel — light on lavender ──────────────────── */
function GlassPanel({ children, style = {} }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.65)',
      backdropFilter: 'blur(18px)',
      WebkitBackdropFilter: 'blur(18px)',
      border: '1px solid rgba(200,190,240,0.35)',
      borderRadius: 20,
      boxShadow: '0 8px 32px rgba(124,111,255,0.06)',
      ...style,
    }}>
      {children}
    </div>
  );
}

/* ── Toggle pill button — lavender ──────────────────────────── */
function PillBtn({ active, gradient, glow, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '10px 22px', borderRadius: 99, fontWeight: 700, fontSize: 14,
        background: active ? gradient : 'rgba(124,111,255,0.06)',
        color: active ? '#fff' : '#7a7494',
        border: `1px solid ${active ? 'transparent' : 'rgba(200,190,240,0.35)'}`,
        boxShadow: active ? `0 4px 16px ${glow}` : 'none',
        cursor: 'pointer', transition: 'all .2s ease',
      }}
    >
      {children}
    </button>
  );
}

export default function ToolPage({ tool, onBack, onPricing, plan }) {
  const cfg = TOOL_CONFIG[tool.id];
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [degrees, setDegrees] = useState(90);
  const [ocrFormat, setOcrFormat] = useState('txt');   // 'txt' | 'docx'
  const [ocrLang, setOcrLang] = useState('eng');       // tesseract lang code
  const [compressLevel, setCompressLevel] = useState('recommended'); // 'low' | 'recommended' | 'high'
  const [showUpgrade, setShowUpgrade] = useState(false);

  const onFiles = useCallback((incoming) => {
    setFiles(incoming); setStatus('idle'); setResult(null); setError(''); setProgress(0);
  }, []);

  // Called when user removes a file from the preview thumbnails
  const onFilesChange = useCallback((next) => {
    setFiles(next); setStatus('idle'); setResult(null); setError(''); setProgress(0);
  }, []);

  const handleProcess = async () => {
    if (!files.length) return;

    // ── Free plan gate ──
    if (!plan.canProcess) {
      setShowUpgrade(true);
      return;
    }

    setStatus('uploading'); setProgress(0); setError(''); setResult(null);
    const { fd, endpoint } = cfg.buildForm(files, { degrees, ocrFormat, ocrLang, compressLevel });
    try {
      const res = await axios.post(`${API}${endpoint}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => setProgress(e.total ? Math.round((e.loaded / e.total) * 80) : 40),
      });
      setProgress(100); setStatus('done'); setResult(res.data);
      plan.recordUsage(); // count this usage
    } catch (err) {
      setStatus('error');
      setError(err.response?.data?.detail || err.message || 'Something went wrong.');
    }
  };

  const downloadUrl = result?.download_url ? `${API}${result.download_url}` : null;

  return (
    <main style={{ flex: 1, padding: '44px 24px 80px', maxWidth: 1160, margin: '0 auto', width: '100%' }}>

      {/* ── Back button ── */}
      <button
        onClick={onBack}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(255,255,255,0.55)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(200,190,240,0.35)',
          borderRadius: 99, padding: '8px 18px',
          color: '#44405a', fontSize: 13, fontWeight: 600,
          cursor: 'pointer', marginBottom: 32,
          transition: 'all .18s ease',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.80)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.55)'}
      >
        ← All Tools
      </button>

      {/* ── Main layout ── */}
      <div style={{
        maxWidth: 720,
        margin: '0 auto',
      }}>
        {/* ══ Upload form ══ */}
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
              color: '#fff', boxShadow: `0 8px 24px ${cfg.glow}`,
            }}>
              <span style={{ display: 'flex', transform: 'scale(1.5)' }}>{ICONS[tool.id]}</span>
            </div>
            <div>
              <h2 style={{
                fontSize: 26, fontWeight: 900, letterSpacing: '-0.5px',
                background: 'linear-gradient(90deg, #1e1b3a 0%, #5a4fdb 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>{cfg.title}</h2>
              {cfg.hint && (
                <p style={{ color: '#7a7494', fontSize: 14, marginTop: 5 }}>{cfg.hint}</p>
              )}
            </div>
          </GlassPanel>

          {/* ── Extra options — Rotate only ── */}
          {tool.id === 'rotate' && (
            <GlassPanel style={{ padding: '18px 24px', marginBottom: 20, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ color: '#7a7494', fontSize: 13, fontWeight: 600, marginRight: 4 }}>Rotation:</span>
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
                <span style={{ color: '#7a7494', fontSize: 13, fontWeight: 600 }}>Output:</span>
                {['txt', 'docx'].map(fmt => (
                  <PillBtn key={fmt} active={ocrFormat === fmt} gradient={cfg.gradient} glow={cfg.glow} onClick={() => setOcrFormat(fmt)}>
                    .{fmt.toUpperCase()}
                  </PillBtn>
                ))}
              </div>
              {/* Language */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ color: '#7a7494', fontSize: 13, fontWeight: 600 }}>Language:</span>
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
                    color: '#7a7494', cursor: 'pointer',
                    fontSize: 12, fontWeight: 600, padding: 0,
                    display: 'flex', alignItems: 'center', gap: 5,
                    transition: 'color .15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = '#5a4fdb'}
                  onMouseLeave={e => e.currentTarget.style.color = '#7a7494'}
                >
                  ↩ Choose a different file
                </button>
              )}

              {/* ── Compression level picker — shown after file upload ── */}
              {tool.id === 'compress' && (
                <CompressLevelPicker
                  level={compressLevel}
                  setLevel={setCompressLevel}
                  gradient={cfg.gradient}
                  glow={cfg.glow}
                  fileSize={files[0].size}
                />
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
              background: 'rgba(244,63,94,0.08)',
              border: '1px solid rgba(244,63,94,0.25)',
              backdropFilter: 'blur(10px)',
              color: '#be123c', fontSize: 14, fontWeight: 600,
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <span style={{ flexShrink: 0, color: '#be123c', display: 'flex' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                </span>
                <div>
                  <div>{error}</div>
                  {tool.id === 'image_to_text' && error && error.toLowerCase().includes('tesseract') && (
                    <div style={{
                      marginTop: 10, padding: '12px 14px', borderRadius: 10,
                      background: 'rgba(124,111,255,0.06)', border: '1px solid rgba(124,111,255,0.20)',
                      color: '#5a4fdb', fontSize: 13, fontWeight: 500, lineHeight: 1.6,
                    }}>
                      <b>To enable OCR, install Tesseract:</b><br />
                      Run in a terminal: <code style={{ background: 'rgba(124,111,255,0.08)', padding: '2px 6px', borderRadius: 4 }}>winget install UB-Mannheim.TesseractOCR</code><br />
                      Or download from{' '}
                      <a href="https://github.com/UB-Mannheim/tesseract/wiki" target="_blank" rel="noreferrer"
                        style={{ color: '#7c6fff' }}>github.com/UB-Mannheim/tesseract</a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── Success / Download ── */}
          {status === 'done' && result && downloadUrl && (
            <GlassPanel style={{ marginTop: 20, padding: '28px 28px', background: 'rgba(16,185,129,0.08)', borderColor: 'rgba(16,185,129,0.25)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 12,
                    background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff',
                    boxShadow: '0 4px 14px rgba(16,185,129,0.3)',
                  }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 16, color: '#047857' }}>Done! File is ready.</div>
                    {result.pages && (
                      <div style={{ fontSize: 13, color: '#7a7494', marginTop: 2 }}>Split into <b style={{ color: '#047857' }}>{result.pages}</b> pages</div>
                    )}
                    {tool.id === 'image_to_text' && result.format && (
                      <div style={{ fontSize: 13, color: '#7a7494', marginTop: 2 }}>
                        Exported as <b style={{ color: '#5a4fdb' }}>.{result.format.toUpperCase()}</b>
                      </div>
                    )}
                    {tool.id === 'remove_background' && (
                      <div style={{ fontSize: 13, color: '#7a7494', marginTop: 2 }}>
                        Saved as <b style={{ color: '#5a4fdb' }}>transparent PNG</b> — background removed
                      </div>
                    )}
                  </div>
                </div>

                {/* ── Compress result: visual size comparison ── */}
                {tool.id === 'compress' && result.original_size && (
                  <CompressResult
                    originalSize={result.original_size}
                    compressedSize={result.compressed_size}
                    reductionPct={result.reduction_pct}
                    level={result.level || compressLevel}
                    gradient={cfg.gradient}
                    glow={cfg.glow}
                  />
                )}

                {/* Non-compress size info */}
                {tool.id !== 'compress' && result.original_size && (
                  <div style={{ fontSize: 13, color: '#7a7494' }}>
                    {fmt(result.original_size)} → <b style={{ color: '#047857' }}>{fmt(result.compressed_size)}</b>
                    {result.reduction_pct ? <span style={{ color: '#059669' }}> ({result.reduction_pct}% smaller)</span> : ''}
                  </div>
                )}

                <a
                  href={downloadUrl}
                  download={result.filename}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 10,
                    alignSelf: 'flex-start',
                    padding: '14px 28px', borderRadius: 12, fontWeight: 800, fontSize: 15,
                    background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                    color: '#fff', textDecoration: 'none',
                    boxShadow: '0 6px 24px rgba(16,185,129,0.30)',
                    transition: 'transform .18s ease, box-shadow .18s ease',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 32px rgba(16,185,129,0.40)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(16,185,129,0.30)'; }}
                >
                  <span style={{ display: 'inline-flex' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                  </span> Download {result.filename}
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
                    ? 'rgba(200,190,240,0.20)'
                    : cfg.gradient,
                  color: (!files.length || status === 'uploading') ? '#b8a2f8' : '#fff',
                  border: `1px solid ${(!files.length || status === 'uploading') ? 'rgba(200,190,240,0.35)' : 'transparent'}`,
                  boxShadow: (!files.length || status === 'uploading') ? 'none' : `0 6px 24px ${cfg.glow}`,
                  cursor: (!files.length || status === 'uploading') ? 'not-allowed' : 'pointer',
                  transition: 'all .2s ease',
                }}
                onMouseEnter={e => { if (files.length && status !== 'uploading') e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}
              >
                {status === 'uploading'
                  ? <><Spinner /> Processing…</>
                  : <><span style={{ display: 'inline-flex', color: '#fff' }}>{ICONS[tool.id]}</span> {cfg.title}</>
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
                color: '#7a7494', cursor: 'pointer',
                fontSize: 13, fontWeight: 600, padding: 0,
                transition: 'color .18s',
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#5a4fdb'}
              onMouseLeave={e => e.currentTarget.style.color = '#7a7494'}
            >
              ↩ Process another file
            </button>
          )}

        </div>{/* end upload form */}

        {/* Usage counter — free plan */}
        {!plan.isPro && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 16px', borderRadius: 12, marginTop: 12,
            background: plan.remaining <= 1 ? 'rgba(245,158,11,0.08)' : 'rgba(124,111,255,0.05)',
            border: `1px solid ${plan.remaining <= 1 ? 'rgba(245,158,11,0.25)' : 'rgba(200,190,240,0.30)'}`,
          }}>
            <span style={{ fontSize: 12, color: '#7a7494', fontWeight: 600 }}>
              {plan.remaining > 0
                ? <>{plan.remaining} of {plan.limit} free file{plan.remaining !== 1 ? 's' : ''} remaining</>
                : <>Free limit reached</>
              }
            </span>
            <button
              onClick={onPricing}
              style={{
                padding: '4px 12px', borderRadius: 8, fontSize: 11, fontWeight: 700,
                background: 'linear-gradient(135deg, #7c6fff, #a78bfa)',
                color: '#fff', border: 'none', cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(124,111,255,0.25)',
              }}
            >
              Upgrade to Pro
            </button>
          </div>
        )}

        {/* Security note */}
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 10,
          padding: '14px 16px', borderRadius: 12, marginTop: 12,
          background: 'rgba(255,255,255,0.40)',
          border: '1px solid rgba(200,190,240,0.30)',
        }}>
          <span style={{ flexShrink: 0, color: '#7c6fff', display: 'flex' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
          </span>
          <span style={{ fontSize: 12, color: '#7a7494', lineHeight: 1.6 }}>
            Your files are processed securely on our server and deleted automatically after download.
          </span>
        </div>

      </div>{/* end main layout */}

      {/* ── Upgrade Modal ── */}
      {showUpgrade && (
        <UpgradeModal
          used={plan.used}
          limit={plan.limit}
          onClose={() => setShowUpgrade(false)}
          onPricing={() => { setShowUpgrade(false); onPricing(); }}
        />
      )}
    </main>
  );
}

/* ── Compress Level Picker (iLovePDF-style) ── */
const COMPRESS_LEVELS = [
  {
    id: 'low',
    label: 'Less Compression',
    desc: 'High quality. Best for printing.',
    estMin: 5, estMax: 20,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v6l3-2" /><path d="M12 3v6l-3-2" />
        <rect x="4" y="12" width="16" height="8" rx="2" />
      </svg>
    ),
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.08)',
    border: 'rgba(59,130,246,0.25)',
  },
  {
    id: 'recommended',
    label: 'Recommended',
    desc: 'Good quality. Significantly smaller.',
    estMin: 20, estMax: 50,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v6l3-2" /><path d="M12 3v6l-3-2" />
        <path d="M12 21v-6l3 2" /><path d="M12 21v-6l-3 2" />
        <rect x="4" y="8" width="16" height="8" rx="2" />
      </svg>
    ),
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.30)',
    badge: 'Best',
  },
  {
    id: 'high',
    label: 'Extreme Compression',
    desc: 'Smallest size. Pages rasterised to JPEG.',
    estMin: 50, estMax: 80,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="4 14 8 10 12 14 16 10 20 14" />
        <line x1="4" y1="18" x2="20" y2="18" />
      </svg>
    ),
    color: '#ef4444',
    bg: 'rgba(239,68,68,0.08)',
    border: 'rgba(239,68,68,0.25)',
  },
];

function CompressLevelPicker({ level, setLevel, gradient, glow, fileSize }) {
  return (
    <div style={{ marginTop: 20, marginBottom: 20 }}>
      {/* Original file size header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18,
        padding: '14px 20px', borderRadius: 14,
        background: 'rgba(255,255,255,0.70)',
        border: '1px solid rgba(200,190,240,0.35)',
        backdropFilter: 'blur(12px)',
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7c6fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
        </svg>
        <span style={{ fontSize: 14, color: '#44405a', fontWeight: 600 }}>
          Your file:
        </span>
        <span style={{ fontSize: 17, fontWeight: 900, color: '#1e1b3a' }}>{fmt(fileSize)}</span>
      </div>

      {/* Section label */}
      <div style={{ fontSize: 13, fontWeight: 700, color: '#44405a', letterSpacing: '0.3px', marginBottom: 12 }}>
        Select compression level
      </div>

      {/* Level cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
        {COMPRESS_LEVELS.map(lv => {
          const active = level === lv.id;
          // Estimated output range based on file size
          const estHigh = Math.round(fileSize * (1 - lv.estMin / 100));
          const estLow = Math.round(fileSize * (1 - lv.estMax / 100));
          const estMid = Math.round((estHigh + estLow) / 2);
          const savedMid = fileSize - estMid;
          const barPct = Math.max(8, Math.round((estMid / fileSize) * 100));

          return (
            <button
              key={lv.id}
              onClick={() => setLevel(lv.id)}
              style={{
                position: 'relative',
                padding: '20px 16px 18px',
                borderRadius: 16,
                background: active ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.50)',
                backdropFilter: 'blur(14px)',
                border: `2.5px solid ${active ? lv.color : 'rgba(200,190,240,0.30)'}`,
                boxShadow: active
                  ? `0 8px 28px ${lv.border}, 0 0 0 1px rgba(255,255,255,0.5) inset`
                  : '0 2px 12px rgba(124,111,255,0.04)',
                cursor: 'pointer',
                transition: 'all .22s ease',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                textAlign: 'center',
                transform: active ? 'translateY(-3px) scale(1.02)' : 'none',
              }}
            >
              {/* Badge */}
              {lv.badge && (
                <div style={{
                  position: 'absolute', top: -10, right: 14,
                  padding: '3px 12px', borderRadius: 99,
                  background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
                  color: '#fff', fontSize: 10, fontWeight: 800, letterSpacing: '0.5px',
                  boxShadow: '0 2px 8px rgba(245,158,11,0.35)',
                }}>
                  {lv.badge}
                </div>
              )}

              {/* Icon */}
              <div style={{
                width: 44, height: 44, borderRadius: 14,
                background: active ? lv.bg : 'rgba(124,111,255,0.04)',
                border: `1px solid ${active ? lv.border : 'rgba(200,190,240,0.20)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: active ? lv.color : '#7a7494',
                transition: 'all .2s ease',
              }}>
                {lv.icon}
              </div>

              {/* Label */}
              <div style={{
                fontSize: 13, fontWeight: 800,
                color: active ? lv.color : '#44405a',
                transition: 'color .2s',
              }}>
                {lv.label}
              </div>

              {/* Description */}
              <div style={{ fontSize: 11, color: '#7a7494', lineHeight: 1.4, minHeight: 28 }}>
                {lv.desc}
              </div>

              {/* ── Visual comparison: Original vs Compressed ── */}
              {fileSize > 0 && (
                <div style={{
                  marginTop: 6, padding: '10px 12px', borderRadius: 12, width: '100%',
                  background: active ? lv.bg : 'rgba(200,190,240,0.06)',
                  border: `1px solid ${active ? lv.border : 'rgba(200,190,240,0.15)'}`,
                  transition: 'all .2s',
                }}>
                  {/* Original bar */}
                  <div style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span style={{ fontSize: 10, fontWeight: 600, color: '#7a7494' }}>Original</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#44405a' }}>{fmt(fileSize)}</span>
                    </div>
                    <div style={{
                      height: 7, borderRadius: 99, background: 'rgba(200,190,240,0.18)',
                      overflow: 'hidden',
                    }}>
                      <div style={{
                        height: '100%', width: '100%', borderRadius: 99,
                        background: 'rgba(200,190,240,0.45)',
                      }} />
                    </div>
                  </div>

                  {/* Compressed bar */}
                  <div style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span style={{ fontSize: 10, fontWeight: 600, color: active ? lv.color : '#7a7494' }}>Compressed</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: active ? lv.color : '#44405a' }}>~{fmt(estMid)}</span>
                    </div>
                    <div style={{
                      height: 7, borderRadius: 99, background: 'rgba(200,190,240,0.18)',
                      overflow: 'hidden',
                    }}>
                      <div style={{
                        height: '100%', width: `${barPct}%`, borderRadius: 99,
                        background: active
                          ? `linear-gradient(90deg, ${lv.color}, ${lv.color}cc)`
                          : 'rgba(124,111,255,0.25)',
                        transition: 'width 0.5s ease, background .2s',
                      }} />
                    </div>
                  </div>

                  {/* Savings row */}
                  <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '5px 8px', borderRadius: 8, marginTop: 2,
                    background: active ? 'rgba(255,255,255,0.60)' : 'rgba(255,255,255,0.30)',
                  }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#047857' }}>
                      You save ~{fmt(savedMid)}
                    </span>
                    <span style={{
                      fontSize: 11, fontWeight: 900,
                      color: active ? lv.color : '#44405a',
                      background: active ? 'rgba(255,255,255,0.70)' : 'transparent',
                      padding: '1px 7px', borderRadius: 6,
                    }}>
                      -{lv.estMin}–{lv.estMax}%
                    </span>
                  </div>
                </div>
              )}

              {/* Radio dot */}
              <div style={{
                width: 18, height: 18, borderRadius: '50%', marginTop: 8,
                border: `2.5px solid ${active ? lv.color : 'rgba(200,190,240,0.40)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'border-color .2s',
              }}>
                {active && (
                  <div style={{
                    width: 9, height: 9, borderRadius: '50%',
                    background: lv.color,
                  }} />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── Compress Result — visual bar chart ── */
function CompressResult({ originalSize, compressedSize, reductionPct, level, gradient, glow }) {
  const saved = originalSize - compressedSize;
  const ratio = compressedSize / originalSize;
  const barPct = Math.max(5, Math.round(ratio * 100));
  const levelMeta = COMPRESS_LEVELS.find(l => l.id === level) || COMPRESS_LEVELS[1];

  return (
    <div style={{
      marginTop: 12, padding: '18px 20px', borderRadius: 16,
      background: 'rgba(255,255,255,0.55)',
      border: '1px solid rgba(16,185,129,0.20)',
    }}>
      {/* Size comparison header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#44405a' }}>Size Comparison</span>
        <span style={{
          padding: '3px 10px', borderRadius: 99,
          background: levelMeta.bg,
          border: `1px solid ${levelMeta.border}`,
          fontSize: 10, fontWeight: 700, color: levelMeta.color,
        }}>
          {levelMeta.label}
        </span>
      </div>

      {/* Original bar */}
      <div style={{ marginBottom: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 11, color: '#7a7494', fontWeight: 600 }}>Original</span>
          <span style={{ fontSize: 11, color: '#7a7494', fontWeight: 700 }}>{fmt(originalSize)}</span>
        </div>
        <div style={{
          height: 10, borderRadius: 99, background: 'rgba(200,190,240,0.20)',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%', width: '100%', borderRadius: 99,
            background: 'rgba(200,190,240,0.40)',
          }} />
        </div>
      </div>

      {/* Compressed bar */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 11, color: '#047857', fontWeight: 600 }}>Compressed</span>
          <span style={{ fontSize: 11, color: '#047857', fontWeight: 700 }}>{fmt(compressedSize)}</span>
        </div>
        <div style={{
          height: 10, borderRadius: 99, background: 'rgba(200,190,240,0.20)',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%', width: `${barPct}%`, borderRadius: 99,
            background: 'linear-gradient(90deg, #10b981, #34d399)',
            transition: 'width 0.8s cubic-bezier(.4,0,.2,1)',
          }} />
        </div>
      </div>

      {/* Stats row */}
      <div style={{
        display: 'flex', gap: 12, flexWrap: 'wrap',
      }}>
        <div style={{
          flex: 1, minWidth: 100, padding: '10px 14px', borderRadius: 12,
          background: 'rgba(16,185,129,0.08)',
          border: '1px solid rgba(16,185,129,0.20)',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 20, fontWeight: 900, color: '#047857' }}>{reductionPct}%</div>
          <div style={{ fontSize: 10, color: '#7a7494', fontWeight: 600, marginTop: 2 }}>Reduction</div>
        </div>
        <div style={{
          flex: 1, minWidth: 100, padding: '10px 14px', borderRadius: 12,
          background: 'rgba(124,111,255,0.06)',
          border: '1px solid rgba(124,111,255,0.15)',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 20, fontWeight: 900, color: '#5a4fdb' }}>{fmt(saved)}</div>
          <div style={{ fontSize: 10, color: '#7a7494', fontWeight: 600, marginTop: 2 }}>Saved</div>
        </div>
        <div style={{
          flex: 1, minWidth: 100, padding: '10px 14px', borderRadius: 12,
          background: 'rgba(245,158,11,0.06)',
          border: '1px solid rgba(245,158,11,0.15)',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 20, fontWeight: 900, color: '#b45309' }}>{fmt(compressedSize)}</div>
          <div style={{ fontSize: 10, color: '#7a7494', fontWeight: 600, marginTop: 2 }}>Final Size</div>
        </div>
      </div>
    </div>
  );
}

/* ── Mini spinner ── */
function Spinner() {
  return (
    <span style={{
      display: 'inline-block',
      width: 18, height: 18,
      border: '2.5px solid rgba(124,111,255,0.2)',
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
