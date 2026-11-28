import { Lightbox, type LightboxImage } from '@/components/store/lightbox';
import { ColorDots } from '@/components/store/product-card';
import { REVIEW_NUMBERS, ReviewShot } from '@/components/store/review-shot';
import { WhatsAppIcon } from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { waLink } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { ProductCardData, StoreShared } from '@/types/store';
import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Expand } from 'lucide-react';
import { type ReactNode, useRef, useState } from 'react';
import { useScrollVar } from '../edition/use-scroll-var';
import { type HomeProps, LOOKS, media } from '../types';
import { ArchDoor, ArchLine, ATELIER, Benefit, type Css, Khatam, large, pad, Photo, Reveal, StationHead, stationId, useStory } from './story';

/* ───────── layout shared by all six chapters ───────── */

function Station({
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
function DoorPhoto({ children }: { children: ReactNode }) {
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

/* ───────── 1 · the thread ───────── */

export function Thread() {
    const { t } = useI18n();
    return (
        <Station
            n={1}
            door={
                <ArchDoor label={t('الخيط')}>
                    <DoorPhoto>
                        <Photo src={ATELIER.thread} alt={t('بكر خيوط')} />
                    </DoorPhoto>
                </ArchDoor>
            }
            head={
                <StationHead
                    n={1}
                    kicker={t('كل حكاية بتبدأ بخيط')}
                    title={
                        <>
                            {t('خيط')} <span className="font-ruqaa text-[var(--at-camel)]">{t('مختار بعناية')}</span>
                        </>
                    }
                />
            }
            benefit={
                <Benefit
                    headline={t('ما بتوبّرش')}
                    text="شكلها يفضل جديد غسلة ورا غسلة."
                    photo={ATELIER.rolls}
                    photoAlt={t('توبات قماش')}
                    gallery={pics([ATELIER.rolls, t('توبات قماش')], [ATELIER.thread, t('بكر خيوط')])}
                    next={next(1)}
                />
            }
        />
    );
}

/* ───────── 2 · the weave ───────── */

export function Weave() {
    const { t } = useI18n();
    const dense = media('studio-navy', 700);
    return (
        <Station
            n={2}
            tone="linen"
            door={
                <ArchDoor label={t('النسيج')}>
                    <DoorPhoto>
                        <Photo src={ATELIER.loom} alt={t('نول نسيج')} />
                    </DoorPhoto>
                </ArchDoor>
            }
            head={
                <StationHead
                    n={2}
                    kicker={t('الخيوط بتتشد جنب بعض')}
                    title={
                        <>
                            {t('نسيج')} <span className="font-ruqaa text-[var(--at-camel)]">{t('بيستر')}</span>
                        </>
                    }
                />
            }
            benefit={
                <Benefit
                    headline={t('كثيفة ومش شفافة')}
                    text="خيوط متقاربة بتستر من غير ما تتقل."
                    photo={dense}
                    photoAlt={t('خامة سمو الكثيفة')}
                    gallery={pics([dense, t('خامة سمو الكثيفة')], [ATELIER.loom, t('نول نسيج')])}
                    next={next(2)}
                />
            }
        />
    );
}

/* ───────── 3 · the colour (the door shows the dye cards, then the colour you choose) ───────── */

function DyeDoor({ palette }: { palette: HomeProps['palette'] }) {
    const { t } = useI18n();
    const { dye } = useStory();
    const sel = dye ? palette.find((p) => p.color === dye.name) : undefined;
    return (
        <DoorPhoto>
            {sel ? <Photo key={sel.image} src={sel.image} alt={sel.color} /> : <Photo src={ATELIER.dye} alt={t('كروت خيوط مصبوغة')} />}
            {sel && (
                <span className="font-ruqaa absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent pt-16 pb-6 text-center text-2xl text-white">
                    {sel.color}
                </span>
            )}
        </DoorPhoto>
    );
}

function DyePots({ palette }: { palette: HomeProps['palette'] }) {
    const { t } = useI18n();
    const { dye, setDye } = useStory();
    const [open, setOpen] = useState<number | null>(null);
    const current = Math.max(
        0,
        palette.findIndex((p) => p.color === dye?.name),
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
                        {t('اختاري لونك')}{' '}
                        <span className="font-ruqaa text-[var(--at-camel)]">{t(':count لون', { count: palette.length })}</span>
                    </p>
                    <p className="mt-2 text-sm text-[var(--at-ink)]/60">{t('كل لون هنا موجود فعلًا… اضغطي وشوفيه على الخمار.')}</p>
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
                            <span className="text-[12px] font-semibold text-[var(--at-camel-d)]">{t('اضغطي للتكبير')}</span>
                        </span>
                    </button>
                </div>
            </Reveal>
            <Lightbox images={viewer} index={open} onClose={() => setOpen(null)} />
        </>
    );
}

export function Colour({ palette }: { palette: HomeProps['palette'] }) {
    const { t } = useI18n();
    const fast = media('look-4', 700);
    return (
        <Station
            n={3}
            door={
                <ArchDoor label={t('اللون')}>
                    <DyeDoor palette={palette} />
                </ArchDoor>
            }
            head={
                <StationHead
                    n={3}
                    kicker={t('الصبغة اللي بتعيش')}
                    title={
                        <>
                            {t('لون')} <span className="font-ruqaa text-[var(--at-camel)]">{t('ما بيبهتش')}</span>
                        </>
                    }
                />
            }
            benefit={
                <Benefit
                    headline={t('ألوان ثابتة')}
                    text="صبغة ثابتة مع الغسيل والشمس."
                    photo={fast}
                    photoAlt={t('إطلالة من سمو')}
                    gallery={pics([fast, t('إطلالة من سمو')], [ATELIER.dye, t('كروت خيوط مصبوغة')])}
                    next={next(3)}
                />
            }
        >
            {palette.length > 0 && <DyePots palette={palette} />}
        </Station>
    );
}

/* ───────── 4 · the cut (three looks fan open like layers as you scroll) ───────── */

const LAYER_LOOKS = ['look-5', 'look-1', 'look-3'];

function Layers() {
    const ref = useRef<HTMLDivElement>(null);
    useScrollVar(ref, 'through', 0.6);
    const { t } = useI18n();
    const [open, setOpen] = useState<number | null>(null);
    return (
        <>
            <div ref={ref} className="relative mx-auto mt-24 h-[min(110vw,460px)] w-full max-w-[560px]">
                {LAYER_LOOKS.map((img, i) => (
                    <button
                        key={img}
                        type="button"
                        onClick={() => setOpen(i)}
                        aria-label={t('تكبير الصورة')}
                        className="at-layer absolute top-0 left-1/2 aspect-[3/4] w-[min(60vw,280px)] cursor-zoom-in"
                        style={{ '--i': i - 1, zIndex: i === 1 ? 3 : i } as Css}
                    >
                        <span className="at-arch absolute inset-0 overflow-hidden bg-[var(--at-paper-2)]">
                            <Photo src={media(img, 700)} alt={t('إطلالة من سمو')} />
                        </span>
                        <ArchLine className="text-[var(--at-gold)]/70" />
                    </button>
                ))}
                <p className="absolute inset-x-0 bottom-0 text-center text-[13px] text-[var(--at-ink)]/55">{t('مرّري… والطبقات تتفرد')}</p>
            </div>
            <Lightbox
                images={LAYER_LOOKS.map((img) => ({ url: media(img, 1400), alt: t('إطلالة من سمو') }))}
                index={open}
                onClose={() => setOpen(null)}
            />
        </>
    );
}

export function Cut() {
    const { t } = useI18n();
    return (
        <Station
            n={4}
            tone="linen"
            door={
                <ArchDoor label={t('القصّة')}>
                    <DoorPhoto>
                        <Photo src={ATELIER.cutting} alt={t('ماكينة الخياطة')} />
                    </DoorPhoto>
                </ArchDoor>
            }
            head={
                <StationHead
                    n={4}
                    kicker={t('المقص والإبرة')}
                    title={
                        <>
                            {t('طبقات')} <span className="font-ruqaa text-[var(--at-camel)]">{t('بتنسدل')}</span>
                        </>
                    }
                />
            }
            benefit={
                <Benefit
                    headline={t('قصّات بطبقات')}
                    text="بتتحرك معاكي بنعومة، وبتشطيب متقن."
                    photo={ATELIER.sewing}
                    photoAlt={t('إبرة وخيط')}
                    gallery={pics([ATELIER.sewing, t('إبرة وخيط')], [ATELIER.cutting, t('ماكينة الخياطة')])}
                    next={next(4)}
                />
            }
        >
            <Layers />
        </Station>
    );
}

/* ───────── 5 · the khimar (the collection, looks, categories) ───────── */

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

function Collection({ products }: { products: ProductCardData[] }) {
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
                    <Khatam className="size-3.5 text-[var(--at-gold)]" /> {t('القطع اللي خرجت من الأتيليه')}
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

function Looks({ products }: { products: ProductCardData[] }) {
    const { t } = useI18n();
    const [open, setOpen] = useState<number | null>(null);
    const nameOf = (slug: string) => products.find((p) => p.slug === slug)?.name ?? '';
    const viewer: LightboxImage[] = LOOKS.map((l) => ({
        url: media(l.image, 1400),
        alt: t('إطلالة من سمو'),
        caption: `${nameOf(l.product)} · ${l.color}`,
        href: route('product', { product: l.product, c: l.color }),
        cta: t('شوفي المنتج'),
    }));
    return (
        <div className="mt-24">
            <Reveal>
                <p className="font-display text-3xl font-semibold text-[#f6eee2] md:text-4xl">
                    {t('اتلبس')} <span className="font-ruqaa text-gold-gradient">{t('في كل مشوار')}</span>
                </p>
                <p className="mt-2 text-sm text-white/55">{t('اسحبي… واضغطي على أي صورة تشوفيها كاملة')}</p>
            </Reveal>
            <ul className="no-scrollbar -mx-6 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pt-3 pb-6 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-6">
                {LOOKS.map((l, i) => (
                    <li
                        key={l.image}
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
                                    src={media(l.image)}
                                    alt={t('إطلالة من سمو')}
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

function Categories({ categories }: { categories: HomeProps['categories'] }) {
    const { t } = useI18n();
    return (
        <div className="mt-20">
            <Reveal>
                <p className="flex items-center gap-3 text-[13px] font-semibold text-[var(--at-gold-l)]">
                    <Khatam className="size-3.5 text-[var(--at-gold)]" /> {t('أقسام الأتيليه')}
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

export function Khimar({ products, categories }: Pick<HomeProps, 'products' | 'categories'>) {
    const { t } = useI18n();
    const niqab = media('cat-niqab', 700);
    const look = media('look-3', 700);
    return (
        <Station
            n={5}
            tone="night"
            door={
                <ArchDoor label={t('الخمار')}>
                    <DoorPhoto>
                        <Photo src={look} alt={t('خمار من سمو')} />
                    </DoorPhoto>
                </ArchDoor>
            }
            head={
                <StationHead
                    n={5}
                    light
                    kicker={t('القطعة خرجت من الأتيليه')}
                    title={
                        <>
                            {t('القطعة')} <span className="font-ruqaa text-gold-gradient">{t('جاهزة')}</span>
                        </>
                    }
                />
            }
            benefit={
                <Benefit
                    light
                    headline={t('خمارات ونقابات')}
                    text="وكل ما يخص الزي الشرعي، بخامات مريحة وتصميمات راقية."
                    photo={niqab}
                    photoAlt={t('نقاب')}
                    gallery={pics([niqab, t('نقاب')], [look, t('خمار من سمو')])}
                    next={next(5)}
                />
            }
        >
            <Collection products={products} />
            <Looks products={products} />
            <Categories categories={categories} />
        </Station>
    );
}

/* ───────── 6 · to your door (cash on delivery, WhatsApp, reviews) ───────── */

export function YourDoor() {
    const { t } = useI18n();
    const steps = [
        { t: 'اختاري الموديل واللون', d: 'وضيفي أكتر من لون في نفس الطلب.' },
        { t: 'نأكد معاكي على واتساب', d: 'رسالة تأكيد قبل الشحن.' },
        { t: 'ادفعي لما يوصلك', d: 'الدفع عند الاستلام لكل محافظات مصر.' },
    ];
    const tilt = ['at-tilt-a', 'at-tilt-b'];
    const door = media('look-6', 700);
    const detail = media('hero-alt', 700);
    return (
        <Station
            n={6}
            door={
                <ArchDoor label={t('لحد بابك')}>
                    <DoorPhoto>
                        <Photo src={door} alt={t('إطلالة من سمو')} />
                    </DoorPhoto>
                </ArchDoor>
            }
            head={
                <StationHead
                    n={6}
                    kicker={t('من الأتيليه لإيدك')}
                    title={
                        <>
                            {t('لحد')} <span className="font-ruqaa text-[var(--at-camel)]">{t('بابك')}</span>
                        </>
                    }
                />
            }
            benefit={
                <Benefit
                    headline={t('الدفع عند الاستلام')}
                    text="لكل محافظات مصر، وبنأكد طلبك معاكي على واتساب قبل الشحن."
                    photo={detail}
                    photoAlt={t('إطلالة من سمو')}
                    gallery={pics([detail, t('إطلالة من سمو')], [door, t('إطلالة من سمو')])}
                    next={next(6)}
                />
            }
        >
            <ol className="mt-24 grid gap-4 md:grid-cols-3">
                {steps.map((s, i) => (
                    <Reveal as="li" key={s.t} delay={i * 0.1} className="at-step relative rounded-xl p-6">
                        <span className="at-num text-5xl text-[var(--at-camel)]">{pad(i + 1)}</span>
                        <p className="font-display mt-3 text-xl font-semibold text-[var(--at-ink)]">{t(s.t)}</p>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--at-ink)]/60">{t(s.d)}</p>
                    </Reveal>
                ))}
            </ol>

            <div className="mt-24">
                <Reveal>
                    <p className="font-display text-3xl font-semibold text-[var(--at-ink)] md:text-4xl">
                        {t('من')} <span className="font-ruqaa text-[var(--at-camel)]">{t('رسايلكم')}</span>
                    </p>
                    <p className="mt-2 text-sm text-[var(--at-ink)]/55">{t('اضغطي على أي رسالة تقريها كاملة')}</p>
                </Reveal>
                <div className="no-scrollbar -mx-6 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pt-3 pb-8 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
                    {REVIEW_NUMBERS.map((n, i) => (
                        <div key={n} className="w-[66vw] max-w-[280px] shrink-0 snap-center md:w-auto md:max-w-none">
                            {/* tilt lives on the button itself: a transformed ancestor would trap the full-screen viewer */}
                            <ReviewShot n={n} className={cn('at-polaroid w-full', tilt[i % 2])} imgClassName="rounded-[4px]" />
                        </div>
                    ))}
                </div>
            </div>
        </Station>
    );
}

/* ───────── THE END: an invitation to shop ───────── */

export function TheEnd() {
    const { t } = useI18n();
    const { store } = usePage<{ store: StoreShared }>().props;
    return (
        <section id="at-end" data-station={7} className="at-tone-night at-end relative scroll-mt-16 overflow-hidden">
            <div className="mx-auto flex max-w-3xl flex-col items-center px-6 pt-24 pb-24 text-center md:pt-32">
                <Reveal className="flex flex-col items-center">
                    <span className="at-space at-space-night font-ruqaa inline-grid h-12 place-items-center rounded-md px-5 text-2xl">
                        {t('النهاية')}
                    </span>
                    <h2 className="font-ruqaa text-gold-gradient mt-6 text-[52px] leading-tight md:text-[76px]">{t('دورك تختاري')}</h2>
                    <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-white/70">
                        {t('من الخيط لحد بابك… اختاري لونك وموديلك، والباقي علينا.')}
                    </p>
                </Reveal>
                <Reveal delay={0.15} className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
                    <Link href={route('category', 'khimar')} className="at-btn at-btn-gold">
                        {t('اكتشفي الكوليكشن')} <ArrowLeft className="size-4 ltr:rotate-180" />
                    </Link>
                    {store.whatsapp && (
                        <a
                            href={waLink(store.whatsapp, t('السلام عليكم، عندي استفسار'))}
                            target="_blank"
                            rel="noopener"
                            className="at-btn at-btn-ghost"
                        >
                            <WhatsAppIcon className="size-5" /> {t('اسألينا على واتساب')}
                        </a>
                    )}
                </Reveal>
                <p className="mt-8 text-sm text-white/50">{t('الدفع عند الاستلام لكل محافظات مصر')}</p>
                <div className="mt-16 flex flex-col items-center gap-4" aria-hidden>
                    <span className="h-12 w-px bg-gradient-to-b from-transparent to-[var(--at-gold)]/70" />
                    <Khatam className="size-6 text-[var(--at-gold)]" />
                </div>
            </div>
        </section>
    );
}
