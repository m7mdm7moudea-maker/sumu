import { Lightbox, type LightboxImage } from '@/components/store/lightbox';
import { linkProps } from '@/content/helpers';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Expand } from 'lucide-react';
import { type CSSProperties, type ReactNode, createContext, useContext, useEffect, useRef, useState } from 'react';
import { useReveal } from '../edition/use-scroll-var';

/* ─────────────────────────────────────────────────────────────
   Atelier primitives: the six chapters of the thread-to-khimar story,
   the chapter currently on screen, the chosen colour, the arch door
   that opens per chapter and the editorial benefit block.
   ───────────────────────────────────────────────────────────── */

export type Css = CSSProperties & Record<`--${string}`, string | number>;

export const pad = (n: number) => String(n).padStart(2, '0');
export const large = (url: string) => url.replace(/-500\.webp$/, '-1000.webp');

/** Licensed atelier photography (3:4, ~1000×1333) in public/media/atelier/. */
export const ATELIER = {
    thread: '/media/atelier/thread.webp',
    rolls: '/media/atelier/rolls.webp',
    loom: '/media/atelier/loom.webp',
    dye: '/media/atelier/dye.webp',
    cutting: '/media/atelier/cutting.webp',
    sewing: '/media/atelier/sewing.webp',
} as const;

/** The six chapters from thread to doorstep. */
export const STATIONS = [
    { n: 1, label: 'الخيط' },
    { n: 2, label: 'النسيج' },
    { n: 3, label: 'اللون' },
    { n: 4, label: 'القصّة' },
    { n: 5, label: 'الخمار' },
    { n: 6, label: 'لحد بابك' },
] as const;

export const stationId = (n: number) => `at-ch-${n}`;

/* ───────── shared state: chapter on screen + chosen colour ───────── */

interface Story {
    /** Chapter on screen: 0 = the box, 1…6 chapters, 7 = the end, null = unknown. */
    active: number | null;
    setActive: (n: number | null) => void;
    dye: { name: string; hex: string } | null;
    setDye: (d: { name: string; hex: string }) => void;
}

const StoryContext = createContext<Story | null>(null);

export function StoryProvider({ children }: { children: ReactNode }) {
    const [active, setActive] = useState<number | null>(0);
    const [dye, setDye] = useState<Story['dye']>(null);
    return <StoryContext.Provider value={{ active, setActive, dye, setDye }}>{children}</StoryContext.Provider>;
}

export function useStory() {
    const g = useContext(StoryContext);
    if (!g) throw new Error('useStory outside StoryProvider');
    return g;
}

/**
 * A real photo that only starts downloading when it is ~300px from the viewport
 * (native lazy-loading fetches far too early on phones, which would blow the first-screen budget).
 */
export function Photo({ src, alt = '', className }: { src: string; alt?: string; className?: string }) {
    const ref = useRef<HTMLImageElement>(null);
    const [near, setNear] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (!('IntersectionObserver' in window)) return setNear(true);
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) {
                    setNear(true);
                    io.disconnect();
                }
            },
            { rootMargin: '300px 0px' },
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return (
        <img
            ref={ref}
            src={near ? src : undefined}
            alt={alt}
            decoding="async"
            className={cn('h-full w-full object-cover', near && 'at-fade-in', className)}
        />
    );
}

/* ───────── small pieces ───────── */

/** Eight-point khatam star (two overlapping squares). */
export function Khatam({ className, style }: { className?: string; style?: CSSProperties }) {
    return (
        <svg viewBox="0 0 24 24" className={className} style={style} fill="currentColor" aria-hidden>
            <rect x="5" y="5" width="14" height="14" />
            <rect x="5" y="5" width="14" height="14" transform="rotate(45 12 12)" />
        </svg>
    );
}

export function Reveal({
    children,
    className,
    delay = 0,
    as: Tag = 'div',
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
    as?: 'div' | 'li' | 'p';
}) {
    const ref = useRef<HTMLDivElement>(null);
    useReveal(ref);
    return (
        <Tag ref={ref as never} className={cn('at-reveal', className)} style={{ '--d': `${delay}s` } as Css}>
            {children}
        </Tag>
    );
}

/** Pointed mihrab arch, in objectBoundingBox units so any element can be clipped to it. */
export const ARCH_PATH = 'M0,1 V0.42 C0,0.22 0.3,0.11 0.5,0 C0.7,0.11 1,0.22 1,0.42 V1 Z';

/** Rendered once per page: the clip-path every arch uses. */
export function ArchDefs() {
    return (
        <svg width="0" height="0" className="pointer-events-none absolute" aria-hidden focusable="false">
            <defs>
                <clipPath id="at-arch" clipPathUnits="objectBoundingBox">
                    <path d={ARCH_PATH} />
                </clipPath>
            </defs>
        </svg>
    );
}

/** Gold hairline that traces an arch around its parent. */
export function ArchLine({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
            fill="none"
            aria-hidden
        >
            <path d="M0,100 V42 C0,22 30,11 50,0 C70,11 100,22 100,42 V100" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
    );
}

/**
 * The chapter's arch "door": two plum leaves with a khatam lattice swing open when the
 * door scrolls into view, revealing the station's illustration inside a mihrab arch.
 */
export function ArchDoor({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    useReveal(ref);
    return (
        <div ref={ref} className={cn('at-door relative aspect-[3/4] w-full', className)}>
            <ArchLine className="-inset-2.5 h-[calc(100%+20px)] w-[calc(100%+20px)] text-[var(--at-camel)]/60" />
            <div className="at-arch absolute inset-0 overflow-hidden bg-[var(--at-paper-2)]">
                {children}
                <span className="at-leaf at-leaf-l" aria-hidden />
                <span className="at-leaf at-leaf-r" aria-hidden />
            </div>
            {label && (
                <span className="absolute inset-x-0 -bottom-9 text-center text-[11px] font-semibold text-[var(--at-ink)]/45 [:lang(en)_&]:tracking-[0.2em] [:lang(en)_&]:uppercase">
                    {label}
                </span>
            )}
        </div>
    );
}

/** A square board space with the station number, like a space on the board. */
export function BoardSpace({ n, className }: { n: number; className?: string }) {
    return (
        <span className={cn('at-space inline-grid size-12 shrink-0 place-items-center rounded-md text-2xl', className)}>
            <span className="at-num leading-none">{n}</span>
        </span>
    );
}

export function StationHead({ n, kicker, title, light }: { n: number; kicker: string; title: ReactNode; light?: boolean }) {
    const { t } = useI18n();
    return (
        <Reveal>
            <div className={cn('flex items-center gap-3', light ? 'text-[var(--at-gold-l)]' : 'text-[var(--at-camel-d)]')}>
                <BoardSpace n={n} className={light ? 'at-space-night' : undefined} />
                <div className="text-[12px] leading-tight font-semibold">
                    <p className="[:lang(en)_&]:tracking-[0.18em] [:lang(en)_&]:uppercase">{t('المحطة :n من 6', { n })}</p>
                    <p className={cn('mt-0.5 text-[13px]', light ? 'text-white/60' : 'text-[var(--at-ink)]/55')}>{kicker}</p>
                </div>
            </div>
            <h2
                className={cn(
                    'font-display mt-5 text-[38px] leading-[1.1] font-semibold md:text-[54px]',
                    light ? 'text-[#f6eee2]' : 'text-[var(--at-ink)]',
                )}
            >
                {title}
            </h2>
        </Reveal>
    );
}

/**
 * Editorial benefit block: one short headline, a line or two of copy and a small real detail
 * photo (tap → full screen together with the chapter photo).
 */
export function Benefit({
    headline,
    text,
    photo,
    photoAlt,
    gallery,
    next,
    light,
}: {
    headline: ReactNode;
    text: string;
    photo: string;
    photoAlt: string;
    /** Images shown full-screen when the detail photo is tapped (detail first). */
    gallery: LightboxImage[];
    next: string;
    light?: boolean;
}) {
    const { t } = useI18n();
    const [open, setOpen] = useState<number | null>(null);
    return (
        <>
            <Reveal delay={0.1} className="mt-8">
                <div className="flex items-start gap-5">
                    <button
                        type="button"
                        onClick={() => setOpen(0)}
                        className="at-detail group relative block aspect-[3/4] w-[38%] max-w-[170px] shrink-0 cursor-zoom-in overflow-hidden rounded-[8px]"
                        aria-label={t('تكبير الصورة')}
                    >
                        <Photo src={photo} alt={photoAlt} className="transition duration-700 group-hover:scale-105" />
                        <Expand className="absolute end-2 top-2 size-7 rounded-full bg-black/35 p-1.5 text-white" aria-hidden />
                    </button>
                    <div className="min-w-0 flex-1 pt-1">
                        <p
                            className={cn(
                                'font-display text-[22px] leading-snug font-semibold md:text-[26px]',
                                light ? 'text-[var(--at-gold-l)]' : 'text-[var(--at-plum-2)]',
                            )}
                        >
                            {headline}
                        </p>
                        <p className={cn('mt-2 text-[15px] leading-relaxed', light ? 'text-white/75' : 'text-[var(--at-ink)]/70')}>{text}</p>
                        <a
                            href={next}
                            className={cn(
                                'at-link mt-5 inline-flex items-center gap-1.5 text-[14px] font-bold',
                                light ? 'text-[var(--at-gold-l)]' : 'text-[var(--at-plum-2)]',
                            )}
                        >
                            {next === '#at-end' ? t('للنهاية') : t('المحطة التالية')}
                            <ArrowLeft className="size-4 ltr:rotate-180" />
                        </a>
                    </div>
                </div>
            </Reveal>
            <Lightbox images={gallery} index={open} onClose={() => setOpen(null)} />
        </>
    );
}

/** An editable link: site paths use Inertia navigation, anchors and external URLs a plain <a>. */
export function Lnk({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
    if (/^\/(?!\/)/.test(href)) {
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
