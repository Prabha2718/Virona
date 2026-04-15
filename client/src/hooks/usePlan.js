import { useState, useCallback, useEffect } from 'react';

/* ── Plan & usage management (localStorage-backed) ────────────────
   Free plan  → max 5 file operations
   Pro plan   → unlimited, ₹199/month
   ─────────────────────────────────────────────────────────────── */

const STORAGE_KEY = 'virona_plan';
const FREE_LIMIT = 5;

function load() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { plan: 'free', used: 0, proSince: null };
        return JSON.parse(raw);
    } catch {
        return { plan: 'free', used: 0, proSince: null };
    }
}

function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export default function usePlan() {
    const [state, setState] = useState(load);

    // Sync across tabs
    useEffect(() => {
        const handler = (e) => {
            if (e.key === STORAGE_KEY) setState(load());
        };
        window.addEventListener('storage', handler);
        return () => window.removeEventListener('storage', handler);
    }, []);

    const isPro = state.plan === 'pro';
    const used = state.used || 0;
    const remaining = isPro ? Infinity : Math.max(0, FREE_LIMIT - used);
    const canProcess = isPro || used < FREE_LIMIT;

    /** Call after a successful file operation */
    const recordUsage = useCallback(() => {
        setState(prev => {
            const next = { ...prev, used: (prev.used || 0) + 1 };
            save(next);
            return next;
        });
    }, []);

    /** Activate Pro plan (call after payment confirmation) */
    const activatePro = useCallback(() => {
        setState(prev => {
            const next = { ...prev, plan: 'pro', proSince: new Date().toISOString() };
            save(next);
            return next;
        });
    }, []);

    /** Reset to free plan (for testing) */
    const resetPlan = useCallback(() => {
        const next = { plan: 'free', used: 0, proSince: null };
        save(next);
        setState(next);
    }, []);

    return {
        isPro,
        plan: state.plan,
        used,
        remaining,
        limit: FREE_LIMIT,
        canProcess,
        recordUsage,
        activatePro,
        resetPlan,
    };
}
