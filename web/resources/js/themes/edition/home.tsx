import { ColorDots } from '@/components/store/product-card';
import StoreLayout, { WhatsAppIcon } from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { waLink } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { ProductCardData, StoreShared } from '@/types/store';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { LOOKS, media, type HomeProps } from '../types';
import { useReveal, useScrollVar } from './use-scroll-var';

/* ───────────────────────── helpers ───────────────────────── */

type Css = CSSProperties & Record<`--${string}`, string | number>;

const CHAPTERS = [
    { id: 'ch-collection', label: 'الكوليكشن' },
    { id: 'ch-colors', label: 'الألوان' },
    { id: 'ch-fabric', label: 'الخامة' },
    { id: 'ch-looks', label: 'الإطلالات' },
    { id: 'ch-reviews', label: 'آراء' },
    { id: 'ch-order', label: 'اطلبي' },
] as const;

const pad = (n: number) => String(n).padStart(2, '0');

function Reveal({ children, className, delay = 0, as: Tag = 'div' }: { children: ReactNode; className?: string; delay?: number; as?: 'div' | 'li' | 'p' }) {
    const ref = useRef<HTMLDivElement>(null);
    useReveal(ref);
    return (
        <Tag ref={ref as never} className={cn('ed-reveal', className)} style={{ '--d': `${delay}s` } as Css}>
            {children}
        </Tag>
    );
}

function ChapterHead({ n, title, kicker, light }: { n: number; title: ReactNode; kicker: string; light?: boolean }) {
    return (
        <Reveal className="mx-auto max-w-5xl px-6">
            <div className={cn('flex items-center gap-3 text-[12px] font-semibold tracking-wide', light ? 'text-[var(--ed-gold)]' : 'text-[var(--ed-camel)]')}>
                <span className="ed-num text-2xl">{pad(n)}</span>
                <span className="h-px w-10 bg-current opacity-50" />
                <span>{kicker}</span>
            </div>
            <h2 className={cn('font-display mt-4 text-[40px] leading-[1.05] font-semibold md:text-[64px]', light ? 'text-[#f5efe6]' : 'text-[var(--ed-ink)]')}>{title}</h2>
        </Reveal>
    );
}

/* ───────────────────────── 0 · cover ───────────────────────── */

function Cover() {
    const { t } = useI18n();
    const letters = ['S', 'U', 'M', 'U'];
    return (
        <section className="ed-night relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden px-6 pt-24 pb-16">
            {/* architectural arch grid that draws itself */}
            <svg className="ed-arch absolute inset-0 -z-10 h-full w-full text-[var(--ed-gold)] opacity-60" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeWidth="0.6" aria-hidden>
                {[0, 1, 2, 3, 4].map((i) => (
                    <path key={`a${i}`} pathLength={1} d={`M${40 + i * 80} 800 V${330 - (i % 2) * 30} a40 40 0 0 1 80 0 V800`} opacity={0.55} />
                ))}
                <path pathLength={1} d="M60 800 V300 a140 140 0 0 1 280 0 V800" />
                <path pathLength={1} d="M100 800 V320 a100 100 0 0 1 200 0 V800" opacity={0.6} />
                <line pathLength={1} x1="0" y1="560" x2="400" y2="560" opacity={0.4} />
                <line pathLength={1} x1="0" y1="200" x2="400" y2="200" opacity={0.3} />
                <line pathLength={1} x1="200" y1="0" x2="200" y2="800" opacity={0.25} />
            </svg>

            <div className="relative flex w-full max-w-[420px] flex-col items-center border border-[var(--ed-line)] px-6 py-12 text-center backdrop-blur-[1px]">
                <span className="ed-fade-up text-[11px] font-semibold tracking-[0.25em] text-[var(--ed-gold)]" style={{ '--d': '0.6s' } as Css}>
                    {t('إصدار شتاء 2026')}
                </span>

                {/* letter tiles fall into place */}
                <div className="mt-8 flex gap-2" dir="ltr" aria-label="SUMU">
                    {letters.map((l, i) => (
                        <span
                            key={i}
                            className="ed-tile font-brand grid size-14 place-items-center rounded-md border border-[var(--ed-gold)]/60 bg-[#f3ece1] text-2xl font-semibold text-[var(--ed-ink)] shadow-[0_8px_20px_-8px_rgba(0,0,0,.6)]"
                            style={{ '--i': i, '--r': `${(i % 2 ? 1 : -1) * (10 + i * 4)}deg`, '--rest': `${(i % 2 ? 1 : -1) * 2}deg` } as Css}
                        >
                            {l}
                        </span>
                    ))}
                </div>

                <h1 className="ed-fade-up font-ruqaa text-gold-gradient mt-8 text-[54px] leading-none md:text-[72px]" style={{ '--d': '1.5s' } as Css}>
                    {t('إصدار الأناقة')}
                </h1>
                <p className="ed-fade-up mt-4 max-w-xs text-[15px] leading-relaxed text-white/70" style={{ '--d': '1.8s' } as Css}>
                    {t('رحلة في 6 محطات: من الخيط… لحد ما الخمار يوصل لبابك.')}
                </p>
                <a href="#ch-collection" className="ed-fade-up mt-8 inline-flex items-center gap-2 border-b border-[var(--ed-gold)] pb-1 text-sm font-semibold text-[var(--ed-gold)]" style={{ '--d': '2.1s' } as Css}>
                    {t('ابدئي الرحلة')}
                    <ArrowLeft className="size-4 -rotate-90" />
                </a>
            </div>
        </section>
    );
}

/* ───────────────────────── chapter navigation ───────────────────────── */

function ChapterNav() {
    const { t } = useI18n();
    const [active, setActive] = useState<string | null>(null);
    const bar = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
            { rootMargin: '-45% 0px -50% 0px' },
        );
        CHAPTERS.forEach((c) => {
            const el = document.getElementById(c.id);
            if (el) io.observe(el);
        });
        // hide the nav while the cover is on screen
        const cover = document.getElementById('ch-cover');
        const coverIo = new IntersectionObserver(([e]) => e.isIntersecting && setActive(null), { threshold: 0.4 });
        if (cover) coverIo.observe(cover);
        return () => {
            io.disconnect();
            coverIo.disconnect();
        };
    }, []);

    // keep the active pill centred in the pill bar on phones — scroll the bar only, never the page
    useEffect(() => {
        const el = bar.current?.querySelector<HTMLElement>(`[data-ch="${active}"]`);
        const b = bar.current;
        if (!el || !b) return;
        const target = el.offsetLeft + el.offsetWidth / 2 - b.clientWidth / 2; // LTR coordinates
        const left = document.documentElement.dir === 'rtl' ? target - (b.scrollWidth - b.clientWidth) : target;
        b.scrollTo({ left, behavior: 'smooth' });
    }, [active]);

    const index = CHAPTERS.findIndex((c) => c.id === active);
    const visible = active !== null;

    return (
        <>
            {/* phones / tablets: pills under the header */}
            <nav
                aria-label={t('فصول الإصدار')}
                className={cn(
                    'fixed inset-x-0 top-16 z-30 transition duration-500 lg:hidden',
                    visible ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-3 opacity-0',
                )}
            >
                <div ref={bar} className="ed-scrollbar-none flex gap-2 overflow-x-auto bg-[var(--ed-paper)]/85 px-4 py-2 shadow-[0_8px_20px_-18px_rgba(0,0,0,.6)] backdrop-blur-md">
                    {CHAPTERS.map((c, i) => (
                        <a
                            key={c.id}
                            href={`#${c.id}`}
                            data-ch={c.id}
                            className={cn(
                                'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition',
                                c.id === active ? 'bg-[var(--ed-ink)] text-[#f5efe6]' : 'text-[var(--ed-ink)]/60',
                            )}
                        >
                            <span className="ed-num">{pad(i + 1)}</span>
                            {t(c.label)}
                        </a>
                    ))}
                </div>
            </nav>

            {/* desktop: vertical rail on the start side */}
            <nav
                aria-label={t('فصول الإصدار')}
                className={cn('fixed top-1/2 start-4 z-30 hidden -translate-y-1/2 transition duration-500 lg:block', visible ? 'opacity-100' : 'pointer-events-none opacity-0')}
            >
                <ol className="space-y-3 rounded-2xl bg-[var(--ed-paper)]/80 px-3 py-4 shadow-[0_10px_30px_-20px_rgba(0,0,0,.5)] backdrop-blur-md">
                    {CHAPTERS.map((c, i) => (
                        <li key={c.id}>
                            <a
                                href={`#${c.id}`}
                                title={t(c.label)}
                                className={cn('flex items-center gap-2 text-[12px] font-semibold transition', c.id === active ? 'text-[var(--ed-ink)]' : 'text-[var(--ed-ink)]/40 hover:text-[var(--ed-ink)]/70')}
                            >
                                <span className="ed-num w-5 text-base">{pad(i + 1)}</span>
                                <span className={cn('h-px transition-all', c.id === active ? 'w-5 bg-[var(--ed-camel)]' : 'w-2 bg-current')} />
                                {/* only the current chapter shows its name, so the rail stays narrow */}
                                <span className={cn('overflow-hidden whitespace-nowrap transition-all duration-500', c.id === active ? 'max-w-24 opacity-100' : 'max-w-0 opacity-0')}>{t(c.label)}</span>
                            </a>
                        </li>
                    ))}
                </ol>
                <p className="mt-3 text-center text-[11px] font-semibold text-[var(--ed-ink)]/50">
                    {index + 1} / {CHAPTERS.length}
                </p>
            </nav>
        </>
    );
}

/* ───────────────────────── 1 · collection ───────────────────────── */

function PhotoWord({ word, image }: { word: string; image: string }) {
    const ref = useRef<HTMLDivElement>(null);
    useScrollVar(ref, 'through', 0.5);
    return (
        <div ref={ref} className="overflow-hidden px-4" aria-hidden>
            <div className="ed-photo-word font-display text-center text-[30vw] font-bold md:text-[22vw]" style={{ backgroundImage: `url(${image})` }}>
                {word}
            </div>
        </div>
    );
}

function FeatureProduct({ product, n }: { product: ProductCardData; n: number }) {
    const { t, money } = useI18n();
    const img = useRef<HTMLAnchorElement>(null);
    useReveal(img);
    const flip = n % 2 === 0;
    return (
        <article className="mx-auto grid max-w-5xl items-center gap-8 px-6 md:grid-cols-2 md:gap-14">
            <Link ref={img} href={route('product', product.slug)} className={cn('ed-unveil relative block aspect-[4/5] overflow-hidden bg-[#2a1530]', flip && 'md:order-2')}>
                {product.image && <img src={product.image} alt={product.name} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-[1.2s] hover:scale-105" />}
                <span className="ed-num absolute top-4 start-4 text-4xl text-white/85">{pad(n)}</span>
            </Link>
            <Reveal delay={0.15}>
                <p className="text-[12px] font-semibold tracking-wide text-[var(--ed-gold)]">{product.category}</p>
                <h3 className="font-display mt-2 text-4xl font-semibold text-[#f5efe6]">{product.name}</h3>
                <div className="mt-4 flex items-center gap-4">
                    <span className="text-xl font-semibold text-[var(--ed-gold)]">{money(product.price)}</span>
                    <span className="h-4 w-px bg-white/20" />
                    <span className="text-sm text-white/60">{t(':count لون', { count: product.colors.length })}</span>
                </div>
                <ColorDots colors={product.colors} max={9} className="mt-4 [&_span]:ring-[#1f0d25]" />
                <Link href={route('product', product.slug)} className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-[var(--ed-gold)] px-6 text-sm font-bold text-[var(--ed-ink)] transition active:scale-95">
                    {t('اكتشفي الموديل')} <ArrowLeft className="size-4 ltr:rotate-180" />
                </Link>
            </Reveal>
        </article>
    );
}

function Collection({ products }: { products: ProductCardData[] }) {
    const { t, locale } = useI18n();
    return (
        <section id="ch-collection" className="ed-night scroll-mt-16 pt-24 pb-28">
            <ChapterHead n={1} light kicker={t('المحطة الأولى')} title={t('الكوليكشن')} />
            <div className="mt-6">
                <PhotoWord word={locale === 'en' ? 'KHIMAR' : 'الخمار'} image={media('cat-khimar', 700)} />
            </div>
            <div className="mt-16 space-y-24 md:space-y-32">
                {products.map((p, i) => (
                    <FeatureProduct key={p.id} product={p} n={i + 1} />
                ))}
            </div>
        </section>
    );
}

/* ───────────────────────── 2 · colours (fanned deck) ───────────────────────── */

function ColourDeck({ palette }: { palette: HomeProps['palette'] }) {
    const { t } = useI18n();
    const ref = useRef<HTMLElement>(null);
    useScrollVar(ref, 'pin', 1);
    const cards = palette.slice(0, 9);
    const mid = (cards.length - 1) / 2;

    return (
        <section id="ch-colors" ref={ref} className="ed-paper relative h-[230svh] scroll-mt-16">
            <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-28 pb-10">
                <ChapterHead n={2} kicker={t('المحطة التانية')} title={<>{t('كل لون')} <span className="font-ruqaa text-[var(--ed-camel)]">{t('له حكاية')}</span></>} />
                <div className="relative mx-auto mt-6 w-full max-w-5xl flex-1">
                    {cards.map((c, i) => {
                        const o = i - mid;
                        return (
                            <Link
                                key={c.color}
                                href={route('product', { product: c.product, color: c.variant })}
                                className="absolute top-1/2 left-1/2 w-[38vw] max-w-[210px] origin-bottom overflow-hidden rounded-xl bg-white p-1.5 shadow-[0_20px_40px_-20px_rgba(23,10,27,.55)] transition-shadow hover:shadow-[0_30px_60px_-20px_rgba(23,10,27,.7)]"
                                style={
                                    {
                                        '--o': o,
                                        '--a': Math.abs(o),
                                        zIndex: 20 - Math.abs(Math.round(o)),
                                        transform:
                                            'translate(-50%, -50%) translateX(calc(var(--o) * var(--p) * min(9.5vw, 74px))) translateY(calc(var(--a) * var(--p) * 10px)) rotate(calc(var(--o) * var(--p) * 7deg))',
                                    } as Css
                                }
                            >
                                <img src={c.image} alt={c.color} loading="lazy" decoding="async" className="aspect-[3/4] w-full rounded-lg object-cover" />
                                <span className="flex items-center gap-1.5 px-1 pt-1.5 pb-0.5 text-[12px] font-semibold text-[var(--ed-ink)]">
                                    <span className="size-3 shrink-0 rounded-full ring-1 ring-black/10" style={{ backgroundColor: c.hex ?? '#ccc' }} />
                                    <span className="truncate">{c.color}</span>
                                </span>
                            </Link>
                        );
                    })}
                </div>
                <p className="text-center text-[13px] text-[var(--ed-ink)]/55">{t('مرّري لتحت علشان الألوان تتفرد… واضغطي على اللون اللي يعجبك')}</p>
            </div>
        </section>
    );
}

/* ───────────────────────── 3 · fabric (lens) ───────────────────────── */

function Fabric() {
    const { t } = useI18n();
    const lens = useRef<HTMLDivElement>(null);
    useScrollVar(lens, 'through', 0.5);
    const points = [
        { t: 'كثيفة ومش شفافة', d: 'خيوط متقاربة بتستر من غير ما تتقل.' },
        { t: 'ما بتوبّرش', d: 'شكلها يفضل جديد غسلة ورا غسلة.' },
        { t: 'ألوان ثابتة', d: 'صبغة ثابتة مع الغسيل والشمس.' },
        { t: 'طبقات بتنسدل', d: 'قصّات بطبقات بتتحرك معاكي بنعومة.' },
    ];
    return (
        <section id="ch-fabric" className="relative scroll-mt-16 bg-[var(--ed-paper-2)] py-28">
            <ChapterHead n={3} kicker={t('المحطة التالتة')} title={<><span className="font-ruqaa text-[var(--ed-camel)]">{t('خامة')}</span> {t('تُحَس قبل ما تتشاف')}</>} />
            <div className="mx-auto mt-14 grid max-w-5xl items-center gap-12 px-6 md:grid-cols-2">
                <div ref={lens} className="relative mx-auto aspect-square w-[78vw] max-w-[440px] overflow-hidden rounded-full ring-1 ring-[var(--ed-camel)]/40 ring-offset-8 ring-offset-[var(--ed-paper-2)]">
                    <img
                        src={media('fabric', 1400)}
                        alt={t('خامة شيفون سمو')}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover will-change-transform"
                        style={{ transform: 'scale(calc(1.45 - var(--p, 0.5) * 0.5))' } as Css}
                    />
                    <span className="absolute inset-x-0 bottom-6 text-center text-[11px] font-semibold tracking-[0.3em] text-white/90 mix-blend-difference">{t('تحت العدسة')}</span>
                </div>
                <ol className="space-y-6">
                    {points.map((p, i) => (
                        <Reveal as="li" key={p.t} delay={i * 0.1} className="flex gap-5 border-b border-[var(--ed-camel)]/25 pb-6">
                            <span className="ed-num text-3xl text-[var(--ed-camel)]">{pad(i + 1)}</span>
                            <div>
                                <p className="font-display text-xl font-semibold text-[var(--ed-ink)]">{t(p.t)}</p>
                                <p className="mt-1 text-sm leading-relaxed text-[var(--ed-ink)]/60">{t(p.d)}</p>
                            </div>
                        </Reveal>
                    ))}
                </ol>
            </div>
        </section>
    );
}

/* ───────────────────────── 4 · looks (pinned horizontal track) ───────────────────────── */

function Looks({ products }: { products: ProductCardData[] }) {
    const { t, isRtl } = useI18n();
    const ref = useRef<HTMLElement>(null);
    useScrollVar(ref, 'pin', 0);
    const nameOf = (slug: string) => products.find((p) => p.slug === slug)?.name ?? '';
    return (
        <section id="ch-looks" ref={ref} className="ed-night relative h-[320svh] scroll-mt-16">
            <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-20">
                <ChapterHead n={4} light kicker={t('المحطة الرابعة')} title={t('سُمو في كل مشوار')} />
                <div
                    className="mt-8 flex w-max gap-4 px-6 will-change-transform md:gap-6"
                    style={{ '--dir': isRtl ? 1 : -1, transform: 'translateX(calc(var(--p, 0) * (100% - 100vw) * var(--dir)))' } as Css}
                >
                    {LOOKS.map((l, i) => (
                        <Link key={l.image} href={route('product', { product: l.product, c: l.color })} className="group relative block w-[64vw] max-w-[340px] shrink-0 overflow-hidden rounded-2xl">
                            <img src={media(l.image)} alt={t('إطلالة من سمو')} loading="lazy" decoding="async" className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                            <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-white">
                                <div>
                                    <p className="ed-num text-[var(--ed-gold)]">{pad(i + 1)}</p>
                                    <p className="font-display text-lg font-semibold">{nameOf(l.product)}</p>
                                </div>
                                <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur">{t('شوفي المنتج')}</span>
                            </div>
                        </Link>
                    ))}
                </div>
                <div className="mx-auto mt-8 h-px w-40 overflow-hidden bg-white/15">
                    <div className="h-full bg-[var(--ed-gold)] rtl:origin-right ltr:origin-left" style={{ transform: 'scaleX(var(--p, 0))' } as Css} />
                </div>
            </div>
        </section>
    );
}

/* ───────────────────────── 5 · reviews ───────────────────────── */

function Reviews() {
    const { t } = useI18n();
    const tilt = ['-rotate-3', 'rotate-2', '-rotate-1', 'rotate-3', '-rotate-2', 'rotate-1'];
    return (
        <section id="ch-reviews" className="ed-paper scroll-mt-16 py-28">
            <ChapterHead n={5} kicker={t('المحطة الخامسة')} title={t('من رسايلكم')} />
            <div className="ed-scrollbar-none mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pt-4 pb-10 md:mx-auto md:grid md:max-w-5xl md:grid-cols-3 md:overflow-visible">
                {[1, 2, 3, 4, 5, 6].map((n, i) => (
                    <Reveal key={n} delay={(i % 3) * 0.1} className={cn('w-[68vw] shrink-0 snap-center md:w-auto', tilt[i])}>
                        <img src={`/media/review-${n}-800.webp`} alt={t('رأي عميلة من سمو')} loading="lazy" decoding="async" className="w-full rounded-2xl bg-white p-2 shadow-[0_25px_50px_-25px_rgba(23,10,27,.55)]" />
                    </Reveal>
                ))}
            </div>
        </section>
    );
}

/* ───────────────────────── 6 · order (the end) ───────────────────────── */

function TheEnd() {
    const { t } = useI18n();
    const { store } = usePage<{ store: StoreShared }>().props;
    const steps = [
        { t: 'اختاري الموديل واللون', d: 'وضيفي أكتر من لون في نفس الطلب.' },
        { t: 'اكتبي العنوان', d: 'ومصاريف الشحن بتظهر لك فورًا.' },
        { t: 'نأكد معاكي ونشحن', d: 'ونتابع معاكي على واتساب لحد ما يوصل.' },
    ];
    return (
        <section id="ch-order" className="ed-night relative scroll-mt-16 overflow-hidden py-28">
            <ChapterHead n={6} light kicker={t('المحطة الأخيرة')} title={<span className="font-ruqaa text-gold-gradient text-[56px] md:text-[84px]">{t('دورك تختاري')}</span>} />
            <ol className="mx-auto mt-14 grid max-w-5xl gap-4 px-6 md:grid-cols-3">
                {steps.map((s, i) => (
                    <Reveal as="li" key={s.t} delay={i * 0.12} className="rounded-2xl border border-[var(--ed-line)] p-6">
                        <span className="ed-num text-5xl text-[var(--ed-gold)]">{pad(i + 1)}</span>
                        <p className="font-display mt-4 text-xl font-semibold text-[#f5efe6]">{t(s.t)}</p>
                        <p className="mt-1 text-sm leading-relaxed text-white/60">{t(s.d)}</p>
                    </Reveal>
                ))}
            </ol>
            <Reveal className="mx-auto mt-12 flex max-w-5xl flex-col gap-3 px-6 sm:flex-row" delay={0.2}>
                <a href="#ch-collection" className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--ed-gold)] text-[16px] font-bold text-[var(--ed-ink)] transition active:scale-95">
                    {t('تسوّقي الكوليكشن')} <ArrowLeft className="size-5 ltr:rotate-180" />
                </a>
                {store.whatsapp && (
                    <a href={waLink(store.whatsapp, t('السلام عليكم، عندي استفسار'))} target="_blank" rel="noopener" className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-full border border-white/25 text-[15px] font-semibold text-white transition active:scale-95">
                        <WhatsAppIcon className="size-5" /> {t('اسألينا على واتساب')}
                    </a>
                )}
            </Reveal>
            <p className="mt-8 text-center text-sm text-white/50">{t('الدفع عند الاستلام لكل محافظات مصر')}</p>

            {/* "THE END" tiles, echoing the cover */}
            <div className="mt-16 flex justify-center gap-1.5" dir="ltr" aria-hidden>
                {['T', 'H', 'E', ' ', 'E', 'N', 'D'].map((l, i) =>
                    l === ' ' ? (
                        <span key={i} className="w-3" />
                    ) : (
                        <span key={i} className="font-brand grid size-9 place-items-center rounded border border-[var(--ed-gold)]/50 bg-[#f3ece1] text-sm font-semibold text-[var(--ed-ink)]" style={{ transform: `rotate(${(i % 2 ? 1 : -1) * 3}deg)` }}>
                            {l}
                        </span>
                    ),
                )}
            </div>
        </section>
    );
}

/* ───────────────────────── page ───────────────────────── */

export default function EditionHome({ products, palette }: HomeProps) {
    return (
        <StoreLayout overlayHeader>
            <Head title="" />
            <div id="ch-cover">
                <Cover />
            </div>
            <ChapterNav />
            <Collection products={products} />
            {palette.length > 0 && <ColourDeck palette={palette} />}
            <Fabric />
            <Looks products={products} />
            <Reviews />
            <TheEnd />
        </StoreLayout>
    );
}
