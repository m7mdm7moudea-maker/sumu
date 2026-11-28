import { linkProps, useTr } from '@/content/helpers';
import type { Bi } from '@/content/types';
import type { StoreShared } from '@/types/store';
import { usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

type Css = CSSProperties & Record<`--${string}`, string | number>;

/**
 * Pointed (keel) arch — the mihrab silhouette that frames the brand, drawn as two gold hairlines.
 * The cap keeps its shape in a 400-wide box; only the straight legs grow, so the arch always runs
 * from just under the header to the bottom of the screen whatever the phone's height.
 */
const archPaths = (h: number) => ({
    outer: `M48 ${h} V270 C48 166 120 98 200 14 C280 98 352 166 352 270 V${h}`,
    inner: `M64 ${h} V274 C64 176 132 114 200 36 C268 114 336 176 336 274 V${h}`,
});
const ARCH_DEFAULT_H = 640;

/** Sparks inside the arch: [x %, y %, size px, first-light delay s] — kept off the logo and the text. */
const SPARKS: [number, number, number, number][] = [
    [50, 5, 3, 3.2],
    [33, 13, 2, 4.4],
    [66, 15, 3, 5.6],
    [22, 30, 2, 3.8],
    [79, 34, 2, 6.2],
    [18, 52, 3, 5.0],
    [83, 56, 3, 3.5],
    [24, 76, 2, 6.8],
    [76, 82, 2, 4.1],
];

/** Height of the arch box in viewBox units (box width = 400), measured from the element. */
function useArchHeight() {
    const ref = useRef<SVGSVGElement>(null);
    const [h, setH] = useState(ARCH_DEFAULT_H);
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof ResizeObserver === 'undefined') return;
        const measure = () => {
            const r = el.getBoundingClientRect();
            if (r.width > 0) setH(Math.max(420, Math.round((400 * r.height) / r.width)));
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    return [ref, h] as const;
}

/** Eight-point star lattice (khatam) used as a whisper-quiet fabric texture. */
function StarLattice() {
    return (
        <svg className="absolute inset-0 -z-20 h-full w-full text-[var(--ed-gold)]" aria-hidden>
            <defs>
                <pattern id="ed-khatam" width="56" height="56" patternUnits="userSpaceOnUse">
                    <g fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.07">
                        <rect x="14" y="14" width="28" height="28" />
                        <rect x="14" y="14" width="28" height="28" transform="rotate(45 28 28)" />
                        <circle cx="28" cy="28" r="4" />
                        <path d="M0 28h8M48 28h8M28 0v8M28 48v8" />
                    </g>
                </pattern>
                <radialGradient id="ed-fade" cx="50%" cy="42%" r="65%">
                    <stop offset="0" stopColor="#fff" stopOpacity="1" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </radialGradient>
                <mask id="ed-lattice-mask">
                    <rect width="100%" height="100%" fill="url(#ed-fade)" />
                </mask>
            </defs>
            <rect width="100%" height="100%" fill="url(#ed-khatam)" mask="url(#ed-lattice-mask)" />
        </svg>
    );
}

export interface CoverProps {
    season: Bi;
    title: Bi;
    subtitle: Bi;
    cta: Bi;
    ctaHref: string;
    /** empty = the store logo (Settings → هوية ونصوص المتجر), else the built-in gold mark */
    logoImage: string;
    /** word under the logo */
    brand: string;
    showSignature: boolean;
}

export function Cover({ season, title, subtitle, cta, ctaHref, logoImage, brand, showSignature }: CoverProps) {
    const t = useTr();
    const { store } = usePage<{ store: StoreShared }>().props;
    const logo = logoImage || store?.logos?.header || '/media/logo-gold.png';
    const [archRef, archH] = useArchHeight();
    const arch = archPaths(archH);
    return (
        <section className="ed-night ed-cover relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 pt-28 pb-12">
            <StarLattice />
            {/* warm light pooling inside the arch, like light on silk */}
            <div className="ed-glow absolute top-[22%] left-1/2 -z-10 size-[120vw] max-h-[720px] max-w-[720px] -translate-x-1/2 rounded-full" aria-hidden />

            {/* the mihrab arch: apex just under the header, legs to the bottom edge */}
            <svg
                ref={archRef}
                className="ed-arch absolute inset-x-0 top-[5.5rem] -z-10 mx-auto h-[calc(100%-5.5rem)] w-full max-w-[460px] overflow-visible text-[var(--ed-gold)]"
                viewBox={`0 0 400 ${archH}`}
                preserveAspectRatio="xMidYMin meet"
                fill="none"
                stroke="currentColor"
                aria-hidden
            >
                <path pathLength={1} d={arch.outer} strokeWidth="0.9" opacity="0.75" />
                <path pathLength={1} d={arch.inner} strokeWidth="0.5" opacity="0.45" />
                {/* keystone ornament at the apex */}
                <path pathLength={1} d="M200 0 l6 8 -6 8 -6 -8z" strokeWidth="0.7" opacity="0.8" />
            </svg>

            {/* gold sparks inside the arch, lighting up one after another */}
            <div className="pointer-events-none absolute inset-x-0 top-[5.5rem] bottom-0 -z-10 mx-auto w-full max-w-[460px]" aria-hidden>
                {SPARKS.map(([x, y, size, delay], i) => (
                    <span key={i} className="ed-spark" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, '--d': `${delay}s` } as Css} />
                ))}
            </div>

            <div className="relative flex w-full max-w-sm flex-col items-center text-center">
                {/* the brand mark fills with gold from the bottom, then a single sheen passes */}
                {showSignature && (
                    <>
                        <div className="ed-mark relative" style={{ '--ed-logo': `url("${logo}")` } as Css} aria-hidden>
                            <img src={logo} alt="" className="ed-mark-ink h-36 w-auto md:h-44 [@media(max-height:720px)]:h-24" />
                        </div>
                        {brand && (
                            <span className="ed-fade-up font-brand mt-5 text-[17px] font-semibold tracking-[0.55em] text-[var(--ed-gold)]" dir="ltr" style={{ '--d': '1.9s' } as Css}>
                                {brand}
                            </span>
                        )}
                    </>
                )}

                <span className="ed-fade-up mt-10 flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-[var(--ed-gold)]/80" style={{ '--d': '2.2s' } as Css}>
                    <span className="h-px w-8 bg-current" />
                    {t(season)}
                    <span className="h-px w-8 bg-current" />
                </span>
                <h1 className="ed-fade-up font-ruqaa text-gold-gradient mt-3 text-[50px] leading-none md:text-[68px]" style={{ '--d': '2.35s' } as Css}>
                    {t(title)}
                </h1>
                <p className="ed-fade-up mt-4 max-w-[19rem] text-[15px] leading-relaxed text-white/70" style={{ '--d': '2.5s' } as Css}>
                    {t(subtitle)}
                </p>
                <a
                    {...linkProps(ctaHref)}
                    className="ed-fade-up ed-cta mt-8 inline-flex items-center gap-2 border-b border-[var(--ed-gold)]/70 pb-1 text-sm font-semibold text-[var(--ed-gold)]"
                    style={{ '--d': '2.7s' } as Css}
                >
                    {t(cta)}
                    <ArrowLeft className="size-4 -rotate-90" />
                </a>
            </div>
        </section>
    );
}
