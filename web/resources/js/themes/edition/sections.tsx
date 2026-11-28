import { Lightbox, type LightboxImage } from '@/components/store/lightbox';
import { ColorDots } from '@/components/store/product-card';
import { manualShots, pickReviews, TextReviewCard, type ReviewSource } from '@/components/store/review-cards';
import { reviewSourceField } from '@/content/reviews';
import { colorSourceFields, gridDefaults, productSourceFields, resolveColors, resolveProducts, useAllLink, type ColorSource, type GridSource } from '@/content/grid';
import { imgAttrs, linkProps, SmartLink, useTr } from '@/content/helpers';
import type { Bi, SectionDef, SectionInstance } from '@/content/types';
import { bi } from '@/content/types';
import StoreLayout, { WhatsAppIcon } from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { waLink } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { ProductCardData, StoreShared } from '@/types/store';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, BookOpen, Images, ListOrdered, Navigation, Palette, Shirt, Star, Wind } from 'lucide-react';
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { LOOKS, media, type HomeProps } from '../types';
import { Cover, type CoverProps } from './cover';
import { useReveal, useScrollVar } from './use-scroll-var';

type Css = CSSProperties & Record<`--${string}`, string | number>;

/* ───────────────────────── helpers ───────────────────────── */

const large = (url: string) => url.replace(/-500\.webp$/, '-1000.webp');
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

const numField = { kind: 'number', key: 'n', label: 'رقم المحطة', min: 1, max: 20 } as const;
const kickerField = { kind: 'text', key: 'kicker', label: 'العنوان الصغير' } as const;

/* ───────────────────────── cover ───────────────────────── */

const cover: SectionDef<CoverProps> = {
    type: 'edition.cover',
    label: 'الغلاف',
    description: 'غلاف الإصدار بالقوس الدهبي والشعار',
    icon: BookOpen,
    fields: [
        { kind: 'text', key: 'season', label: 'اسم الإصدار' },
        { kind: 'text', key: 'title', label: 'العنوان' },
        { kind: 'textarea', key: 'subtitle', label: 'الوصف' },
        { kind: 'text', key: 'cta', label: 'نص الزرار' },
        { kind: 'link', key: 'ctaHref', label: 'رابط الزرار' },
        { kind: 'toggle', key: 'showSignature', label: 'إظهار الشعار والاسم' },
        { kind: 'image', key: 'logoImage', label: 'الشعار', aspect: '1/1', hint: 'فاضي = شعار المتجر من الإعدادات (هوية ونصوص المتجر)', showIf: { key: 'showSignature', value: true } },
        { kind: 'plain', key: 'brand', label: 'الكلمة تحت الشعار', hint: 'مثال: SUMU', showIf: { key: 'showSignature', value: true } },
    ],
    defaults: () => ({
        logoImage: '',
        brand: 'SUMU',
        showSignature: true,
        season: bi('إصدار شتاء 2026'),
        title: bi('إصدار الأناقة'),
        subtitle: bi('رحلة في 6 محطات: من الخيط… لحد ما الخمار يوصل لبابك.'),
        cta: bi('ابدئي الرحلة'),
        ctaHref: '#ch-collection',
    }),
    Component: ({ props: p }) => (
        <div id="ch-cover">
            <Cover {...p} />
        </div>
    ),
};

/* ───────────────────────── chapter navigation ───────────────────────── */

const CHAPTERS = [
    { id: 'ch-collection', label: 'الكوليكشن', legacy: 'c1' },
    { id: 'ch-colors', label: 'الألوان', legacy: 'c2' },
    { id: 'ch-fabric', label: 'الخامة', legacy: 'c3' },
    { id: 'ch-looks', label: 'الإطلالات', legacy: 'c4' },
    { id: 'ch-reviews', label: 'آراء', legacy: 'c5' },
    { id: 'ch-order', label: 'اطلبي', legacy: 'c6' },
] as const;

interface NavProps {
    showIndex: boolean;
    items: { label: Bi; chapter: string }[];
    ariaLabel: Bi;
    /** labels saved before the list existed (c1…c6) keep applying until the owner edits the list */
    c1?: Bi;
    c2?: Bi;
    c3?: Bi;
    c4?: Bi;
    c5?: Bi;
    c6?: Bi;
}

function ChapterNav({ props }: { props: NavProps }) {
    const tr = useTr();
    const [active, setActive] = useState<string | null>(null);
    // chapters that really exist on this page (a link to a missing chapter would do nothing)
    const [present, setPresent] = useState<Set<string> | null>(null);
    const bar = useRef<HTMLDivElement>(null);

    const chapters = props.items.flatMap((it) => {
        const def = CHAPTERS.find((c) => c.id === it.chapter);
        if (!def || (present && !present.has(def.id))) return [];
        const own = tr(it.label);
        const legacy = props[def.legacy];
        // an untouched default label + a custom label saved the old way → keep the old one
        const label = legacy && it.label.ar === def.label && !it.label.en ? tr(legacy) || own : own;
        return [{ id: def.id as string, label: label || tr(bi(def.label)) }];
    });
    const key = chapters.map((c) => c.id).join();

    useEffect(() => setPresent(new Set(CHAPTERS.map((c) => c.id as string).filter((id) => document.getElementById(id)))), []);

    useEffect(() => {
        const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
        key.split(',').forEach((id) => {
            const el = id && document.getElementById(id);
            if (el) io.observe(el);
        });
        // hide the bar while the cover is on screen
        const cover = document.getElementById('ch-cover');
        const coverIo = new IntersectionObserver(([e]) => e.isIntersecting && setActive(null), { threshold: 0.4 });
        if (cover) coverIo.observe(cover);
        return () => {
            io.disconnect();
            coverIo.disconnect();
        };
    }, [key]);

    // keep the active pill centred in the bar — scroll the bar only, never the page
    useEffect(() => {
        const el = bar.current?.querySelector<HTMLElement>(`[data-ch="${active}"]`);
        const b = bar.current;
        if (!el || !b) return;
        const target = el.offsetLeft + el.offsetWidth / 2 - b.clientWidth / 2; // LTR coordinates
        const left = document.documentElement.dir === 'rtl' ? target - (b.scrollWidth - b.clientWidth) : target;
        b.scrollTo({ left, behavior: 'smooth' });
    }, [active]);

    if (!props.showIndex || chapters.length === 0) return null;
    const visible = active !== null;

    return (
        <nav aria-label={tr(props.ariaLabel)} className={cn('pointer-events-none fixed inset-x-0 top-16 z-30 transition duration-500', visible ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0')}>
            <div
                ref={bar}
                className={cn(
                    'ed-scrollbar-none mx-auto flex w-full gap-2 overflow-x-auto bg-[var(--ed-paper)]/85 px-4 py-2 shadow-[0_8px_20px_-18px_rgba(0,0,0,.6)] backdrop-blur-md',
                    'lg:mt-3 lg:w-fit lg:max-w-3xl lg:gap-1 lg:rounded-full lg:px-2 lg:py-1.5 lg:shadow-[0_14px_34px_-18px_rgba(0,0,0,.55)] lg:ring-1 lg:ring-[var(--ed-camel)]/25',
                    visible && 'pointer-events-auto',
                )}
            >
                {chapters.map((c, i) => (
                    <a
                        key={c.id + i}
                        href={`#${c.id}`}
                        data-ch={c.id}
                        className={cn(
                            'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition lg:px-3.5',
                            c.id === active ? 'bg-[var(--ed-chip)] text-[var(--ed-chip-ink)]' : 'text-[var(--ed-ink)]/60 hover:text-[var(--ed-ink)]',
                        )}
                    >
                        <span className="ed-num">{pad(i + 1)}</span>
                        {c.label}
                    </a>
                ))}
            </div>
        </nav>
    );
}

const nav: SectionDef<NavProps> = {
    type: 'edition.nav',
    label: 'شريط المحطات',
    description: 'شريط التنقل بين المحطات بيظهر مع النزول',
    icon: Navigation,
    fields: [
        { kind: 'toggle', key: 'showIndex', label: 'إظهار فهرس الفصول' },
        {
            kind: 'list',
            key: 'items',
            label: 'المحطات',
            itemLabel: 'محطة',
            max: 8,
            hint: 'المحطة اللي مش موجودة في الصفحة بتتخطى لوحدها.',
            showIf: { key: 'showIndex', value: true },
            fields: [
                { kind: 'text', key: 'label', label: 'الاسم' },
                { kind: 'select', key: 'chapter', label: 'بتودّي لأنهي محطة؟', options: CHAPTERS.map((c, i) => ({ value: c.id, label: `المحطة ${i + 1} — ${c.label}` })) },
            ],
            newItem: () => ({ label: bi(''), chapter: CHAPTERS[0].id }),
        },
        { kind: 'text', key: 'ariaLabel', label: 'وصف الشريط (لقارئ الشاشة)' },
    ],
    defaults: () => ({
        showIndex: true,
        items: CHAPTERS.map((c) => ({ label: bi(c.label), chapter: c.id })),
        ariaLabel: bi('فصول الإصدار'),
    }),
    Component: ({ props }) => <ChapterNav props={props} />,
};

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

function FeatureProduct({ product, n, cta }: { product: ProductCardData; n: number; cta: string }) {
    const { t, money } = useI18n();
    const { labels } = usePage<{ store: StoreShared }>().props.store;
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
                    <span className="text-xl font-semibold text-[var(--ed-gold)]">{product.price_on_request ? labels.price_on_request : money(product.price)}</span>
                    <span className="h-4 w-px bg-white/20" />
                    <span className="text-sm text-white/60">{t(':count لون', { count: product.colors.length })}</span>
                </div>
                <ColorDots colors={product.colors} max={9} className="mt-4 [&_span]:ring-[#1f0d25]" />
                <Link href={route('product', product.slug)} className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-[var(--ed-gold)] px-6 text-sm font-bold text-[var(--ed-deep)] transition active:scale-95">
                    {cta} <ArrowLeft className="size-4 ltr:rotate-180" />
                </Link>
            </Reveal>
        </article>
    );
}

interface CollectionProps extends GridSource {
    n: number;
    kicker: Bi;
    title: Bi;
    word: Bi;
    wordImage: string;
    cta: Bi;
}

const collection: SectionDef<CollectionProps> = {
    type: 'edition.collection',
    label: 'المحطة: الكوليكشن',
    description: 'المنتجات واحد ورا التاني بصور كبيرة',
    icon: Shirt,
    fields: [
        numField,
        kickerField,
        { kind: 'text', key: 'title', label: 'العنوان' },
        { kind: 'text', key: 'word', label: 'الكلمة الكبيرة', hint: 'بتظهر والصورة جواها' },
        { kind: 'image', key: 'wordImage', label: 'صورة الكلمة' },
        { kind: 'text', key: 'cta', label: 'نص زرار المنتج' },
        ...productSourceFields(),
    ],
    defaults: () => ({
        n: 1,
        kicker: bi('المحطة الأولى'),
        title: bi('الكوليكشن'),
        word: bi('الخمار', 'KHIMAR'),
        wordImage: media('cat-khimar', 700),
        cta: bi('اكتشفي الموديل'),
        source: 'all',
        category: '',
        limit: 0,
        ...gridDefaults(),
    }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const products = resolveProducts(p, data);
        const all = useAllLink(p);
        return (
            <section id="ch-collection" className="ed-night scroll-mt-16 pt-24 pb-28">
                <ChapterHead n={p.n} light kicker={tr(p.kicker)} title={tr(p.title)} />
                <div className="mt-6">
                    <PhotoWord word={tr(p.word)} image={p.wordImage} />
                </div>
                <div className="mt-16 space-y-24 md:space-y-32">
                    {products.map((x, i) => (
                        <FeatureProduct key={x.id} product={x} n={i + 1} cta={tr(p.cta)} />
                    ))}
                </div>
                {all && (
                    <div className="mt-16 text-center">
                        <SmartLink href={all.href} className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--ed-gold)]/60 px-7 text-sm font-semibold text-[var(--ed-gold)] transition active:scale-95">
                            {all.text} <ArrowLeft className="size-4 ltr:rotate-180" />
                        </SmartLink>
                    </div>
                )}
            </section>
        );
    },
};

/* ───────────────────────── 2 · colours (fanned deck) ───────────────────────── */

interface ColorsProps extends ColorSource {
    n: number;
    kicker: Bi;
    titleA: Bi;
    titleB: Bi;
    hint: Bi;
    cta: Bi;
}

function ColourDeck({ p, palette }: { p: ColorsProps; palette: HomeProps['palette'] }) {
    const { t } = useI18n();
    const tr = useTr();
    const ref = useRef<HTMLElement>(null);
    useScrollVar(ref, 'pin', 1);
    const cards = palette.slice(0, p.limit > 0 ? p.limit : 9);
    const mid = (cards.length - 1) / 2;
    const [open, setOpen] = useState<number | null>(null);
    const viewer: LightboxImage[] = cards.map((c) => ({
        url: large(c.image),
        alt: c.color,
        caption: c.color,
        href: route('product', { product: c.product, color: c.variant }),
        cta: tr(p.cta),
    }));

    return (
        <section id="ch-colors" ref={ref} className="ed-paper relative h-[230svh] scroll-mt-16">
            <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-28 pb-10">
                <ChapterHead
                    n={p.n}
                    kicker={tr(p.kicker)}
                    title={
                        <>
                            {tr(p.titleA)} <span className="font-ruqaa text-[var(--ed-camel)]">{tr(p.titleB)}</span>
                        </>
                    }
                />
                <div className="relative mx-auto mt-2 w-full max-w-5xl flex-1">
                    {cards.map((c, i) => {
                        const o = i - mid;
                        return (
                            <button
                                type="button"
                                key={c.variant}
                                onClick={() => setOpen(i)}
                                aria-label={t('افتحي لون :color', { color: c.color })}
                                className="ed-fan-card absolute top-1/2 left-1/2 w-[min(54vw,240px)] origin-bottom cursor-zoom-in overflow-hidden rounded-xl bg-[var(--ed-card)] p-1.5 text-start"
                                style={
                                    {
                                        '--o': o,
                                        '--a': Math.abs(o),
                                        zIndex: 20 - Math.abs(Math.round(o)),
                                        transform:
                                            'translate(-50%, -50%) translateX(calc(var(--o) * var(--p) * min(9.5vw, 74px))) translateY(calc(var(--a) * var(--p) * 10px - var(--lift) * 26px)) rotate(calc(var(--o) * var(--p) * 7deg * (1 - var(--lift)))) scale(calc(1 + var(--lift) * 0.1))',
                                    } as Css
                                }
                            >
                                <img src={c.image} alt={c.color} loading="lazy" decoding="async" className="aspect-[3/4] w-full rounded-lg object-cover" />
                                <span className="flex items-center gap-1.5 px-1 pt-1.5 pb-0.5 text-[12px] font-semibold text-[var(--ed-ink)]">
                                    <span className="size-3 shrink-0 rounded-full ring-1 ring-black/10" style={{ backgroundColor: c.hex ?? '#ccc' }} />
                                    <span className="truncate">{c.color}</span>
                                </span>
                            </button>
                        );
                    })}
                </div>
                <p className="text-center text-[13px] text-[var(--ed-ink)]/55">{tr(p.hint)}</p>
            </div>
            <Lightbox images={viewer} index={open} onClose={() => setOpen(null)} />
        </section>
    );
}

const colors: SectionDef<ColorsProps> = {
    type: 'edition.colors',
    label: 'المحطة: الألوان',
    description: 'ألوان الكوليكشن متفرّدة زي كروت الورق',
    icon: Palette,
    fields: [
        numField,
        kickerField,
        { kind: 'text', key: 'titleA', label: 'العنوان (الجزء العادي)' },
        { kind: 'text', key: 'titleB', label: 'العنوان (الجزء المزخرف)' },
        { kind: 'text', key: 'hint', label: 'التلميح تحت الكروت' },
        { kind: 'text', key: 'cta', label: 'نص الزرار في عرض اللون' },
        ...colorSourceFields(9),
        { kind: 'number', key: 'limit', label: 'عدد الألوان', min: 1, max: 9 },
    ],
    defaults: () => ({
        n: 2,
        kicker: bi('المحطة التانية'),
        titleA: bi('كل لون'),
        titleB: bi('له حكاية'),
        hint: bi('مرّري لتحت علشان الألوان تتفرد… واضغطي على اللون اللي يعجبك'),
        cta: bi('شوفي المنتج باللون ده'),
        source: 'auto',
        picked: [],
        limit: 9,
    }),
    Component: ({ props: p, data }) => {
        const palette = resolveColors({ ...p, limit: 0 }, data);
        return palette.length > 0 ? <ColourDeck p={p} palette={palette} /> : null;
    },
};

/* ───────────────────────── 3 · fabric (lens) ───────────────────────── */

interface FabricProps {
    n: number;
    kicker: Bi;
    titleA: Bi;
    titleB: Bi;
    image: string;
    imageAlt: Bi;
    lensLabel: Bi;
    points: { title: Bi; text: Bi }[];
}

const fabric: SectionDef<FabricProps> = {
    type: 'edition.fabric',
    label: 'المحطة: الخامة',
    description: 'صورة الخامة تحت العدسة ومميزاتها مرقّمة',
    icon: Wind,
    fields: [
        numField,
        kickerField,
        { kind: 'text', key: 'titleA', label: 'العنوان (الجزء المزخرف)' },
        { kind: 'text', key: 'titleB', label: 'العنوان (الجزء العادي)' },
        { kind: 'image', key: 'image', label: 'صورة الخامة', aspect: '1/1' },
        { kind: 'text', key: 'imageAlt', label: 'وصف الصورة (لمحركات البحث)' },
        { kind: 'text', key: 'lensLabel', label: 'الكلمة على العدسة' },
        {
            kind: 'list',
            key: 'points',
            label: 'المميزات',
            itemLabel: 'ميزة',
            max: 8,
            fields: [
                { kind: 'text', key: 'title', label: 'العنوان' },
                { kind: 'text', key: 'text', label: 'الوصف' },
            ],
            newItem: () => ({ title: bi(''), text: bi('') }),
        },
    ],
    defaults: () => ({
        n: 3,
        kicker: bi('المحطة التالتة'),
        titleA: bi('خامة'),
        titleB: bi('تُحَس قبل ما تتشاف'),
        image: media('fabric', 1400),
        imageAlt: bi('خامة شيفون سمو'),
        lensLabel: bi('تحت العدسة'),
        points: [
            { title: bi('كثيفة ومش شفافة'), text: bi('خيوط متقاربة بتستر من غير ما تتقل.') },
            { title: bi('ما بتوبّرش'), text: bi('شكلها يفضل جديد غسلة ورا غسلة.') },
            { title: bi('ألوان ثابتة'), text: bi('صبغة ثابتة مع الغسيل والشمس.') },
            { title: bi('طبقات بتنسدل'), text: bi('قصّات بطبقات بتتحرك معاكي بنعومة.') },
        ],
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const lens = useRef<HTMLDivElement>(null);
        useScrollVar(lens, 'through', 0.5);
        const img = imgAttrs(p.image, '(min-width: 768px) 440px, 78vw');
        return (
            <section id="ch-fabric" className="relative scroll-mt-16 bg-[var(--ed-paper-2)] py-28">
                <ChapterHead
                    n={p.n}
                    kicker={tr(p.kicker)}
                    title={
                        <>
                            <span className="font-ruqaa text-[var(--ed-camel)]">{tr(p.titleA)}</span> {tr(p.titleB)}
                        </>
                    }
                />
                <div className="mx-auto mt-14 grid max-w-5xl items-center gap-12 px-6 md:grid-cols-2">
                    <div ref={lens} className="relative mx-auto aspect-square w-[78vw] max-w-[440px] overflow-hidden rounded-full ring-1 ring-[var(--ed-camel)]/40 ring-offset-8 ring-offset-[var(--ed-paper-2)]">
                        {img.src && (
                            <img
                                {...img}
                                alt={tr(p.imageAlt)}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover will-change-transform"
                                style={{ transform: 'scale(calc(1.45 - var(--p, 0.5) * 0.5))' } as Css}
                            />
                        )}
                        {tr(p.lensLabel) && <span className="absolute inset-x-0 bottom-6 text-center text-[11px] font-semibold tracking-[0.3em] text-white/90 mix-blend-difference">{tr(p.lensLabel)}</span>}
                    </div>
                    <ol className="space-y-6">
                        {p.points.map((pt, i) => (
                            <Reveal as="li" key={i} delay={i * 0.1} className="flex gap-5 border-b border-[var(--ed-camel)]/25 pb-6">
                                <span className="ed-num text-3xl text-[var(--ed-camel)]">{pad(i + 1)}</span>
                                <div>
                                    <p className="font-display text-xl font-semibold text-[var(--ed-ink)]">{tr(pt.title)}</p>
                                    <p className="mt-1 text-sm leading-relaxed text-[var(--ed-ink)]/60">{tr(pt.text)}</p>
                                </div>
                            </Reveal>
                        ))}
                    </ol>
                </div>
            </section>
        );
    },
};

/* ───────────────────────── 4 · looks (pinned horizontal track) ───────────────────────── */

interface LooksProps {
    n: number;
    kicker: Bi;
    title: Bi;
    cta: Bi;
    alt: Bi;
    looks: { image: string; product: string; color: string; alt?: Bi }[];
}

const looks: SectionDef<LooksProps> = {
    type: 'edition.looks',
    label: 'المحطة: الإطلالات',
    description: 'صور إطلالات بتتحرك أفقيًا مع النزول وكل صورة بتفتح منتجها',
    icon: Images,
    fields: [
        numField,
        kickerField,
        { kind: 'text', key: 'title', label: 'العنوان' },
        { kind: 'text', key: 'cta', label: 'نص الزرار على الصورة' },
        { kind: 'text', key: 'alt', label: 'وصف الصور (لمحركات البحث)' },
        {
            kind: 'list',
            key: 'looks',
            label: 'الإطلالات',
            itemLabel: 'إطلالة',
            max: 12,
            fields: [
                { kind: 'image', key: 'image', label: 'الصورة', aspect: '3/4' },
                { kind: 'product', key: 'product', label: 'المنتج اللي بتفتحه' },
                { kind: 'productColor', key: 'color', label: 'اللون', productKey: 'product' },
                { kind: 'text', key: 'alt', label: 'وصف الصورة دي', hint: 'اختياري — لو فاضي بيستخدم الوصف العام' },
            ],
            newItem: () => ({ image: '', product: '', color: '', alt: bi('') }),
        },
    ],
    defaults: () => ({
        n: 4,
        kicker: bi('المحطة الرابعة'),
        title: bi('سُمو في كل مشوار'),
        cta: bi('شوفي المنتج'),
        alt: bi('إطلالة من سمو'),
        looks: LOOKS.map((l) => ({ image: media(l.image), product: l.product, color: l.color, alt: bi('') })),
    }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const { isRtl } = useI18n();
        const ref = useRef<HTMLElement>(null);
        useScrollVar(ref, 'pin', 0);
        const nameOf = (slug: string) => data.products.find((x) => x.slug === slug)?.name ?? '';
        return (
            <section id="ch-looks" ref={ref} className="ed-night relative h-[320svh] scroll-mt-16">
                <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-20">
                    <ChapterHead n={p.n} light kicker={tr(p.kicker)} title={tr(p.title)} />
                    <div className="mt-8 flex w-max gap-4 px-6 will-change-transform md:gap-6" style={{ '--dir': isRtl ? 1 : -1, transform: 'translateX(calc(var(--p, 0) * (100% - 100vw) * var(--dir)))' } as Css}>
                        {p.looks.map((l, i) => (
                            <Link key={i} href={route('product', { product: l.product, c: l.color })} className="group relative block w-[64vw] max-w-[340px] shrink-0 overflow-hidden rounded-2xl">
                                <img {...imgAttrs(l.image, '340px')} alt={(l.alt && tr(l.alt)) || tr(p.alt)} loading="lazy" decoding="async" className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105" />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#1A0A21]/70 via-transparent to-transparent" />
                                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-white">
                                    <div>
                                        <p className="ed-num text-[var(--ed-gold)]">{pad(i + 1)}</p>
                                        <p className="font-display text-lg font-semibold">{nameOf(l.product)}</p>
                                    </div>
                                    <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur">{tr(p.cta)}</span>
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
    },
};

/* ───────────────────────── 5 · reviews ───────────────────────── */

interface ReviewsProps {
    n: number;
    kicker: Bi;
    title: Bi;
    alt: Bi;
    source: ReviewSource;
    shots: { image: string }[];
}

const TILT = ['-rotate-3', 'rotate-2', '-rotate-1', 'rotate-3', '-rotate-2', 'rotate-1'];

const reviews: SectionDef<ReviewsProps> = {
    type: 'edition.reviews',
    label: 'المحطة: آراء العميلات',
    description: 'رسايل وآراء العميلات مائلة كالأوراق، والصور بتتكبّر بالضغط',
    icon: Star,
    fields: [
        numField,
        kickerField,
        { kind: 'text', key: 'title', label: 'العنوان' },
        { kind: 'text', key: 'alt', label: 'وصف الصور (لمحركات البحث)' },
        reviewSourceField,
        {
            kind: 'list',
            key: 'shots',
            label: 'الصور',
            itemLabel: 'صورة',
            max: 12,
            showIf: { key: 'source', value: 'manual' },
            fields: [{ kind: 'image', key: 'image', label: 'الصورة' }],
            newItem: () => ({ image: '' }),
        },
    ],
    defaults: () => ({
        n: 5,
        kicker: bi('المحطة الخامسة'),
        title: bi('من رسايلكم'),
        alt: bi('رأي عميلة من سمو'),
        source: 'dashboard',
        shots: [1, 2, 3, 4, 5, 6].map((i) => ({ image: `/media/review-${i}-800.webp` })),
    }),
    Component: ({ props: p, data }) => {
        const { t } = useI18n();
        const tr = useTr();
        const [open, setOpen] = useState<number | null>(null);
        const items = pickReviews(p.source, manualShots(p.shots), data.reviews);
        if (items.length === 0) return null;
        const shots = items.filter((r) => r.kind === 'screenshot');
        const viewer: LightboxImage[] = shots.map((s) => ({ url: s.image!, alt: tr(p.alt) }));
        return (
            <section id="ch-reviews" className="ed-paper scroll-mt-16 py-28">
                <ChapterHead n={p.n} kicker={tr(p.kicker)} title={tr(p.title)} />
                <div className="ed-scrollbar-none mt-12 flex snap-x snap-mandatory items-center gap-5 overflow-x-auto px-6 pt-4 pb-10 md:mx-auto md:grid md:max-w-5xl md:grid-cols-3 md:overflow-visible">
                    {items.map((r, i) => (
                        <Reveal key={r.id} delay={(i % 3) * 0.1} className={cn('w-[68vw] shrink-0 snap-center md:w-auto', TILT[i % TILT.length])}>
                            {r.kind === 'screenshot' && r.image ? (
                                <button type="button" onClick={() => setOpen(shots.indexOf(r))} className="block w-full cursor-zoom-in transition hover:-translate-y-1" aria-label={t('تكبير الصورة')}>
                                    <img src={r.image} alt={tr(p.alt)} loading="lazy" decoding="async" className="w-full rounded-2xl bg-[var(--ed-card)] p-2 shadow-[0_25px_50px_-25px_rgba(23,10,27,.55)]" />
                                </button>
                            ) : r.kind === 'text' ? (
                                <TextReviewCard review={r} look="edition" />
                            ) : null}
                        </Reveal>
                    ))}
                </div>
                <Lightbox images={viewer} index={open} onClose={() => setOpen(null)} />
            </section>
        );
    },
};

/* ───────────────────────── 6 · order (the end) ───────────────────────── */

interface EndProps {
    logoImage: string;
    brand: string;
    showSignature: boolean;
    n: number;
    kicker: Bi;
    title: Bi;
    steps: { title: Bi; text: Bi }[];
    cta: Bi;
    ctaHref: string;
    whatsapp: Bi;
    whatsappMessage: Bi;
    note: Bi;
}

const end: SectionDef<EndProps> = {
    type: 'edition.end',
    label: 'المحطة: اطلبي',
    description: 'خطوات الطلب وزرارين وملحوظة الدفع',
    icon: ListOrdered,
    fields: [
        numField,
        kickerField,
        { kind: 'text', key: 'title', label: 'العنوان' },
        {
            kind: 'list',
            key: 'steps',
            label: 'الخطوات',
            itemLabel: 'خطوة',
            max: 6,
            fields: [
                { kind: 'text', key: 'title', label: 'العنوان' },
                { kind: 'text', key: 'text', label: 'الوصف' },
            ],
            newItem: () => ({ title: bi(''), text: bi('') }),
        },
        { kind: 'text', key: 'cta', label: 'الزرار الأساسي' },
        { kind: 'link', key: 'ctaHref', label: 'رابط الزرار الأساسي' },
        { kind: 'text', key: 'whatsapp', label: 'زرار واتساب', hint: 'بيظهر لما رقم واتساب يكون متسجل في الإعدادات' },
        { kind: 'text', key: 'whatsappMessage', label: 'رسالة واتساب الجاهزة' },
        { kind: 'text', key: 'note', label: 'الملحوظة تحت الزراير' },
        { kind: 'toggle', key: 'showSignature', label: 'إظهار الشعار والاسم في آخر الصفحة' },
        { kind: 'image', key: 'logoImage', label: 'الشعار', aspect: '1/1', hint: 'فاضي = شعار المتجر من الإعدادات (هوية ونصوص المتجر)', showIf: { key: 'showSignature', value: true } },
        { kind: 'plain', key: 'brand', label: 'الكلمة تحت الشعار', hint: 'مثال: SUMU', showIf: { key: 'showSignature', value: true } },
    ],
    defaults: () => ({
        logoImage: '',
        brand: 'SUMU',
        showSignature: true,
        n: 6,
        kicker: bi('المحطة الأخيرة'),
        title: bi('دورك تختاري'),
        steps: [
            { title: bi('اختاري الموديل واللون'), text: bi('وضيفي أكتر من لون في نفس الطلب.') },
            { title: bi('اكتبي العنوان'), text: bi('ومصاريف الشحن بتظهر لك فورًا.') },
            { title: bi('نأكد معاكي ونشحن'), text: bi('ونتابع معاكي على واتساب لحد ما يوصل.') },
        ],
        cta: bi('تسوّقي الكوليكشن'),
        ctaHref: '#ch-collection',
        whatsapp: bi('اسألينا على واتساب'),
        whatsappMessage: bi('السلام عليكم، عندي استفسار'),
        note: bi('الدفع عند الاستلام لكل محافظات مصر'),
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const { store } = usePage<{ store: StoreShared }>().props;
        return (
            <section id="ch-order" className="ed-night relative scroll-mt-16 overflow-hidden py-28">
                <ChapterHead n={p.n} light kicker={tr(p.kicker)} title={<span className="font-ruqaa text-gold-gradient text-[56px] md:text-[84px]">{tr(p.title)}</span>} />
                <ol className="mx-auto mt-14 grid max-w-5xl gap-4 px-6 md:grid-cols-3">
                    {p.steps.map((s, i) => (
                        <Reveal as="li" key={i} delay={i * 0.12} className="rounded-2xl border border-[var(--ed-line)] p-6">
                            <span className="ed-num text-5xl text-[var(--ed-gold)]">{pad(i + 1)}</span>
                            <p className="font-display mt-4 text-xl font-semibold text-[#f5efe6]">{tr(s.title)}</p>
                            <p className="mt-1 text-sm leading-relaxed text-white/60">{tr(s.text)}</p>
                        </Reveal>
                    ))}
                </ol>
                <Reveal className="mx-auto mt-12 flex max-w-xl flex-col items-stretch justify-center gap-3 px-6 sm:flex-row sm:items-center" delay={0.2}>
                    {tr(p.cta) && (
                        <a
                            {...linkProps(p.ctaHref)}
                            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--ed-gold)] px-7 text-[15px] font-bold text-[var(--ed-deep)] shadow-[0_10px_30px_-12px_rgba(201,164,92,.7)] transition hover:brightness-105 active:scale-95"
                        >
                            {tr(p.cta)} <ArrowLeft className="size-5 ltr:rotate-180" />
                        </a>
                    )}
                    {store.whatsapp && tr(p.whatsapp) && (
                        <a
                            href={waLink(store.whatsapp, tr(p.whatsappMessage))}
                            target="_blank"
                            rel="noopener"
                            className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-6 text-[14px] font-semibold text-white transition hover:border-white/50 active:scale-95"
                        >
                            <WhatsAppIcon className="size-5" /> {tr(p.whatsapp)}
                        </a>
                    )}
                </Reveal>
                {tr(p.note) && <p className="mt-8 text-center text-sm text-white/50">{tr(p.note)}</p>}

                {/* closing signature: the brand mark under a hairline, echoing the cover arch */}
                {p.showSignature && (
                    <div className="mt-20 flex flex-col items-center gap-4" aria-hidden>
                        <span className="h-12 w-px bg-gradient-to-b from-transparent to-[var(--ed-gold)]/70" />
                        <img src={p.logoImage || store.logos?.header || '/media/logo-gold.png'} alt="" loading="lazy" className="h-14 w-auto opacity-90" />
                        {p.brand && (
                            <span className="font-brand text-[11px] tracking-[0.55em] text-[var(--ed-gold)]/80" dir="ltr">
                                {p.brand}
                            </span>
                        )}
                    </div>
                )}
            </section>
        );
    },
};

/* ───────────────────────── theme exports ───────────────────────── */

export const editionSections: SectionDef[] = [cover, nav, collection, colors, fabric, looks, reviews, end];

export const editionDefaultLayout = (): SectionInstance[] =>
    ['cover', 'nav', 'collection', 'colors', 'fabric', 'looks', 'reviews', 'end'].map((name) => ({ id: `edition-${name}`, type: `edition.${name}`, props: {} }));

export function EditionShell({ children }: { children: ReactNode }) {
    return (
        <StoreLayout overlayHeader>
            <Head title="" />
            {children}
        </StoreLayout>
    );
}
