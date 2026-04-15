import React from 'react';
import ICONS from './icons';

/* ── Tool definitions grouped by section ────────────────────────── */
const SECTIONS = [
  {
    label: 'Organise PDF',
    accent: '#7c6fff',
    tools: [
      {
        id: 'merge', title: 'Merge PDF',
        desc: 'Combine multiple PDFs into one document in the order you choose.',
        gradient: 'linear-gradient(135deg, #7c6fff 0%, #a78bfa 100%)',
        glow: 'rgba(124,111,255,0.25)', tag: 'Most Popular',
      },
      {
        id: 'split', title: 'Split PDF',
        desc: 'Extract pages or split a PDF into separate files instantly.',
        gradient: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)',
        glow: 'rgba(244,63,94,0.20)', tag: null,
      },
      {
        id: 'compress', title: 'Compress PDF',
        desc: 'Reduce file size while keeping the best possible quality.',
        gradient: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
        glow: 'rgba(245,158,11,0.20)', tag: null,
      },
      {
        id: 'rotate', title: 'Rotate PDF',
        desc: 'Rotate all pages by 90°, 180°, or 270° in seconds.',
        gradient: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
        glow: 'rgba(59,130,246,0.20)', tag: null,
      },
    ],
  },
  {
    label: 'Convert to PDF',
    accent: '#f97316',
    tools: [
      {
        id: 'word_to_pdf', title: 'Word to PDF',
        desc: 'Convert Word documents (.docx) to perfect, shareable PDFs.',
        gradient: 'linear-gradient(135deg, #f97316 0%, #fb923c 100%)',
        glow: 'rgba(249,115,22,0.20)', tag: null,
      },
      {
        id: 'jpg_to_pdf', title: 'JPG to PDF',
        desc: 'Turn any image or set of images into a single PDF instantly.',
        gradient: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
        glow: 'rgba(236,72,153,0.20)', tag: null,
      },
      {
        id: 'pptx_to_pdf', title: 'PowerPoint to PDF',
        desc: 'Convert your .pptx presentations into portable, printable PDFs.',
        gradient: 'linear-gradient(135deg, #ea580c 0%, #fb923c 100%)',
        glow: 'rgba(234,88,12,0.22)', tag: null,
      },
      {
        id: 'excel_to_pdf', title: 'Excel to PDF',
        desc: 'Export spreadsheets to PDF and preserve formatting perfectly.',
        gradient: 'linear-gradient(135deg, #16a34a 0%, #4ade80 100%)',
        glow: 'rgba(22,163,74,0.22)', tag: null,
      },
    ],
  },
  {
    label: 'Convert from PDF',
    accent: '#10b981',
    tools: [
      {
        id: 'pdf_to_word', title: 'PDF to Word',
        desc: 'Turn any PDF into a fully editable Word document in seconds.',
        gradient: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
        glow: 'rgba(16,185,129,0.20)', tag: null,
      },
      {
        id: 'pdf_to_jpg', title: 'PDF to JPG',
        desc: 'Convert each PDF page into a high-quality JPG image.',
        gradient: 'linear-gradient(135deg, #db2777 0%, #f472b6 100%)',
        glow: 'rgba(219,39,119,0.20)', tag: null,
      },
      {
        id: 'pdf_to_pptx', title: 'PDF to PowerPoint',
        desc: 'Convert PDF slides back into editable PowerPoint presentations.',
        gradient: 'linear-gradient(135deg, #c2410c 0%, #fb923c 100%)',
        glow: 'rgba(194,65,12,0.22)', tag: null,
      },
      {
        id: 'pdf_to_excel', title: 'PDF to Excel',
        desc: 'Extract tables and data from PDFs into editable spreadsheets.',
        gradient: 'linear-gradient(135deg, #15803d 0%, #4ade80 100%)',
        glow: 'rgba(21,128,61,0.22)', tag: null,
      },
    ],
  },
  {
    label: 'Image Tools',
    accent: '#a78bfa',
    tools: [
      {
        id: 'image_to_text', title: 'Image to Text (OCR)',
        desc: 'Extract text from any image using AI-powered OCR. Supports 5+ languages.',
        gradient: 'linear-gradient(135deg, #7c3aed 0%, #c4b5fd 100%)',
        glow: 'rgba(124,58,237,0.25)', tag: 'New',
      },
      {
        id: 'remove_background', title: 'Remove Background',
        desc: 'AI instantly removes the background from any photo — outputs a transparent PNG.',
        gradient: 'linear-gradient(135deg, #7c6fff 0%, #f472b6 100%)',
        glow: 'rgba(124,111,255,0.25)', tag: 'New',
      },
    ],
  },
];

/* ── Tool card — light glass on lavender ─────────────────────── */
function ToolCard({ tool, idx, hovered, setHovered, onSelectTool }) {
  const isHov = hovered === tool.id;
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
        background: isHov ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.60)',
        backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        border: `1px solid ${isHov ? 'rgba(200,190,240,0.60)' : 'rgba(200,190,240,0.35)'}`,
        boxShadow: isHov
          ? `0 20px 60px ${tool.glow}, 0 0 0 1px rgba(255,255,255,0.40)`
          : '0 4px 24px rgba(124,111,255,0.06)',
        transform: isHov ? 'translateY(-6px) scale(1.012)' : 'translateY(0) scale(1)',
        transition: 'all .25s cubic-bezier(.4,0,.2,1)',
        animation: `fadeUp .5s ease ${idx * 0.07}s both`,
      }}
    >
      {/* Corner glow blob */}
      <div style={{
        position: 'absolute', top: -40, right: -40, width: 130, height: 130,
        borderRadius: '50%', background: tool.gradient,
        opacity: isHov ? 0.18 : 0.06, filter: 'blur(36px)',
        transition: 'opacity .3s ease', pointerEvents: 'none',
      }} />

      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 14, background: tool.gradient,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff',
          boxShadow: isHov ? `0 8px 24px ${tool.glow}` : `0 4px 12px ${tool.glow}`,
          transition: 'box-shadow .25s ease', flexShrink: 0,
        }}>
          <span style={{ display: 'flex', transform: 'scale(1.35)' }}>{ICONS[tool.id]}</span>
        </div>
        {tool.tag && (
          <div style={{
            padding: '3px 10px', borderRadius: 99,
            background: 'rgba(124,111,255,0.10)', border: '1px solid rgba(124,111,255,0.25)',
            color: '#6b5ce0', fontSize: 10, fontWeight: 700, letterSpacing: '0.5px',
          }}>
            {tool.tag}
          </div>
        )}
      </div>

      {/* Title + desc */}
      <div style={{ fontWeight: 800, fontSize: 16, color: '#1e1b3a', letterSpacing: '-0.3px', marginBottom: 6 }}>
        {tool.title}
      </div>
      <div style={{ fontSize: 12.5, color: '#7a7494', lineHeight: 1.6, marginBottom: 14 }}>
        {tool.desc}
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

export default function HomePage({ onSelectTool, isPro, remaining, limit, onPricing }) {
  const [hovered, setHovered] = React.useState(null);

  return (
    <main style={{ flex: 1, padding: '60px 32px 80px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>

      {/* ── Hero ── */}
      <div style={{ textAlign: 'center', marginBottom: 64, animation: 'fadeUp .6s ease both' }}>
        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '6px 18px', borderRadius: 99,
          background: isPro ? 'rgba(16,185,129,0.10)' : 'rgba(124,111,255,0.10)',
          border: `1px solid ${isPro ? 'rgba(16,185,129,0.25)' : 'rgba(124,111,255,0.25)'}`,
          color: isPro ? '#047857' : '#6b5ce0',
          fontSize: 12, fontWeight: 700, letterSpacing: '0.5px',
          marginBottom: 24, backdropFilter: 'blur(8px)',
        }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: isPro ? '#10b981' : '#7c6fff', display: 'inline-block' }} />
          {isPro ? 'PRO · UNLIMITED · ALL TOOLS' : `FREE · ${remaining} OF ${limit} FILES LEFT`}
        </div>

        <h1 style={{
          fontSize: 'clamp(36px, 5.5vw, 62px)',
          fontWeight: 900, lineHeight: 1.1, letterSpacing: '-2px',
          background: 'linear-gradient(135deg, #1e1b3a 0%, #5a4fdb 60%, #7c6fff 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          Every PDF tool<br />you'll ever need
        </h1>

        <p style={{
          marginTop: 20, fontSize: 18, color: '#7a7494',
          maxWidth: 520, margin: '20px auto 0', lineHeight: 1.65,
        }}>
          Merge, split, compress, convert and rotate PDFs — all in one beautiful place.
          {isPro ? ' Unlimited access, all tools.' : ' Start with 5 free files.'}
        </p>

        {!isPro && (
          <button
            onClick={onPricing}
            style={{
              marginTop: 20, padding: '10px 24px', borderRadius: 12,
              background: 'linear-gradient(135deg, #7c6fff, #a78bfa)',
              color: '#fff', border: 'none', cursor: 'pointer',
              fontSize: 14, fontWeight: 700,
              boxShadow: '0 4px 16px rgba(124,111,255,0.30)',
              transition: 'transform .18s, box-shadow .18s',
              display: 'inline-flex', alignItems: 'center', gap: 8,
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(124,111,255,0.40)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(124,111,255,0.30)'; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
            Upgrade to Pro — ₹199/mo
          </button>
        )}
      </div>

      {/* ── Sections ── */}
      {SECTIONS.map((section, sIdx) => (
        <div key={section.label} style={{ marginBottom: 56 }}>
          {/* Section heading */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
            <div style={{ width: 4, height: 28, borderRadius: 99, background: section.accent, flexShrink: 0 }} />
            <h2 style={{
              fontSize: 20, fontWeight: 800, color: '#1e1b3a', letterSpacing: '-0.4px', margin: 0,
            }}>
              {section.label}
            </h2>
            <div style={{ flex: 1, height: 1, background: 'rgba(200,190,240,0.35)', borderRadius: 99 }} />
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
        color: '#7a7494', fontSize: 13, fontWeight: 500,
      }}>
        Files are processed securely and deleted after download.
      </p>
    </main>
  );
}
