import { useTr } from '@/content/helpers';
import type { Bi } from '@/content/types';
import { Lightbox, type LightboxImage } from '@/components/store/lightbox';
import { ColorDots } from '@/components/store/product-card';
import { ReviewShot } from '@/components/store/review-shot';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ProductCardData } from '@/types/store';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Expand } from 'lucide-react';
import { type ReactNode, useRef, useState } from 'react';
import { useScrollVar } from '../edition/use-scroll-var';
import { type HomeProps, media } from '../types';
import { ArchDoor, ArchLine, Benefit, type Css, Khatam, large, pad, Photo, Reveal, StationHead, stationId, useStory } from './story';

/* ───────── layout shared by all six chapters ───────── */

export function Station({
    n,
    tone = 'paper',
    door,
    head,
    benefit,
    children,
}: {
    n: number;
    tone?: 'paper' | 'linen' | 'night';
    door: ReactNode;
    head: ReactNode;
    benefit: ReactNode;
    children?: ReactNode;
}) {
    return (
        <section id={stationId(n)} data-station={n} className={cn('at-station relative scroll-mt-16', `at-tone-${tone}`)}>
            <div className="mx-auto max-w-6xl px-6 pt-20 pb-24 md:pt-28 md:pb-32">
                <div className="grid items-center gap-16 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-20">
                    <div className="mx-auto w-[min(70vw,300px)] md:w-full md:max-w-[360px]">{door}</div>
                    <div>
                        {head}
                        {benefit}
                    </div>
                </div>
                {children}
            </div>
            {/* a stitched thread runs on to the next chapter */}
            <span className="at-stitch" aria-hidden />
        </section>
    );
}

/** The chapter photo inside the arch door; it settles (zooms out) slowly as you scroll. */
export function DoorPhoto({ children }: { children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    useScrollVar(ref, 'through', 0.6);
    return (
        <div ref={ref} className="at-door-photo absolute inset-0">
            {children}
        </div>
    );
}

const big = (src: string) => src.replace(/-700\.webp$/, '-1400.webp');
const pics = (...items: [string, string][]): LightboxImage[] => items.map(([url, alt]) => ({ url: big(url), alt }));
const next = (n: number) => (n < 6 ? `#${stationId(n + 1)}` : '#at-end');

/* ───────── the common chapter: arch door + heading + benefit block ───────── */

/** What every chapter lets the owner edit (the six station sections share these). */
export interface ChapterProps {
    doorImage: string;
    doorAlt: Bi;
    doorLabel: Bi;
    kicker: Bi;
    titleStart: Bi;
    titleEm: Bi;
    headline: Bi;
    text: Bi;
    detailImage: string;
    detailAlt: Bi;
}

export function Chapter({
    n,
    p,
    tone,
    light,
    door,
    children,
}: {
    n: number;
    p: ChapterProps;
    tone?: 'paper' | 'linen' | 'night';
    light?: boolean;
    /** replaces the plain door photo (the colour chapter swaps it for the chosen colour) */
    door?: ReactNode;
    children?: ReactNode;
}) {
    const tr = useTr();
    return (
        <Station
            n={n}
            tone={tone}
            door={
                <ArchDoor label={tr(p.doorLabel)}>
                    {door ?? (
                        <DoorPhoto>
                            <Photo src={p.doorImage} alt={tr(p.doorAlt)} />
                        </DoorPhoto>
                    )}
                </ArchDoor>
            }
            head={
                <StationHead
                    n={n}
                    light={light}
                    kicker={tr(p.kicker)}
                    title={
                        <>
                            {tr(p.titleStart)}{' '}
                            <span className={cn('font-ruqaa', light ? 'text-gold-gradient' : 'text-[var(--at-camel)]')}>{tr(p.titleEm)}</span>
                        </>
                    }
                />
            }
            benefit={
                <Benefit
                    light={light}
                    headline={tr(p.headline)}
                    text={tr(p.text)}
                    photo={p.detailImage}
                    photoAlt={tr(p.detailAlt)}
                    gallery={pics([p.detailImage, tr(p.detailAlt)], [p.doorImage, tr(p.doorAlt)])}
                    next={next(n)}
                />
            }
        >
            {children}
        </Station>
    );
}

/* ───────── 3 · the colour (the door shows the dye cards, then the colour you choose) ───────── */

export interface ColourExtra {
    showPots: boolean;
    potsTitle: Bi;
    potsCount: Bi;
    potsHint: Bi;
    zoomHint: Bi;
}

export function DyeDoor({ palette, image, alt }: { palette: HomeProps['palette']; image: string; alt: string }) {
    const { dye } = useStory();
    const sel = dye ? palette.find((p) => p.color === dye.name) : undefined;
    return (
        <DoorPhoto>
            {sel ? <Photo key={sel.image} src={sel.image} alt={sel.color} /> : <Photo src={image} alt={alt} />}
            {sel && (
                <span className="font-ruqaa absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent pt-16 pb-6 text-center text-2xl text-white">
                    {sel.color}
                </span>
            )}
        </DoorPhoto>
    );
}

export function DyePots({ palette, p }: { palette: HomeProps['palette']; p: ColourExtra }) {
    const { t } = useI18n();
    const tr = useTr();
    const { dye, setDye } = useStory();
    const [open, setOpen] = useState<number | null>(null);
    const current = Math.max(
        0,
        palette.findIndex((c) => c.color === dye?.name),
    );
    const sel = palette[current];
    const viewer: LightboxImage[] = palette.map((c) => ({
        url: large(c.image),
        alt: c.color,
        caption: c.color,
        href: route('product', { product: c.product, color: c.variant }),
        cta: t('شوفي المنتج باللون ده'),
    }));
    if (!sel) return null;

    return (
        <>
            <Reveal className="mt-20 grid items-center gap-10 md:mt-24 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-16">
                <div>
                    <p className="font-display text-2xl font-semibold text-[var(--at-ink)]">
                        {tr(p.potsTitle)}{' '}
                        <span className="font-ruqaa text-[var(--at-camel)]">{tr(p.potsCount).replace(':count', String(palette.length))}</span>
                    </p>
                    <p className="mt-2 text-sm text-[var(--at-ink)]/60">{tr(p.potsHint)}</p>
                    <div className="mt-6 flex flex-wrap gap-2.5" role="radiogroup" aria-label={t('الألوان')}>
                        {palette.map((c, i) => (
                            <button
                                key={c.color}
                                type="button"
                                role="radio"
                                aria-checked={i === current && !!dye}
                                onClick={() => setDye({ name: c.color, hex: c.hex ?? '#888' })}
                                className={cn(
                                    'at-pot group flex h-11 items-center gap-2 rounded-full border ps-1.5 pe-3.5 text-[13px] font-semibold transition',
                                    i === current && dye
                                        ? 'border-[var(--at-plum-2)] bg-[var(--at-card)] text-[var(--at-plum-2)]'
                                        : 'border-[var(--at-camel)]/30 text-[var(--at-ink)]/75',
                                )}
                            >
                                <span
                                    className="size-8 rounded-full shadow-[inset_0_-6px_10px_rgba(0,0,0,.18)] ring-1 ring-black/10 transition group-hover:scale-110"
                                    style={{ backgroundColor: c.hex ?? '#ccc' }}
                                />
                                {c.color}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mx-auto w-[min(72vw,300px)]">
                    <button
                        type="button"
                        onClick={() => setOpen(current)}
                        className="at-polaroid group block w-full cursor-zoom-in text-start"
                        aria-label={t('افتحي لون :color', { color: sel.color })}
                    >
                        <span className="relative block overflow-hidden rounded-[4px] bg-[var(--at-paper-2)]">
                            <img
                                key={sel.image}
                                src={sel.image}
                                alt={sel.color}
                                loading="lazy"
                                decoding="async"
                                className="at-fade-in aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-105"
                            />
                            <Expand className="absolute end-3 top-3 size-8 rounded-full bg-black/35 p-2 text-white" />
                        </span>
                        <span className="flex items-center justify-between gap-2 px-1 pt-3">
                            <span className="flex items-center gap-2 font-semibold text-[var(--at-ink)]">
                                <span className="size-3.5 rounded-full ring-1 ring-black/10" style={{ backgroundColor: sel.hex ?? '#ccc' }} />
                                {sel.color}
                            </span>
                            <span className="text-[12px] font-semibold text-[var(--at-camel-d)]">{tr(p.zoomHint)}</span>
                        </span>
                    </button>
                </div>
            </Reveal>
            <Lightbox images={viewer} index={open} onClose={() => setOpen(null)} />
        </>
    );
}

/* ───────── 4 · the cut (three looks fan open like layers as you scroll) ───────── */

export interface CutExtra {
    layers: { image: string }[];
    layersAlt: Bi;
    layersHint: Bi;
}

export function Layers({ p }: { p: CutExtra }) {
    const ref = useRef<HTMLDivElement>(null);
    useScrollVar(ref, 'through', 0.6);
    const { t } = useI18n();
    const tr = useTr();
    const [open, setOpen] = useState<number | null>(null);
    const alt = tr(p.layersAlt);
    return (
        <>
            <div ref={ref} className="relative mx-auto mt-24 h-[min(110vw,460px)] w-full max-w-[560px]">
                {p.layers.map((l, i) => (
                    <button
                        key={i}
                        type="button"
                        onClick={() => setOpen(i)}
                        aria-label={t('تكبير الصورة')}
                        className="at-layer absolute top-0 left-1/2 aspect-[3/4] w-[min(60vw,280px)] cursor-zoom-in"
                        style={{ '--i': i - 1, zIndex: i === 1 ? 3 : i } as Css}
                    >
                        <span className="at-arch absolute inset-0 overflow-hidden bg-[var(--at-paper-2)]">
                            <Photo src={l.image} alt={alt} />
                        </span>
                        <ArchLine className="text-[var(--at-gold)]/70" />
                    </button>
                ))}
                <p className="absolute inset-x-0 bottom-0 text-center text-[13px] text-[var(--at-ink)]/55">{tr(p.layersHint)}</p>
            </div>
            <Lightbox images={p.layers.map((l) => ({ url: big(l.image), alt }))} index={open} onClose={() => setOpen(null)} />
        </>
    );
}

/* ───────── 5 · the khimar (the collection, looks, categories) ───────── */

export interface KhimarExtra {
    showCollection: boolean;
    collectionTitle: Bi;
    /** 0 = all products */
    limit: number;
    showLooks: boolean;
    looksTitleStart: Bi;
    looksTitleEm: Bi;
    looksHint: Bi;
    looksAlt: Bi;
    looks: { image: string; product: string; color: string }[];
    showCategories: boolean;
    categoriesTitle: Bi;
}

function PieceCard({ product, n, onZoom }: { product: ProductCardData; n: number; onZoom: () => void }) {
    const { t, money } = useI18n();
    return (
        <Reveal as="li" delay={(n % 3) * 0.1} className="at-card-wrap">
            <article className="at-gamecard group relative flex h-full flex-col p-3">
                <span className="at-gamecard-frame pointer-events-none absolute inset-1.5 rounded-[6px]" aria-hidden />
                <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-[var(--at-plum)]">
                    {product.image ? (
                        <button type="button" onClick={onZoom} className="block h-full w-full cursor-zoom-in" aria-label={t('تكبير الصورة')}>
                            <img
                                src={product.image}
                                alt={product.name}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                            />
                        </button>
                    ) : (
                        <Link href={route('product', product.slug)} className="block h-full w-full" aria-label={product.name}>
                            <Photo
                                src={media(`cat-${product.category_slug ?? 'khimar'}`, 700)}
                                alt={product.name}
                                className="transition duration-700 group-hover:scale-105"
                            />
                        </Link>
                    )}
                    <span className="at-num pointer-events-none absolute start-3 top-2 text-3xl text-white/90 drop-shadow">{pad(n)}</span>
                </div>
                <div className="flex flex-1 flex-col px-1.5 pt-4 pb-1">
                    <p className="text-[12px] font-semibold text-[var(--at-camel-d)]">{product.category}</p>
                    <h3 className="font-display mt-1 text-2xl font-semibold text-[var(--at-ink)]">{product.name}</h3>
                    <div className="mt-2 flex items-center justify-between gap-3">
                        <span className="text-lg font-bold text-[var(--at-plum-2)]">{money(product.price)}</span>
                        <ColorDots colors={product.colors} max={6} />
                    </div>
                    <Link href={route('product', product.slug)} className="at-btn at-btn-outline mt-5 self-start">
                        {t('اكتشفي الموديل')} <ArrowLeft className="size-4 ltr:rotate-180" />
                    </Link>
                </div>
            </article>
        </Reveal>
    );
}

export function Collection({ products, title }: { products: ProductCardData[]; title: string }) {
    const { t } = useI18n();
    const [open, setOpen] = useState<number | null>(null);
    const withImg = products.filter((p) => p.image);
    const viewer: LightboxImage[] = withImg.map((p) => ({
        url: large(p.image!),
        alt: p.name,
        caption: p.name,
        href: route('product', p.slug),
        cta: t('شوفي المنتج'),
    }));
    return (
        <div className="mt-24">
            <Reveal>
                <p className="flex items-center gap-3 text-[13px] font-semibold text-[var(--at-gold-l)]">
                    <Khatam className="size-3.5 text-[var(--at-gold)]" /> {title}
                </p>
            </Reveal>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((p, i) => (
                    <PieceCard key={p.id} product={p} n={i + 1} onZoom={() => setOpen(withImg.indexOf(p))} />
                ))}
            </ul>
            <Lightbox images={viewer} index={open} onClose={() => setOpen(null)} />
        </div>
    );
}

export function Looks({ products, p }: { products: ProductCardData[]; p: KhimarExtra }) {
    const { t } = useI18n();
    const tr = useTr();
    const [open, setOpen] = useState<number | null>(null);
    const nameOf = (slug: string) => products.find((x) => x.slug === slug)?.name ?? '';
    const alt = tr(p.looksAlt);
    const viewer: LightboxImage[] = p.looks.map((l) => ({
        url: big(l.image),
        alt,
        caption: `${nameOf(l.product)} · ${l.color}`,
        href: route('product', { product: l.product, c: l.color }),
        cta: t('شوفي المنتج'),
    }));
    return (
        <div className="mt-24">
            <Reveal>
                <p className="font-display text-3xl font-semibold text-[#f6eee2] md:text-4xl">
                    {tr(p.looksTitleStart)} <span className="font-ruqaa text-gold-gradient">{tr(p.looksTitleEm)}</span>
                </p>
                <p className="mt-2 text-sm text-white/55">{tr(p.looksHint)}</p>
            </Reveal>
            <ul className="no-scrollbar -mx-6 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pt-3 pb-6 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-6">
                {p.looks.map((l, i) => (
                    <li
                        key={i}
                        className={cn('w-[58vw] max-w-[260px] shrink-0 snap-center md:w-auto md:max-w-none', i % 2 ? 'at-tilt-b' : 'at-tilt-a')}
                    >
                        <button
                            type="button"
                            onClick={() => setOpen(i)}
                            className="at-polaroid at-polaroid-night group block w-full cursor-zoom-in text-start"
                            aria-label={t('تكبير الصورة')}
                        >
                            <span className="block overflow-hidden rounded-[4px]">
                                <img
                                    src={l.image}
                                    alt={alt}
                                    loading="lazy"
                                    decoding="async"
                                    className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105"
                                />
                            </span>
                            <span className="flex items-center justify-between gap-2 px-1 pt-2.5 text-[12.5px] font-semibold text-[var(--at-ink)]">
                                <span className="truncate">{nameOf(l.product)}</span>
                                <span className="at-num text-base text-[var(--at-camel-d)]">{pad(i + 1)}</span>
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
            <Lightbox images={viewer} index={open} onClose={() => setOpen(null)} />
        </div>
    );
}

export function Categories({ categories, title }: { categories: HomeProps['categories']; title: string }) {
    return (
        <div className="mt-20">
            <Reveal>
                <p className="flex items-center gap-3 text-[13px] font-semibold text-[var(--at-gold-l)]">
                    <Khatam className="size-3.5 text-[var(--at-gold)]" /> {title}
                </p>
            </Reveal>
            <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
                {categories.map((c, i) => (
                    <Reveal as="li" key={c.slug} delay={i * 0.08}>
                        <Link href={route('category', c.slug)} className="at-cat group relative block aspect-[3/4] overflow-hidden">
                            <span className="at-arch absolute inset-0 overflow-hidden bg-[var(--at-plum-2)]">
                                <img
                                    src={c.image ?? media(`cat-${c.slug}`)}
                                    alt={c.name}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover opacity-85 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                                />
                                <span className="absolute inset-0 bg-gradient-to-t from-[#1a0820]/85 via-transparent to-transparent" />
                            </span>
                            <ArchLine className="text-[var(--at-gold)]/60" />
                            <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 text-white">
                                <span className="font-display text-lg font-semibold">{c.name}</span>
                                <ArrowLeft className="size-4 text-[var(--at-gold-l)] transition group-hover:-translate-x-1 ltr:rotate-180 ltr:group-hover:translate-x-1" />
                            </span>
                        </Link>
                    </Reveal>
                ))}
            </ul>
        </div>
    );
}

/* ───────── 6 · to your door (cash on delivery, WhatsApp, reviews) ───────── */

export interface DoorExtra {
    steps: { title: Bi; text: Bi }[];
    showReviews: boolean;
    reviewsTitleStart: Bi;
    reviewsTitleEm: Bi;
    reviewsHint: Bi;
}

export function DoorSteps({ p, reviewNumbers }: { p: DoorExtra; reviewNumbers: number[] }) {
    const tr = useTr();
    const tilt = ['at-tilt-a', 'at-tilt-b'];
    return (
        <>
            <ol className="mt-24 grid gap-4 md:grid-cols-3">
                {p.steps.map((s, i) => (
                    <Reveal as="li" key={i} delay={i * 0.1} className="at-step relative rounded-xl p-6">
                        <span className="at-num text-5xl text-[var(--at-camel)]">{pad(i + 1)}</span>
                        <p className="font-display mt-3 text-xl font-semibold text-[var(--at-ink)]">{tr(s.title)}</p>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--at-ink)]/60">{tr(s.text)}</p>
                    </Reveal>
                ))}
            </ol>

            {p.showReviews && (
                <div className="mt-24">
                    <Reveal>
                        <p className="font-display text-3xl font-semibold text-[var(--at-ink)] md:text-4xl">
                            {tr(p.reviewsTitleStart)} <span className="font-ruqaa text-[var(--at-camel)]">{tr(p.reviewsTitleEm)}</span>
                        </p>
                        <p className="mt-2 text-sm text-[var(--at-ink)]/55">{tr(p.reviewsHint)}</p>
                    </Reveal>
                    <div className="no-scrollbar -mx-6 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pt-3 pb-8 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
                        {reviewNumbers.map((n, i) => (
                            <div key={n} className="w-[66vw] max-w-[280px] shrink-0 snap-center md:w-auto md:max-w-none">
                                {/* tilt lives on the button itself: a transformed ancestor would trap the full-screen viewer */}
                                <ReviewShot n={n} className={cn('at-polaroid w-full', tilt[i % 2])} imgClassName="rounded-[4px]" />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
}
