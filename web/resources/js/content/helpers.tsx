import { useI18n } from '@/lib/i18n';
import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import type { Bi } from './types';

/** Bilingual text → current language. English falls back to the en.json translation of the Arabic. */
export function useTr() {
    const { t, locale } = useI18n();
    return (v: Bi | string | undefined | null): string => {
        if (!v) return '';
        if (typeof v === 'string') return t(v);
        return locale === 'en' ? v.en?.trim() || t(v.ar) : v.ar;
    };
}

/** Renders "before [highlight] after" with the bracketed word wrapped in `className`. */
export function Highlight({ text, className = 'text-gold-gradient' }: { text: string; className?: string }) {
    const [pre, word = '', post = ''] = text.split(/\[|\]/);
    return (
        <>
            {pre}
            {word && <span className={className}>{word}</span>}
            {post}
        </>
    );
}

/** Strip [highlight] brackets (for alt text, aria labels). */
export const plain = (s: string) => s.replace(/[[\]]/g, '');

/**
 * Responsive attributes for an image URL. Editor uploads exist at 500/1000/1600 (…-1000.webp),
 * built media at 700/1400 for the photos that have both — anything else is used as is.
 */
export function imgAttrs(src: string | undefined, sizes = '100vw'): { src: string; srcSet?: string; sizes?: string } {
    if (!src) return { src: '' };
    const up = src.match(/^(\/storage\/content\/.+)-1000\.(webp|jpg|png)$/);
    if (up) return { src, srcSet: [500, 1000, 1600].map((w) => `${up[1]}-${w}.${up[2]} ${w}w`).join(', '), sizes };
    return { src };
}

/** A link prop: in-page anchors and site paths stay in the tab, others open safely in a new one. */
export const linkProps = (href: string) =>
    /^https?:\/\//i.test(href) && (typeof window === 'undefined' || !href.startsWith(window.location.origin)) ? { href, target: '_blank', rel: 'noopener noreferrer' } : { href };

/** Site paths use Inertia navigation; anchors and external links a plain <a>. */
export function SmartLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
    if (href.startsWith('/') && !href.startsWith('//')) {
        return (
            <Link href={href} className={className}>
                {children}
            </Link>
        );
    }
    return (
        <a {...linkProps(href)} className={className}>
            {children}
        </a>
    );
}
