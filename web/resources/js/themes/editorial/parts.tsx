import { imgAttrs } from '@/content/helpers';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { type ReactNode, type RefObject, useEffect, useRef } from 'react';

/** Brand mark + SUMU wordmark in a wide-tracked classic serif. `light` = white (over a hero), otherwise black. */
export function EditorialLogo({ light, className }: { light?: boolean; className?: string }) {
    return (
        <span className={cn('inline-flex items-center gap-2.5', className)} dir="ltr">
            <img src="/media/logo-white.png" alt="" className={cn('h-7 w-auto', !light && 'brightness-0')} />
            <span className="font-brand pt-0.5 text-[18px] font-semibold tracking-[0.42em]">SUMU</span>
        </span>
    );
}

/** Small uppercase text link used for "SHOP", "VIEW ALL" etc. */
export function TextLink({ href, children, className, stretch }: { href: string; children: ReactNode; className?: string; stretch?: boolean }) {
    const cls = cn('ed-label ed-link inline-block', stretch && 'after:absolute after:inset-0', className);
    // external links (editor-entered) open safely in a new tab; site paths and #anchors stay in-app
    if (/^(https?:|tel:|mailto:)/i.test(href) && !(typeof window !== 'undefined' && href.startsWith(window.location.origin))) {
        const external = /^https?:/i.test(href);
        return (
            <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={cls}>
                {children}
            </a>
        );
    }
    return (
        <Link href={href} className={cls}>
            {children}
        </Link>
    );
}

/**
 * Scroll-linked reveal for stacked cards: the card fades/scales in as its section enters the
 * viewport and dims/shrinks as the next card slides over it. Writes styles directly on the element
 * (no React re-render per frame) and does nothing when the user prefers reduced motion.
 */
function useStackReveal(section: RefObject<HTMLElement | null>, card: RefObject<HTMLElement | null>) {
    useEffect(() => {
        const el = section.current;
        const target = card.current;
        if (!el || !target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let raf = 0;
        const clamp = (v: number) => Math.min(1, Math.max(0, v));
        const update = () => {
            raf = 0;
            const r = el.getBoundingClientRect();
            const vh = window.innerHeight;
            const enter = clamp(1 - r.top / (vh * 0.85)); // 0 when the section starts entering, 1 when it reaches the top
            const exit = clamp(1 - r.bottom / vh); //         0 while visible, 1 once fully covered/scrolled past
            const opacity = (0.35 + 0.65 * enter) * (1 - 0.65 * exit);
            const scale = 0.94 + 0.06 * enter - 0.06 * exit;
            target.style.opacity = opacity.toFixed(3);
            target.style.transform = `scale(${scale.toFixed(4)})`;
        };
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            cancelAnimationFrame(raf);
        };
    }, [section, card]);
}

/**
 * Framed editorial card that sticks while scrolling; the next one slides over it.
 * Framed (not full-bleed) so the photos are shown at a size their resolution supports.
 */
export function Banner({
    image,
    alt,
    title,
    text,
    href,
    cta,
    eager,
    position = '50% 30%',
}: {
    image: string; // image URL: built-in /media/<name>-700.webp (keeps its 700/1400 srcset) or an uploaded file
    alt: string;
    title: string;
    text?: string;
    href: string;
    cta: string;
    eager?: boolean;
    position?: string;
}) {
    const built = image.match(/^\/media\/(.+)-\d+\.webp$/);
    const img = built
        ? { src: `/media/${built[1]}-700.webp`, srcSet: `/media/${built[1]}-700.webp 700w, /media/${built[1]}-1400.webp 1400w`, sizes: '(min-width: 600px) 520px, 92vw' }
        : imgAttrs(image, '(min-width: 600px) 520px, 92vw');
    const section = useRef<HTMLElement>(null);
    const card = useRef<HTMLDivElement>(null);
    useStackReveal(section, card);

    return (
        // tall wrapper = scroll distance; the inner frame sticks under the header
        <section ref={section} className="relative h-[112svh] bg-white">
            <div className="sticky top-14 flex h-[calc(100svh-3.5rem)] items-center justify-center px-4 py-4 md:px-6">
                <div
                    ref={card}
                    className="relative isolate flex aspect-[4/5] max-h-full w-full max-w-[520px] items-end overflow-hidden bg-[#111] text-white will-change-transform"
                >
                    <img
                        {...img}
                        alt={alt}
                        loading={eager ? 'eager' : 'lazy'}
                        decoding="async"
                        {...(eager ? { fetchPriority: 'high' as const } : {})}
                        className="absolute inset-0 -z-10 h-full w-full object-cover"
                        style={{ objectPosition: position }}
                    />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
                    <div className="relative flex w-full flex-col items-center px-6 pb-8 text-center">
                        <h2 className="ed-hl">{title}</h2>
                        {text && <p className="ed-desc mt-2 max-w-sm">{text}</p>}
                        <TextLink href={href} stretch className="mt-5 text-white">
                            {cta}
                        </TextLink>
                    </div>
                </div>
            </div>
        </section>
    );
}
