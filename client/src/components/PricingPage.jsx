import React, { useState } from 'react';

/* ── SVG icons ───────────────────────────────────────────────── */
const CHECK = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#10b981" opacity=".15" /><polyline points="8 12 11 15 16 9" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);
const CROSS = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#ef4444" opacity=".10" /><line x1="15" y1="9" x2="9" y2="15" stroke="#d4d0e8" strokeWidth="2" strokeLinecap="round" /><line x1="9" y1="9" x2="15" y2="15" stroke="#d4d0e8" strokeWidth="2" strokeLinecap="round" /></svg>
);

const FREE_FEATURES = [
    { text: 'All 14+ PDF & image tools', ok: true },
    { text: '5 file operations total', ok: true },
    { text: 'Max 10 MB per file', ok: true },
    { text: 'Standard processing', ok: true },
    { text: 'Unlimited usage', ok: false },
    { text: 'Priority speed', ok: false },
];

const PRO_FEATURES = [
    { text: 'All 14+ PDF & image tools', ok: true },
    { text: 'Unlimited file operations', ok: true },
    { text: 'Max 100 MB per file', ok: true },
    { text: 'Priority processing', ok: true },
    { text: 'Unlimited usage forever', ok: true },
    { text: 'Priority support', ok: true },
];

export default function PricingPage({ onBack, plan, activatePro }) {
    const isPro = plan === 'pro';
    const [billing, setBilling] = useState('monthly'); // 'monthly' | 'yearly'

    const monthlyPrice = 199;
    const yearlyPrice = 149; // discounted
    const price = billing === 'yearly' ? yearlyPrice : monthlyPrice;

    const handleBuyPro = () => {
        if (window.confirm(
            `This will activate Pro plan (₹${price}/${billing === 'yearly' ? 'mo billed yearly' : 'month'}).\nIn production, Razorpay payment gateway will open.\n\nSimulate successful payment?`
        )) {
            activatePro();
        }
    };

    return (
        <main className="vr-pricing-page">

            {/* ── Purple hero backdrop ── */}
            <div className="vr-pricing-hero">
                {/* Decorative orbs */}
                <div className="vr-pricing-orb vr-pricing-orb-1" />
                <div className="vr-pricing-orb vr-pricing-orb-2" />
                <div className="vr-pricing-orb vr-pricing-orb-3" />

                {/* Back button */}
                <button className="vr-pricing-back" onClick={onBack}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                    Back to Tools
                </button>

                <h1 className="vr-pricing-title">Our Pricing & Plans</h1>
                <p className="vr-pricing-subtitle">
                    Simple, transparent pricing. Start free — upgrade when you need unlimited power.
                </p>

                {/* ── Monthly / Yearly toggle ── */}
                <div className="vr-pricing-toggle">
                    <button
                        className={`vr-pricing-toggle-btn ${billing === 'monthly' ? 'active' : ''}`}
                        onClick={() => setBilling('monthly')}
                    >MONTHLY</button>
                    <button
                        className={`vr-pricing-toggle-btn ${billing === 'yearly' ? 'active' : ''}`}
                        onClick={() => setBilling('yearly')}
                    >
                        YEARLY
                        <span className="vr-pricing-save-tag">Save 25%</span>
                    </button>
                </div>
            </div>

            {/* ── Cards ── */}
            <div className="vr-pricing-cards">

                {/* ─── FREE card ─── */}
                <div className="vr-pricing-card">
                    <div className="vr-pricing-card-label" style={{ background: 'linear-gradient(135deg, #c4b5fd, #a78bfa)' }}>
                        FREE
                    </div>
                    <div className="vr-pricing-card-body">
                        <div className="vr-pricing-price-row">
                            <span className="vr-pricing-currency">₹</span>
                            <span className="vr-pricing-amount">0</span>
                            <span className="vr-pricing-period">/forever</span>
                        </div>
                        <ul className="vr-pricing-features">
                            {FREE_FEATURES.map((f, i) => (
                                <li key={i} className={`vr-pricing-feat ${f.ok ? '' : 'disabled'}`}>
                                    {f.ok ? CHECK : CROSS}
                                    <span>{f.text}</span>
                                </li>
                            ))}
                        </ul>
                        <button className="vr-pricing-btn free" onClick={onBack}>
                            {isPro ? 'Current: Pro' : 'Get Started Free'}
                        </button>
                    </div>
                </div>

                {/* ─── PRO card (featured) ─── */}
                <div className="vr-pricing-card featured">
                    <div className="vr-pricing-card-label" style={{ background: 'linear-gradient(135deg, #ec4899, #f472b6)' }}>
                        PRO
                    </div>
                    <div className="vr-pricing-popular-badge">MOST POPULAR</div>
                    <div className="vr-pricing-card-body">
                        <div className="vr-pricing-price-row">
                            <span className="vr-pricing-currency">₹</span>
                            <span className="vr-pricing-amount">{price}</span>
                            <span className="vr-pricing-period">/{billing === 'yearly' ? 'mo' : 'mon'}</span>
                        </div>
                        {billing === 'yearly' && (
                            <div className="vr-pricing-billed-note">
                                Billed ₹{yearlyPrice * 12}/year · <s>₹{monthlyPrice * 12}</s>
                            </div>
                        )}
                        <ul className="vr-pricing-features">
                            {PRO_FEATURES.map((f, i) => (
                                <li key={i} className="vr-pricing-feat">
                                    {CHECK}
                                    <span>{f.text}</span>
                                </li>
                            ))}
                        </ul>
                        <button
                            className="vr-pricing-btn pro"
                            onClick={handleBuyPro}
                            disabled={isPro}
                        >
                            {isPro ? '✓ You\'re on Pro!' : `Upgrade — ₹${price}/mo`}
                        </button>
                        {!isPro && (
                            <div className="vr-pricing-secure">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                                Secure payment via Razorpay · Cancel anytime
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* ── FAQ ── */}
            <div className="vr-pricing-faq">
                <h3>Frequently Asked Questions</h3>
                <div className="vr-pricing-faq-grid">
                    <div className="vr-pricing-faq-item">
                        <strong>What happens at the free limit?</strong>
                        <p>You'll see a friendly upgrade prompt. Your files are never lost.</p>
                    </div>
                    <div className="vr-pricing-faq-item">
                        <strong>Can I cancel anytime?</strong>
                        <p>Yes! Cancel your Pro subscription anytime — no questions asked.</p>
                    </div>
                    <div className="vr-pricing-faq-item">
                        <strong>Is my data safe?</strong>
                        <p>Files are encrypted in transit, processed securely, and auto-deleted.</p>
                    </div>
                    <div className="vr-pricing-faq-item">
                        <strong>What payment methods?</strong>
                        <p>We accept UPI, cards, net banking, and wallets via Razorpay.</p>
                    </div>
                </div>
            </div>

        </main>
    );
}
