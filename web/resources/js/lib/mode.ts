import { useEffect, useState } from 'react';

/**
 * Light / dark mode for the storefront.
 * Starts from the phone's setting; once the visitor taps the toggle her choice is remembered.
 * The attribute is set before first paint by the inline script in app.blade.php (no flash).
 *   <html data-mode="light|dark">   — every theme defines both (see resources/css/themes/*.css)
 */
export type Mode = 'light' | 'dark';

const KEY = 'sumu-mode';

function stored(): Mode | null {
    try {
        const v = localStorage.getItem(KEY);
        return v === 'light' || v === 'dark' ? v : null;
    } catch {
        return null;
    }
}

const system = (): Mode => (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

function apply(mode: Mode) {
    const html = document.documentElement;
    html.dataset.mode = mode;
    html.style.colorScheme = mode;
    // browser chrome colour follows the page (deep plum / ivory)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'dark' ? '#1A0A21' : '#FBF8F3');
}

export function useMode() {
    const [mode, setMode] = useState<Mode>(() => (typeof document === 'undefined' ? 'light' : ((document.documentElement.dataset.mode as Mode) ?? 'light')));

    // follow the phone's setting live until the visitor picks one
    useEffect(() => {
        const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
        if (!mq) return;
        const onChange = () => {
            if (stored()) return;
            const m = system();
            apply(m);
            setMode(m);
        };
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);

    const toggle = () => {
        const next: Mode = mode === 'dark' ? 'light' : 'dark';
        try {
            localStorage.setItem(KEY, next);
        } catch {
            /* private mode: still switches for this page */
        }
        apply(next);
        setMode(next);
    };

    return { mode, toggle };
}
