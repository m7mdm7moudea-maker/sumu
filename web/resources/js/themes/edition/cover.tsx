import { linkProps, useTr } from '@/content/helpers';
import type { Bi } from '@/content/types';
import type { StoreShared } from '@/types/store';
import { usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { CSSProperties } from 'react';

type Css = CSSProperties & Record<`--${string}`, string | number>;

/**
 * Pointed (keel) arch — the mihrab silhouette that frames the brand, drawn as two gold hairlines.
 * Coordinates live in a 400×640 box so the arch scales with the phone height.
 */
const ARCH_OUTER = 'M48 640 V300 C48 196 120 128 200 44 C280 128 352 196 352 300 V640';
const ARCH_INNER = 'M64 640 V304 C64 206 132 144 200 66 C268 144 336 206 336 304 V640';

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
    return (
        <section className="ed-night ed-cover relative isolate flex min-h-[100svh] flex-col items-center justify-end overflow-hidden px-6 pt-24 pb-14">
            <StarLattice />
            {/* warm light pooling inside the arch, like light on silk */}
            <div className="ed-glow absolute top-[18%] left-1/2 -z-10 size-[120vw] max-h-[720px] max-w-[720px] -translate-x-1/2 rounded-full" aria-hidden />

            {/* the mihrab arch */}
            <svg
                className="ed-arch absolute inset-x-0 bottom-0 -z-10 mx-auto h-[92%] w-auto max-w-full text-[var(--ed-gold)]"
                viewBox="0 0 400 640"
                preserveAspectRatio="xMidYMax meet"
                fill="none"
                stroke="currentColor"
                aria-hidden
            >
                <path pathLength={1} d={ARCH_OUTER} strokeWidth="0.9" opacity="0.75" />
                <path pathLength={1} d={ARCH_INNER} strokeWidth="0.5" opacity="0.45" />
                {/* keystone ornament at the apex */}
                <path pathLength={1} d="M200 30 l6 8 -6 8 -6 -8z" strokeWidth="0.7" opacity="0.8" />
            </svg>

            <div className="relative flex w-full max-w-sm flex-col items-center text-center">
                {/* the brand mark fills with gold from the bottom, then a single sheen passes */}
                {showSignature && (
                    <>
                        <div className="ed-mark relative" style={{ '--ed-logo': `url("${logo}")` } as Css} aria-hidden>
                            <img src={logo} alt="" className="ed-mark-ink h-36 w-auto md:h-44" />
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
                    className="ed-fade-up mt-8 inline-flex items-center gap-2 border-b border-[var(--ed-gold)]/70 pb-1 text-sm font-semibold text-[var(--ed-gold)]"
                    style={{ '--d': '2.7s' } as Css}
                >
                    {t(cta)}
                    <ArrowLeft className="ed-bob size-4 -rotate-90" />
                </a>
            </div>
        </section>
    );
}
