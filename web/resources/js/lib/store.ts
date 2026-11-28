import { useSyncExternalStore } from 'react';

/* ---------- formatting ---------- */

const nf = new Intl.NumberFormat('ar-EG-u-nu-latn');

export const money = (n: number) => `${nf.format(n)} ج.م`;

export const waLink = (phone: string | null | undefined, text: string) =>
    `https://wa.me/${phone ?? ''}?text=${encodeURIComponent(text)}`;

/** Ready WhatsApp message asking a product's price (template from the dashboard: :product, :color, :link). */
export const askPriceMessage = (template: string, product: string, color: string, link: string) =>
    template.replace(':product', product).replace(':color', color).replace(':link', link).trim();

/* ---------- Facebook Pixel ---------- */

declare global {
    interface Window {
        fbq?: (...args: unknown[]) => void;
    }
}

export const track = (event: string, data?: Record<string, unknown>) => {
    if (typeof window !== 'undefined' && window.fbq) window.fbq('track', event, data);
};

/* ---------- bag (client-side, no account needed) ---------- */

export interface BagLine {
    variant_id: number;
    qty: number;
}

const KEY = 'sumu.bag.v1';
const listeners = new Set<() => void>();
let cache: BagLine[] | null = null;

function read(): BagLine[] {
    if (cache) return cache;
    try {
        const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]');
        cache = Array.isArray(parsed) ? parsed.filter((l) => Number.isInteger(l?.variant_id) && l.qty > 0) : [];
    } catch {
        cache = [];
    }
    return cache!;
}

function write(lines: BagLine[]) {
    cache = lines;
    try {
        localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
        /* private mode: bag still works for this page view */
    }
    listeners.forEach((l) => l());
}

if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
        if (e.key === KEY) {
            cache = null;
            listeners.forEach((l) => l());
        }
    });
}

const EMPTY: BagLine[] = [];

export const bag = {
    lines: read,
    add(variant_id: number, qty: number, max: number) {
        const lines = [...read()];
        const i = lines.findIndex((l) => l.variant_id === variant_id);
        if (i >= 0) lines[i] = { variant_id, qty: Math.min(max, lines[i].qty + qty) };
        else lines.push({ variant_id, qty: Math.min(max, qty) });
        write(lines);
    },
    set(variant_id: number, qty: number) {
        write(qty <= 0 ? read().filter((l) => l.variant_id !== variant_id) : read().map((l) => (l.variant_id === variant_id ? { ...l, qty } : l)));
    },
    clear: () => write([]),
};

export function useBag(): BagLine[] {
    return useSyncExternalStore(
        (cb) => {
            listeners.add(cb);
            return () => listeners.delete(cb);
        },
        read,
        () => EMPTY,
    );
}

export const bagCount = (lines: BagLine[]) => lines.reduce((s, l) => s + l.qty, 0);
