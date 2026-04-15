import React from 'react';

/* ── Upgrade modal — shown when free limit reached ────────────── */

export default function UpgradeModal({ used, limit, onClose, onPricing }) {
    return (
        <>
            {/* Backdrop */}
            <div className="vr-modal-overlay" onClick={onClose} />

            {/* Modal */}
            <div className="vr-modal">
                {/* Close button */}
                <button className="vr-modal-close" onClick={onClose} aria-label="Close">
                    <svg width="18" height="18" viewBox="0 0 18 18"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                </button>

                {/* Gradient top bar */}
                <div className="vr-modal-topbar" />

                {/* Star icon */}
                <div className="vr-modal-icon">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                </div>

                <h2 className="vr-modal-title">Free limit reached</h2>
                <p className="vr-modal-desc">
                    You've used <strong>{used}</strong> of <strong>{limit}</strong> free files.
                    Upgrade to <strong>Pro</strong> for unlimited access.
                </p>

                {/* Usage meter */}
                <div className="vr-modal-meter">
                    <div className="vr-modal-meter-bar">
                        <div className="vr-modal-meter-fill" style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} />
                    </div>
                    <div className="vr-modal-meter-label">{used}/{limit} files used</div>
                </div>

                {/* Price card */}
                <div className="vr-modal-price-card">
                    <div className="vr-modal-price">₹199<span>/month</span></div>
                    <div className="vr-modal-price-desc">Unlimited files · All tools · Priority speed</div>
                </div>

                {/* Buttons */}
                <div className="vr-modal-actions">
                    <button className="vr-modal-btn primary" onClick={onPricing}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                        View Plans & Upgrade
                    </button>
                    <button className="vr-modal-btn secondary" onClick={onClose}>
                        Maybe later
                    </button>
                </div>
            </div>
        </>
    );
}
