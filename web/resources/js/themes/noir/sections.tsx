import { Lightbox } from '@/components/store/lightbox';
import { manualShots, pickReviews, TextReviewCard, type ReviewSource } from '@/components/store/review-cards';
import { ProductCard } from '@/components/store/product-card';
import { reviewSourceField } from '@/content/reviews';
import { colorSourceFields, gridDefaults, offerSourceFields, productSourceFields, resolveColors, resolveProducts, useAllLink, type ColorSource, type GridSource } from '@/content/grid';
import { Highlight, imgAttrs, linkProps, SmartLink, useTr } from '@/content/helpers';
import type { Bi, SectionDef, SectionInstance } from '@/content/types';
import { bi } from '@/content/types';
import StoreLayout from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Gem, Images, LayoutPanelTop, ListOrdered, Palette, ShoppingBag, Star, Tag, TextCursorInput } from 'lucide-react';
import { ReactNode, useState } from 'react';
import { LOOKS, media } from '../types';

/* ───────────────────────── shared bits ───────────────────────── */

/** Built-in photos (/media/<name>-700.webp) keep their 700/1400 srcset; uploads use imgAttrs. */
function photo(src: string | undefined, sizes: string) {
    const m = src?.match(/^\/media\/(.+)-700\.webp$/);
    if (m) return { src: src as string, srcSet: `${media(m[1])} 700w, ${media(m[1], 1400)} 1400w`, sizes };
    return imgAttrs(src, sizes);
}

function Eyebrow({ children }: { children: ReactNode }) {
    return (
        <span className="noir-caps inline-flex items-center gap-3 text-[12px] font-semibold text-[var(--nx-gold-text)]">
            <span className="h-px w-8 bg-[var(--nx-gold)]/70" />
            {children}
        </span>
    );
}

function Gold({ text }: { text: string }) {
    return <Highlight text={text} className="text-gold-gradient px-1" />;
}

function SectionHead({ eyebrow, title, href, linkText, center }: { eyebrow: string; title: string; href?: string; linkText?: string; center?: boolean }) {
    const { t } = useI18n();
    return (
        <div className={`mb-8 flex items-end justify-between gap-4 ${center ? 'flex-col items-center text-center' : ''}`}>
            <div className={center ? 'flex flex-col items-center' : ''}>
                {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
                <h2 className="font-display mt-3 text-[34px] leading-[1.1] font-bold text-[var(--nx-ink)] md:text-[52px]">{title}</h2>
            </div>
            {href && (
                <SmartLink href={href} className="noir-link inline-flex shrink-0 items-center gap-1.5 pb-1 text-sm font-semibold text-[var(--nx-gold-soft)]">
                    {linkText ?? t('عرض الكل')} <ArrowLeft className="size-4 ltr:rotate-180" />
                </SmartLink>
            )}
        </div>
    );
}

const headFields = [
    { kind: 'text', key: 'eyebrow', label: 'العنوان الصغير' },
    { kind: 'text', key: 'title', label: 'العنوان' },
] as const;

/* ───────────────────────── hero ───────────────────────── */

interface HeroProps {
    image: string;
    imageAlt: Bi;
    eyebrow: Bi;
    title: Bi;
    subtitle: Bi;
    cta1: Bi;
    cta1Href: string;
    cta2: Bi;
    cta2Href: string;
    scrollCue: Bi;
    scrollHref: string;
}

const hero: SectionDef<HeroProps> = {
    type: 'noir.hero',
    label: 'الواجهة الرئيسية',
    description: 'صورة بملء الشاشة بعنوان كبير وزرارين',
    icon: LayoutPanelTop,
    fields: [
        { kind: 'image', key: 'image', label: 'الصورة', aspect: '3/4' },
        { kind: 'text', key: 'imageAlt', label: 'وصف الصورة (لمحركات البحث)' },
        { kind: 'text', key: 'eyebrow', label: 'العنوان الصغير' },
        { kind: 'text', key: 'title', label: 'العنوان', hint: 'حطي الكلمة اللي عايزاها دهبي بين [ ]' },
        { kind: 'textarea', key: 'subtitle', label: 'الوصف' },
        { kind: 'text', key: 'cta1', label: 'الزرار الأساسي' },
        { kind: 'link', key: 'cta1Href', label: 'رابط الزرار الأساسي' },
        { kind: 'text', key: 'cta2', label: 'الزرار التاني' },
        { kind: 'link', key: 'cta2Href', label: 'رابط الزرار التاني' },
        { kind: 'text', key: 'scrollCue', label: 'كلمة السهم اللي تحت' },
        { kind: 'link', key: 'scrollHref', label: 'رابط السهم' },
    ],
    defaults: () => ({
        image: media('hero'),
        imageAlt: bi('خمار سمو باللون الأسود'),
        eyebrow: bi('كوليكشن سُمو الجديد'),
        title: bi('هُويةٌ [تسمو] بكِ'),
        subtitle: bi('خمارات ونقابات وفساتين بخامات مريحة وقصّات راقية — تتطلب من الموبايل وتوصلك لحد البيت.'),
        cta1: bi('تسوّقي الكوليكشن'),
        cta1Href: '#shop',
        cta2: bi('اختاري لونك'),
        cta2Href: '#colors',
        scrollCue: bi('مرّري للأسفل'),
        scrollHref: '#marquee',
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const { isRtl } = useI18n();
        const img = photo(p.image, '100vw');
        return (
            <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-[#1A0A21] text-[#F5F1E8] noir-night">
                {img.src && <img {...img} alt={tr(p.imageAlt)} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_20%] brightness-[0.62] contrast-[1.05]" />}
                <div className="noir-vignette absolute inset-0 -z-10" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1A0A21] via-[#1A0A21]/45 to-[#1A0A21]/40" />

                <div className="mx-auto w-full max-w-6xl px-6 pt-40 pb-44 text-center md:pb-36 md:text-start">
                    <div className="animate-rise">
                        {tr(p.eyebrow) && <Eyebrow>{tr(p.eyebrow)}</Eyebrow>}
                        <h1
                            className={`font-ruqaa mt-5 leading-[1.02] text-[#F5F1E8] ${isRtl ? 'text-[76px] sm:text-[104px] md:text-[150px] lg:text-[180px]' : 'text-[58px] leading-[0.95] sm:text-[88px] md:text-[120px] lg:text-[150px]'}`}
                        >
                            <Gold text={tr(p.title)} />
                        </h1>
                        {tr(p.subtitle) && <p className="mx-auto mt-5 max-w-md text-[16px] leading-relaxed text-[#D6D1C6] md:mx-0">{tr(p.subtitle)}</p>}
                        <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
                            {tr(p.cta1) && p.cta1Href && (
                                <SmartLink href={p.cta1Href} className="bg-gold-gradient inline-flex h-14 items-center gap-2 rounded-[4px] px-8 text-[16px] font-bold text-[#1A0A21] transition active:scale-95">
                                    {tr(p.cta1)} <ArrowLeft className="size-5 ltr:rotate-180" />
                                </SmartLink>
                            )}
                            {tr(p.cta2) && p.cta2Href && (
                                <SmartLink
                                    href={p.cta2Href}
                                    className="inline-flex h-14 items-center rounded-[4px] border border-[#C9A45C]/60 px-7 text-[15px] font-semibold text-[#E8D3A6] backdrop-blur-sm transition active:scale-95"
                                >
                                    {tr(p.cta2)}
                                </SmartLink>
                            )}
                        </div>
                    </div>
                </div>

                {tr(p.scrollCue) && p.scrollHref && (
                    <a
                        {...linkProps(p.scrollHref)}
                        aria-label={tr(p.scrollCue)}
                        className="absolute bottom-20 start-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[#C9A45C] rtl:translate-x-1/2"
                    >
                        <span className="noir-caps text-[10px] font-semibold">{tr(p.scrollCue)}</span>
                        <span className="noir-cue relative block h-12 w-px bg-gradient-to-b from-[#C9A45C] to-transparent" />
                    </a>
                )}
            </section>
        );
    },
};

/* ───────────────────────── marquee ───────────────────────── */

const marquee: SectionDef<{ items: { text: Bi }[] }> = {
    type: 'noir.marquee',
    label: 'شريط المميزات المتحرك',
    description: 'شريط ذهبي بجمل قصيرة بتتحرك',
    icon: TextCursorInput,
    fields: [{ kind: 'list', key: 'items', label: 'الجمل', itemLabel: 'جملة', max: 8, fields: [{ kind: 'text', key: 'text', label: 'الجملة' }], newItem: () => ({ text: bi('') }) }],
    defaults: () => ({
        items: ['الدفع عند الاستلام', 'شحن لكل محافظات مصر', 'خامات مختارة بعناية', 'تأكيد الطلب على واتساب'].map((text) => ({ text: bi(text) })),
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const m = p.items.map((x) => tr(x.text)).filter(Boolean);
        if (m.length === 0) return null;
        return (
            <div id="marquee" className="noir-marquee noir-night overflow-hidden border-y border-[rgb(201_164_92/0.35)] bg-[#1A0A21] py-3.5" aria-label={m.join(' · ')}>
                <div className="animate-marquee flex w-max gap-10 whitespace-nowrap ltr:[animation-direction:reverse]" aria-hidden>
                    {[...m, ...m, ...m, ...m].map((x, i) => (
                        <span key={i} className="font-display flex items-center gap-10 text-[15px] font-semibold text-[#C9A45C]">
                            {x}
                            <span className="text-[10px] text-[#E8D3A6]">✦</span>
                        </span>
                    ))}
                </div>
            </div>
        );
    },
};

/* ───────────────────────── collection (products) ───────────────────────── */

interface ProductsProps extends GridSource {
    eyebrow: Bi;
    title: Bi;
    showLinks: boolean;
    /** category links above the grid; empty = every category (today's default) */
    links: { category: string; label: Bi }[];
    offersLabel: Bi;
    anchor: string;
}

const products: SectionDef<ProductsProps> = {
    type: 'noir.products',
    label: 'الكوليكشن',
    description: 'شبكة المنتجات وروابط الأقسام',
    icon: ShoppingBag,
    fields: [
        ...headFields,
        ...productSourceFields(),
        { kind: 'toggle', key: 'showLinks', label: 'إظهار روابط الأقسام فوق المنتجات' },
        {
            kind: 'list',
            key: 'links',
            label: 'روابط الأقسام',
            itemLabel: 'رابط',
            max: 12,
            hint: 'فاضية = كل الأقسام. ضيفي أقسام علشان تظهر دي بس وبالترتيب ده.',
            showIf: { key: 'showLinks', value: true },
            fields: [
                { kind: 'category', key: 'category', label: 'القسم' },
                { kind: 'text', key: 'label', label: 'الاسم', hint: 'لو فاضي بيظهر اسم القسم' },
            ],
            newItem: () => ({ category: '', label: bi('') }),
        },
        { kind: 'text', key: 'offersLabel', label: 'اسم رابط العروض', hint: 'سيبيه فاضي لو مش عايزة الرابط', showIf: { key: 'showLinks', value: true } },
        { kind: 'plain', key: 'anchor', label: 'اسم الرابط الداخلي', hint: 'علشان زرار يودّي للقسم ده (مثلًا shop يتفتح بـ #shop). سيبيه زي ما هو لو مش متأكدة.' },
    ],
    defaults: () => ({ eyebrow: bi('الأكثر طلبًا'), title: bi('الكوليكشن'), source: 'all', category: '', limit: 0, showLinks: true, links: [], offersLabel: bi('العروض'), anchor: 'shop', ...gridDefaults() }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const list = resolveProducts(p, data);
        const all = useAllLink(p);
        if (list.length === 0) return null;
        const links = p.links.length
            ? p.links.flatMap((l) => {
                  const c = data.categories.find((x) => x.slug === l.category);
                  return c ? [{ slug: c.slug, name: tr(l.label) || c.name }] : [];
              })
            : data.categories.map((c) => ({ slug: c.slug, name: c.name }));
        return (
            <section id={p.anchor || undefined} className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-20">
                <SectionHead eyebrow={tr(p.eyebrow)} title={tr(p.title)} href={all?.href} linkText={all?.text} />
                {p.showLinks && (
                    <div className="mb-8 -mt-3 flex flex-wrap gap-x-6 gap-y-2">
                        {links.map((c) => (
                            <Link key={c.slug} href={route('category', c.slug)} className="noir-link text-[14px] font-semibold text-[var(--nx-gold-soft)]">
                                {c.name}
                            </Link>
                        ))}
                        {tr(p.offersLabel) && (
                            <Link href={route('offers')} className="noir-link text-[14px] font-semibold text-[var(--nx-gold-soft)]">
                                {tr(p.offersLabel)}
                            </Link>
                        )}
                    </div>
                )}
                <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-4 md:gap-x-6">
                    {list.map((x, i) => (
                        <ProductCard key={x.id} product={x} eager={i < 2} />
                    ))}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── palette ───────────────────────── */

const colors: SectionDef<ColorSource & { eyebrow: Bi; title: Bi }> = {
    type: 'noir.colors',
    label: 'شريط الألوان',
    description: 'صورة لكل لون متاح، بتفتح المنتج باللون ده',
    icon: Palette,
    fields: [...headFields, ...colorSourceFields(), { kind: 'number', key: 'limit', label: 'أقصى عدد (0 = الكل)', min: 0, max: 40 }],
    defaults: () => ({ eyebrow: bi('لونك على ذوقك'), title: bi('كل لون له حكاية'), source: 'auto', picked: [], limit: 0 }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const palette = resolveColors(p, data);
        if (palette.length === 0) return null;
        return (
            <section id="colors" className="scroll-mt-20 pt-24">
                <div className="mx-auto max-w-6xl px-5">
                    <SectionHead eyebrow={tr(p.eyebrow)} title={tr(p.title)} />
                </div>
                <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:gap-4">
                    {palette.map((c) => (
                        <Link
                            key={c.variant}
                            href={route('product', { product: c.product, color: c.variant })}
                            className="group relative aspect-[3/4.4] w-[72%] shrink-0 snap-center overflow-hidden rounded-[4px] ring-1 ring-[var(--nx-line)] transition hover:ring-[var(--nx-gold)] focus-visible:ring-2 focus-visible:ring-[var(--nx-gold)] sm:w-72"
                        >
                            <img src={c.image} alt={c.color} loading="lazy" className="h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#1A0A21] via-[#1A0A21]/10 to-transparent" />
                            <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                                <span className="font-display text-[26px] leading-none font-bold text-[#F5F1E8]">{c.color}</span>
                                <span className="mb-0.5 size-5 shrink-0 rounded-full ring-1 ring-[#E8D3A6]/80 ring-offset-2 ring-offset-[#1A0A21]" style={{ backgroundColor: c.hex ?? '#ccc' }} />
                            </span>
                        </Link>
                    ))}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── fabric story ───────────────────────── */

interface FabricProps {
    image: string;
    imageAlt: Bi;
    eyebrow: Bi;
    title: Bi;
    body: Bi;
    features: { text: Bi }[];
}

const fabric: SectionDef<FabricProps> = {
    type: 'noir.fabric',
    label: 'حكاية الخامة',
    description: 'صورة وكلام عن الخامة مع قايمة مميزات مرقّمة',
    icon: Gem,
    fields: [
        { kind: 'image', key: 'image', label: 'الصورة', aspect: '1/1' },
        { kind: 'text', key: 'imageAlt', label: 'وصف الصورة (لمحركات البحث)' },
        ...headFields,
        { kind: 'textarea', key: 'body', label: 'الوصف' },
        { kind: 'list', key: 'features', label: 'المميزات', itemLabel: 'ميزة', max: 8, fields: [{ kind: 'text', key: 'text', label: 'الميزة' }], newItem: () => ({ text: bi('') }) },
    ],
    defaults: () => ({
        image: media('fabric'),
        imageAlt: bi('خامة شيفون سمو'),
        eyebrow: bi('ليه سُمو؟'),
        title: bi('السر في [الخامة]'),
        body: bi('بنختار خامات كثيفة ومريحة، ما بتشفّش ولا بتوبّر، علشان القطعة تعيش معاكي سنين وتفضل بنفس شكلها.'),
        features: ['خامة كثيفة مش شفافة', 'مقاومة للوبر', 'ألوان ثابتة مع الغسيل', 'قصّات بطبقات أنيقة'].map((text) => ({ text: bi(text) })),
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const img = photo(p.image, '(min-width: 768px) 50vw, 100vw');
        return (
            <section className="mx-auto max-w-6xl px-5 pt-24">
                <div className="grid overflow-hidden rounded-[4px] border border-[var(--nx-line-mid)] bg-[var(--nx-surface)] md:grid-cols-2">
                    {img.src && <img {...img} alt={tr(p.imageAlt)} loading="lazy" className="h-80 w-full object-cover md:h-full md:min-h-[520px]" />}
                    <div className={`noir-grain relative p-7 md:p-12 ${img.src ? '' : 'md:col-span-2'}`}>
                        {tr(p.eyebrow) && <Eyebrow>{tr(p.eyebrow)}</Eyebrow>}
                        <h2 className="font-ruqaa mt-4 text-[48px] leading-tight text-[var(--nx-ink)] md:text-[64px]">
                            <Gold text={tr(p.title)} />
                        </h2>
                        {tr(p.body) && <p className="mt-4 leading-relaxed text-[var(--nx-ink-soft)]">{tr(p.body)}</p>}
                        <ol className="mt-8 divide-y divide-[var(--nx-line)] border-t border-[var(--nx-line)]">
                            {p.features.map((f, i) => (
                                <li key={i} className="flex items-center gap-5 py-4">
                                    <span className="noir-num text-gold-gradient w-10 shrink-0 text-[28px] leading-none font-semibold">{String(i + 1).padStart(2, '0')}</span>
                                    <span className="text-[16px] text-[var(--nx-ink)]">{tr(f.text)}</span>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            </section>
        );
    },
};

/* ───────────────────────── offers ───────────────────────── */

const offers: SectionDef<GridSource & { eyebrow: Bi; title: Bi }> = {
    type: 'noir.offers',
    label: 'العروض',
    description: 'أول منتجات العروض مع رابط لكل العروض',
    icon: Tag,
    fields: [...headFields, ...offerSourceFields()],
    defaults: () => ({ eyebrow: bi('كميات محدودة'), title: bi('عروض وقطع خاصة'), source: 'offers', category: '', limit: 4, ...gridDefaults() }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const list = resolveProducts(p, data);
        const all = useAllLink(p);
        if (list.length === 0) return null;
        return (
            <section className="mx-auto max-w-6xl px-5 pt-24">
                <SectionHead eyebrow={tr(p.eyebrow)} title={tr(p.title)} href={all?.href} linkText={all?.text} />
                <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-4 md:gap-x-6">
                    {list.map((x) => (
                        <ProductCard key={x.id} product={x} />
                    ))}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── lookbook ───────────────────────── */

interface LookbookProps {
    eyebrow: Bi;
    title: Bi;
    badge: Bi;
    alt: Bi;
    items: { image: string; href: string; alt: Bi }[];
}

const lookbook: SectionDef<LookbookProps> = {
    type: 'noir.lookbook',
    label: 'الإطلالات',
    description: 'صور إطلالات بتتسحب أفقيًا وكل واحدة بتفتح المنتج',
    icon: Images,
    fields: [
        ...headFields,
        { kind: 'text', key: 'badge', label: 'كلمة على الصورة' },
        { kind: 'text', key: 'alt', label: 'وصف الصور (لمحركات البحث)' },
        {
            kind: 'list',
            key: 'items',
            label: 'الصور',
            itemLabel: 'صورة',
            max: 12,
            fields: [
                { kind: 'image', key: 'image', label: 'الصورة', aspect: '2/3' },
                { kind: 'link', key: 'href', label: 'بتفتح إيه؟' },
                { kind: 'text', key: 'alt', label: 'وصف الصورة دي', hint: 'اختياري — لو فاضي بيستخدم الوصف العام' },
            ],
            newItem: () => ({ image: '', href: '', alt: bi('') }),
        },
    ],
    defaults: () => ({
        eyebrow: bi('إطلالات حقيقية'),
        title: bi('سُمو في كل مشوار'),
        badge: bi('شوفي المنتج'),
        alt: bi('إطلالة من سمو'),
        items: LOOKS.map((l) => ({ image: media(l.image), href: route('product', { product: l.product, c: l.color }, false), alt: bi('') })),
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const items = p.items.filter((x) => x.image);
        if (items.length === 0) return null;
        const cls = 'group relative aspect-[2/3] w-[80%] shrink-0 snap-center overflow-hidden rounded-[4px] ring-1 ring-[var(--nx-line)] focus-visible:ring-2 focus-visible:ring-[var(--nx-gold)] sm:w-[44%] lg:w-[30%]';
        return (
            <section className="pt-24">
                <div className="mx-auto max-w-6xl px-5">
                    <SectionHead eyebrow={tr(p.eyebrow)} title={tr(p.title)} />
                </div>
                <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto px-5 pb-2">
                    {items.map((l, i) => {
                        const inner = (
                            <>
                                <img
                                    {...photo(l.image, '(min-width: 1024px) 30vw, (min-width: 640px) 44vw, 80vw')}
                                    alt={tr(l.alt) || tr(p.alt)}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition duration-1000 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#1A0A21]/70 via-transparent to-transparent" />
                                {l.href && tr(p.badge) && <span className="noir-link absolute bottom-4 start-4 text-[13px] font-semibold text-[#E8D3A6]">{tr(p.badge)}</span>}
                            </>
                        );
                        return l.href ? (
                            <SmartLink key={i} href={l.href} className={cls}>
                                {inner}
                            </SmartLink>
                        ) : (
                            <div key={i} className={cls}>
                                {inner}
                            </div>
                        );
                    })}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── reviews (screenshots + written opinions) ───────────────────────── */

interface ReviewsProps {
    eyebrow: Bi;
    title: Bi;
    source: ReviewSource;
    alt: Bi;
    images: { image: string }[];
}

const reviews: SectionDef<ReviewsProps> = {
    type: 'noir.reviews',
    label: 'آراء العميلات',
    description: 'رسايل وآراء العميلات من صفحة آراء العميلات، الصور بتتكبّر بالضغط',
    icon: Star,
    fields: [
        ...headFields,
        { kind: 'text', key: 'alt', label: 'وصف الصور (لمحركات البحث)' },
        reviewSourceField,
        { kind: 'list', key: 'images', label: 'الصور', itemLabel: 'صورة', max: 16, showIf: { key: 'source', value: 'manual' }, fields: [{ kind: 'image', key: 'image', label: 'الصورة' }], newItem: () => ({ image: '' }) },
    ],
    defaults: () => ({
        eyebrow: bi('من رسايلكم'),
        title: bi('عميلات سُمو بيقولوا'),
        alt: bi('رأي عميلة من سمو'),
        source: 'dashboard',
        images: [1, 2, 3, 4, 5, 6].map((n) => ({ image: `/media/review-${n}-800.webp` })),
    }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const { t } = useI18n();
        const [open, setOpen] = useState<number | null>(null);
        const items = pickReviews(p.source, manualShots(p.images), data.reviews);
        if (items.length === 0) return null;
        const shots = items.filter((r) => r.kind === 'screenshot');
        const alt = tr(p.alt) || t('رأي عميلة من سمو');
        return (
            <section className="noir-grain mt-24 border-y border-[var(--nx-line)] bg-[var(--nx-band)] py-16">
                <div className="mx-auto max-w-6xl px-5">
                    <SectionHead eyebrow={tr(p.eyebrow)} title={tr(p.title)} />
                </div>
                <div className="no-scrollbar flex snap-x snap-mandatory items-center gap-4 overflow-x-auto px-5 pb-2">
                    {items.map((r) =>
                        r.kind === 'screenshot' && r.image ? (
                            <div key={r.id} className="w-[72%] shrink-0 snap-center rounded-[4px] border border-[var(--nx-gold)]/50 p-1.5 sm:w-72">
                                <button type="button" onClick={() => setOpen(shots.indexOf(r))} className="block w-full cursor-zoom-in" aria-label={t('تكبير الصورة')}>
                                    <img {...imgAttrs(r.image, '(min-width: 640px) 18rem, 72vw')} alt={alt} loading="lazy" decoding="async" className="w-full rounded-[2px]" />
                                </button>
                            </div>
                        ) : r.kind === 'text' ? (
                            <TextReviewCard key={r.id} review={r} look="noir" className="w-[78%] shrink-0 snap-center sm:w-80" />
                        ) : null,
                    )}
                </div>
                <Lightbox images={shots.map((x) => ({ url: x.image!, alt }))} index={open} onClose={() => setOpen(null)} />
            </section>
        );
    },
};

/* ───────────────────────── order in steps ───────────────────────── */

interface StepsProps {
    eyebrow: Bi;
    title: Bi;
    steps: { title: Bi; body: Bi }[];
    note: Bi;
}

const steps: SectionDef<StepsProps> = {
    type: 'noir.steps',
    label: 'الطلب في خطوات',
    description: 'خطوات مرقّمة وسطر تحتها',
    icon: ListOrdered,
    fields: [
        ...headFields,
        {
            kind: 'list',
            key: 'steps',
            label: 'الخطوات',
            itemLabel: 'خطوة',
            max: 6,
            fields: [
                { kind: 'text', key: 'title', label: 'العنوان' },
                { kind: 'text', key: 'body', label: 'الوصف' },
            ],
            newItem: () => ({ title: bi(''), body: bi('') }),
        },
        { kind: 'text', key: 'note', label: 'السطر اللي تحت' },
    ],
    defaults: () => ({
        eyebrow: bi('بكل سهولة'),
        title: bi('طلبك في 3 خطوات'),
        steps: [
            { title: bi('اختاري الموديل واللون'), body: bi('وضيفي أكتر من لون في نفس الطلب.') },
            { title: bi('اكتبي العنوان'), body: bi('ومصاريف الشحن بتظهر لك فورًا.') },
            { title: bi('نأكد معاكي ونشحن'), body: bi('ونتابع معاكي على واتساب لحد ما يوصل.') },
        ],
        note: bi('الدفع عند الاستلام لكل محافظات مصر'),
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        return (
            <section className="mx-auto max-w-6xl px-5 pt-24">
                <SectionHead center eyebrow={tr(p.eyebrow)} title={tr(p.title)} />
                <ol className="grid gap-px overflow-hidden rounded-[4px] border border-[var(--nx-line-mid)] bg-[var(--nx-line-mid)] md:grid-cols-3">
                    {p.steps.map((s, i) => (
                        <li key={i} className="flex items-center gap-5 bg-[var(--nx-bg)] p-6 md:flex-col md:items-start md:gap-4 md:p-8">
                            <span className="noir-num text-gold-gradient text-[64px] leading-none font-semibold md:text-[88px]">{i + 1}</span>
                            <div>
                                <p className="font-display text-[20px] font-semibold text-[var(--nx-ink)]">{tr(s.title)}</p>
                                <p className="mt-1 text-sm leading-relaxed text-[var(--nx-muted)]">{tr(s.body)}</p>
                            </div>
                        </li>
                    ))}
                </ol>
                {tr(p.note) && <p className="mt-6 text-center text-sm font-semibold text-[var(--nx-gold-soft)]">✦ {tr(p.note)} ✦</p>}
            </section>
        );
    },
};

/* ───────────────────────── exports ───────────────────────── */

export const noirSections: SectionDef[] = [hero, marquee, products, colors, fabric, offers, lookbook, reviews, steps];

export const noirDefaultLayout = (): SectionInstance[] =>
    ['hero', 'marquee', 'products', 'colors', 'fabric', 'offers', 'lookbook', 'reviews', 'steps'].map((name) => ({ id: `noir-${name}`, type: `noir.${name}`, props: {} }));

export function NoirShell({ children }: { children: ReactNode }) {
    return (
        <StoreLayout overlayHeader>
            <Head title="">
                <link rel="preload" as="image" href={media('hero')} />
            </Head>
            {children}
        </StoreLayout>
    );
}
