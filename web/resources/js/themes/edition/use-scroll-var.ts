import { type RefObject, useEffect } from 'react';

type Mode =
    /** 0 when the element's top enters the bottom of the viewport → 1 when its bottom leaves the top. */
    | 'through'
    /** For pinned (sticky) sections: 0 when the top reaches the viewport top → 1 when the bottom reaches the viewport bottom. */
    | 'pin'
    /** 0 when the top enters the viewport bottom → 1 when the top reaches the viewport top. */
    | 'enter';

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Writes the element's scroll progress into the CSS variable `--p` (0…1) so CSS can drive
 * transforms with calc(). One rAF per scroll for all subscribers, no React re-renders.
 * With reduced motion the variable is pinned to `still` (default 1 = final state).
 */
export function useScrollVar(ref: RefObject<HTMLElement | null>, mode: Mode = 'through', still = 1) {
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (reduced()) {
            el.style.setProperty('--p', String(still));
            return;
        }
        const clamp = (v: number) => Math.min(1, Math.max(0, v));
        const update = () => {
            const r = el.getBoundingClientRect();
            const vh = window.innerHeight;
            let p: number;
            if (mode === 'pin') p = clamp(-r.top / Math.max(1, r.height - vh));
            else if (mode === 'enter') p = clamp(1 - r.top / vh);
            else p = clamp((vh - r.top) / (vh + r.height));
            el.style.setProperty('--p', p.toFixed(4));
        };
        return subscribe(update);
    }, [ref, mode, still]);
}

// ---- one shared scroll/resize loop ----
const subscribers = new Set<() => void>();
let frame = 0;
const tick = () => {
    frame = 0;
    subscribers.forEach((fn) => fn());
};
const schedule = () => {
    if (!frame) frame = requestAnimationFrame(tick);
};

function subscribe(fn: () => void) {
    if (subscribers.size === 0) {
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
    }
    subscribers.add(fn);
    fn();
    return () => {
        subscribers.delete(fn);
        if (subscribers.size === 0) {
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
        }
    };
}

/** Adds `is-in` once the element is 15% visible (one-shot reveal for text/cards). */
export function useReveal(ref: RefObject<HTMLElement | null>) {
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (reduced() || !('IntersectionObserver' in window)) {
            el.classList.add('is-in');
            return;
        }
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) {
                    el.classList.add('is-in');
                    io.disconnect();
                }
            },
            { threshold: 0.15 },
        );
        io.observe(el);
        return () => io.disconnect();
    }, [ref]);
}
