/**
 * FilePreview.jsx
 * Shows a real visual preview of uploaded files:
 *  - PDF  → renders the first page as a canvas thumbnail (via PDF.js)
 *  - Image (JPG/PNG/etc.) → native <img> thumbnail
 *  - DOCX / DOC  → styled file-info card with Word icon
 *  - PPTX / PPT  → styled file-info card with PowerPoint icon
 *  - XLSX / XLS  → styled file-info card with Excel icon
 *  - Other       → generic file card
 */
import React, { useEffect, useRef, useState, useCallback } from 'react';

/* ─── Load PDF.js worker once ──────────────────────────────────── */
let _pdfjsLib = null;
function getPdfjs() {
  if (_pdfjsLib) return Promise.resolve(_pdfjsLib);
  return import('pdfjs-dist').then((mod) => {
    const lib = mod.default ?? mod;
    lib.GlobalWorkerOptions.workerSrc = `${process.env.PUBLIC_URL}/pdf.worker.min.mjs`;
    _pdfjsLib = lib;
    return lib;
  });
}

/* ─── File-type helpers ─────────────────────────────────────────── */
function getFileType(file) {
  const name = file.name.toLowerCase();
  const type = file.type || '';
  if (type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
  if (name.match(/\.(jpg|jpeg|png|gif|bmp|webp|tiff?)$/)) return 'image';
  if (name.match(/\.(docx?|odt)$/) || type.includes('word')) return 'docx';
  if (name.match(/\.(pptx?|odp)$/) || type.includes('presentation')) return 'pptx';
  if (name.match(/\.(xlsx?|ods|csv)$/) || type.includes('spreadsheet')) return 'xlsx';
  return 'other';
}

const FILE_TYPE_META = {
  docx: { icon: '📝', label: 'WORD', color: '#3b82f6', bg: 'rgba(59,130,246,0.18)' },
  pptx: { icon: '📊', label: 'PPTX', color: '#fb923c', bg: 'rgba(234,88,12,0.18)' },
  xlsx: { icon: '📈', label: 'EXCEL', color: '#4ade80', bg: 'rgba(21,128,61,0.18)' },
  other: { icon: '📄', label: 'FILE', color: '#a78bfa', bg: 'rgba(124,111,255,0.18)' },
};

/* ─── Single PDF thumbnail card ────────────────────────────────── */
function PdfThumb({ file, gradient, glow, index, onRemove }) {
  const canvasRef = useRef(null);
  const [pages, setPages] = useState(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const url = URL.createObjectURL(file);

    getPdfjs()
      .then((lib) => lib.getDocument({ url }).promise)
      .then(async (pdf) => {
        if (cancelled) return;
        setPages(pdf.numPages);
        const page = await pdf.getPage(1);
        if (cancelled) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const viewport = page.getViewport({ scale: 1 });
        const scale = Math.min(220 / viewport.width, 280 / viewport.height);
        const scaled = page.getViewport({ scale });

        canvas.width = scaled.width;
        canvas.height = scaled.height;
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport: scaled }).promise;
      })
      .catch(() => { if (!cancelled) setErr(true); });

    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const size = file.size < 1024 * 1024
    ? `${(file.size / 1024).toFixed(1)} KB`
    : `${(file.size / 1024 / 1024).toFixed(2)} MB`;

  return (
    <FileCard
      gradient={gradient} glow={glow} index={index} onRemove={onRemove}
      fileName={file.name} size={size}
      badge={pages !== null ? `${pages} ${pages === 1 ? 'page' : 'pages'}` : null}
    >
      {err ? (
        <div style={{ textAlign: 'center', padding: '18px 10px' }}>
          <div style={{ fontSize: 28, marginBottom: 6 }}>📄</div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.40)' }}>Preview unavailable</div>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: 'auto', display: 'block' }}
        />
      )}
    </FileCard>
  );
}

/* ─── Image thumbnail card ──────────────────────────────────────── */
function ImageThumb({ file, gradient, glow, index, onRemove }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const size = file.size < 1024 * 1024
    ? `${(file.size / 1024).toFixed(1)} KB`
    : `${(file.size / 1024 / 1024).toFixed(2)} MB`;

  return (
    <FileCard
      gradient={gradient} glow={glow} index={index} onRemove={onRemove}
      fileName={file.name} size={size}
    >
      {url ? (
        <img
          src={url}
          alt={file.name}
          style={{
            width: '100%', height: '100%', objectFit: 'cover',
            display: 'block', borderRadius: 0,
          }}
        />
      ) : (
        <div style={{ textAlign: 'center', padding: 16 }}>
          <div style={{ fontSize: 28 }}>🖼️</div>
        </div>
      )}
    </FileCard>
  );
}

/* ─── Generic file-type card (DOCX, PPTX, XLSX, other) ──────────── */
function TypedFileCard({ file, gradient, glow, index, onRemove }) {
  const kind = getFileType(file);
  const meta = FILE_TYPE_META[kind] || FILE_TYPE_META.other;
  const ext = file.name.split('.').pop().toUpperCase();

  const size = file.size < 1024 * 1024
    ? `${(file.size / 1024).toFixed(1)} KB`
    : `${(file.size / 1024 / 1024).toFixed(2)} MB`;

  return (
    <FileCard
      gradient={gradient} glow={glow} index={index} onRemove={onRemove}
      fileName={file.name} size={size}
    >
      <div style={{
        width: '100%', height: '100%', minHeight: 130,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 10,
        background: meta.bg,
        padding: '12px 8px',
      }}>
        <div style={{
          width: 52, height: 52, borderRadius: 14,
          background: gradient,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 24, boxShadow: `0 6px 20px ${glow}`,
        }}>
          {meta.icon}
        </div>
        <div style={{
          fontSize: 11, fontWeight: 800, color: meta.color,
          letterSpacing: '1.5px',
        }}>
          {ext}
        </div>
        {/* Decorative lines */}
        <div style={{ width: 72, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {[80, 60, 70].map((w, i) => (
            <div key={i} style={{
              height: 3, borderRadius: 2,
              width: `${w}%`, marginLeft: 'auto', marginRight: 'auto',
              background: 'rgba(255,255,255,0.12)',
            }} />
          ))}
        </div>
      </div>
    </FileCard>
  );
}

/* ─── Shared card shell ─────────────────────────────────────────── */
function FileCard({ gradient, glow, index, onRemove, fileName, size, badge, children }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0,
      animation: 'fadeUp .3s ease both',
      position: 'relative',
    }}>
      {/* Remove button */}
      <button
        onClick={() => onRemove(index ?? 0)}
        title="Remove file"
        style={{
          position: 'absolute', top: 6, right: 6, zIndex: 10,
          width: 22, height: 22, borderRadius: '50%',
          background: 'rgba(0,0,0,0.65)',
          border: '1px solid rgba(255,255,255,0.20)',
          color: 'rgba(255,255,255,0.75)',
          fontSize: 12, lineHeight: 1, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background .15s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(244,63,94,0.80)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0.65)'}
      >✕</button>

      {/* Thumbnail frame */}
      <div style={{
        width: 140, minHeight: 178,
        borderRadius: 10,
        background: 'rgba(255,255,255,0.06)',
        border: `1.5px solid rgba(255,255,255,0.14)`,
        boxShadow: `0 8px 28px rgba(0,0,0,0.40), 0 0 0 1px ${glow}`,
        overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
      }}>
        {/* Top-edge gradient accent */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 3,
          background: gradient, borderRadius: '10px 10px 0 0', zIndex: 2,
        }} />
        <div style={{ width: '100%' }}>
          {children}
        </div>
      </div>

      {/* File info below thumb */}
      <div style={{ marginTop: 8, width: 140, textAlign: 'center' }}>
        <div style={{
          fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.75)',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          padding: '0 4px',
        }} title={fileName}>
          {fileName}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
          {badge && (
            <span style={{
              fontSize: 10, color: 'rgba(255,255,255,0.38)',
              background: 'rgba(255,255,255,0.07)',
              padding: '2px 7px', borderRadius: 99,
            }}>
              {badge}
            </span>
          )}
          <span style={{
            fontSize: 10, color: 'rgba(255,255,255,0.38)',
            background: 'rgba(255,255,255,0.07)',
            padding: '2px 7px', borderRadius: 99,
          }}>
            {size}
          </span>
        </div>
      </div>

      {/* Order badge (for merge/multi-file tools) */}
      {index !== undefined && index !== null && (
        <div style={{
          position: 'absolute', top: 6, left: 6,
          width: 22, height: 22, borderRadius: '50%',
          background: gradient,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 900, color: '#fff',
          boxShadow: `0 2px 8px ${glow}`,
          zIndex: 10,
        }}>
          {index + 1}
        </div>
      )}
    </div>
  );
}

/* ─── Main FilePreview export ───────────────────────────────────── */
export default function FilePreview({ files, gradient, glow, onFilesChange, multiple = false, accept = '.pdf' }) {
  const handleRemove = useCallback((idx) => {
    const next = files.filter((_, i) => i !== idx);
    onFilesChange(next);
  }, [files, onFilesChange]);

  if (!files || files.length === 0) return null;

  const renderCard = (file, i) => {
    const kind = getFileType(file);
    const showIndex = files.length > 1 ? i : undefined;
    const props = { file, gradient, glow, index: showIndex, onRemove: handleRemove };

    if (kind === 'pdf') return <PdfThumb key={i} {...props} />;
    if (kind === 'image') return <ImageThumb key={i} {...props} />;
    return <TypedFileCard key={i} {...props} />;
  };

  return (
    <div style={{ marginTop: 20 }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 14,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: gradient }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.45)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
            {files.length} file{files.length > 1 ? 's' : ''} selected
          </span>
        </div>
        {files.length > 1 && (
          <button
            onClick={() => onFilesChange([])}
            style={{
              background: 'none', border: 'none',
              color: 'rgba(255,255,255,0.30)', fontSize: 12,
              cursor: 'pointer', padding: 0, fontWeight: 600,
              transition: 'color .15s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#fb7185'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.30)'}
          >
            Clear all
          </button>
        )}
      </div>

      {/* Thumbnail row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        {files.map((file, i) => renderCard(file, i))}

        {/* "Add more" tile — only for multi-file tools */}
        {multiple && files.length < 20 && (
          <AddMoreTile gradient={gradient} glow={glow} onFilesChange={onFilesChange} files={files} accept={accept} />
        )}
      </div>
    </div>
  );
}

/* ─── "Add more files" tile ─────────────────────────────────────── */
function AddMoreTile({ gradient, glow, onFilesChange, files, accept }) {
  const [hov, setHov] = useState(false);
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const incoming = Array.from(e.target.files);
    if (incoming.length) onFilesChange([...files, ...incoming]);
    e.target.value = '';
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 140, height: 178,
        borderRadius: 10,
        background: hov ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.04)',
        border: `2px dashed ${hov ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.14)'}`,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 8,
        cursor: 'pointer', transition: 'all .2s ease',
      }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: '50%',
        background: hov ? gradient : 'rgba(255,255,255,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 20, transition: 'all .2s ease',
        boxShadow: hov ? `0 4px 14px ${glow}` : 'none',
      }}>+</div>
      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>Add more</span>
      <input ref={inputRef} type="file" accept={accept} multiple onChange={handleChange} style={{ display: 'none' }} />
    </div>
  );
}
