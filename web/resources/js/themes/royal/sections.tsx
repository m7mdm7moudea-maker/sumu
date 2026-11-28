import { reviewSourceField } from '@/content/reviews';
import { colorSourceFields, gridDefaults, offerSourceFields, productSourceFields, resolveColors, resolveProducts, useAllLink, type ColorSource, type GridSource } from '@/content/grid';
import { Highlight, imgAttrs, linkProps, plain, SmartLink, useTr } from '@/content/helpers';
import type { Bi, SectionDef, SectionInstance } from '@/content/types';
import { bi } from '@/content/types';
import { Lightbox } from '@/components/store/lightbox';
import { manualShots, pickReviews, TextReviewCard, type ReviewSource } from '@/components/store/review-cards';
import { ProductCard } from '@/components/store/product-card';
import StoreLayout from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Banknote, Grid2x2, Images, LayoutPanelTop, ListOrdered, MessageCircleHeart, Palette, ShoppingBag, Sparkles, Star, Tag, Truck, Wind } from 'lucide-react';
import { ReactNode, useState } from 'react';
import { LOOKS, media } from '../types';

/* ───────────────────────── shared bits ───────────────────────── */

const categoryImage: Record<string, string> = {
    khimar: media('cat-khimar'),
    niqab: media('cat-niqab'),
    dresses: media('cat-dresses'),
    skirts: media('cat-skirts'),
};

function Eyebrow({ children, light }: { children: ReactNode; light?: boolean }) {
    return (
        <span className={`inline-flex items-center gap-2 text-[12px] font-semibold tracking-wide ${light ? 'text-gold-300' : 'text-gold-600'}`}>
            <span className="h-px w-6 bg-current opacity-60" />
            {children}
        </span>
    );
}

function SectionHead({ eyebrow, title, href, linkText }: { eyebrow: string; title: string; href?: string; linkText?: string }) {
    const { t } = useI18n();
    return (
        <div className="mb-6 flex items-end justify-between gap-4">
            <div>
                {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
                <h2 className="font-display mt-2 text-[28px] leading-tight font-bold text-plum-900">{title}</h2>
            </div>
            {href && (
                <SmartLink href={href} className="inline-flex shrink-0 items-center gap-1 pb-1 text-sm font-semibold text-plum-700">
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
    eyebrow: Bi;
    title: Bi;
    subtitle: Bi;
    image: string;
    imageAlt: Bi;
    cta1: Bi;
    cta1Href: string;
    cta2: Bi;
    cta2Href: string;
    stats: { value: string; label: Bi }[];
}

const hero: SectionDef<HeroProps> = {
    type: 'royal.hero',
    label: 'الواجهة الرئيسية',
    description: 'صورة كبيرة بعنوان وزرارين وأرقام',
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
        {
            kind: 'list',
            key: 'stats',
            label: 'الأرقام',
            itemLabel: 'رقم',
            max: 4,
            hint: 'اكتبي {colors} علشان يظهر عدد الألوان المتاحة تلقائيًا',
            fields: [
                { kind: 'plain', key: 'value', label: 'الرقم' },
                { kind: 'text', key: 'label', label: 'الوصف' },
            ],
            newItem: () => ({ value: '', label: bi('') }),
        },
    ],
    defaults: () => ({
        eyebrow: bi('كوليكشن سُمو الجديد'),
        title: bi('هُويةٌ [تسمو] بكِ'),
        subtitle: bi('خمارات ونقابات وفساتين بخامات مريحة وقصّات راقية — تتطلب من الموبايل وتوصلك لحد البيت.'),
        image: media('hero'),
        imageAlt: bi('خمار سمو باللون الأسود'),
        cta1: bi('تسوّقي الكوليكشن'),
        cta1Href: '#shop',
        cta2: bi('اختاري لونك'),
        cta2Href: '#colors',
        stats: [
            { value: '+{colors}', label: bi('لون متاح') },
            { value: '27', label: bi('محافظة نوصلها') },
            { value: '1.4K', label: bi('متابعة على فيسبوك') },
        ],
    }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const colors = data.products.reduce((s, x) => s + x.colors.length, 0);
        const builtIn = p.image === media('hero');
        const img = builtIn
            ? { src: media('hero'), srcSet: `${media('hero')} 700w, ${media('hero', 1400)} 1400w`, sizes: '(min-width: 768px) 50vw, 100vw' }
            : imgAttrs(p.image, '(min-width: 768px) 50vw, 100vw');
        return (
            <section className="bg-plum-950 relative isolate flex min-h-[100svh] items-end overflow-hidden text-white">
                {img.src && (
                    <img
                        {...img}
                        alt={tr(p.imageAlt)}
                        fetchPriority="high"
                        className="absolute inset-0 -z-10 h-full w-full scale-105 object-cover object-[50%_20%] md:inset-y-0 md:start-auto md:end-0 md:w-1/2 md:scale-100 md:object-[60%_30%]"
                    />
                )}
                <div className="from-plum-950 via-plum-950/55 md:from-plum-950 absolute inset-0 -z-10 bg-gradient-to-t to-transparent md:bg-gradient-to-l md:via-plum-950/40 md:rtl:bg-gradient-to-r" />
                <div className="from-plum-950/50 absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b to-transparent" />

                <div className="mx-auto w-full max-w-6xl px-6 pt-40 pb-14 md:pb-24">
                    <div className="animate-rise max-w-lg">
                        {tr(p.eyebrow) && <Eyebrow light>{tr(p.eyebrow)}</Eyebrow>}
                        <h1 className="font-ruqaa mt-4 text-[56px] leading-[1.05] md:text-[88px]">
                            <Highlight text={tr(p.title)} />
                        </h1>
                        {tr(p.subtitle) && <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-white/80">{tr(p.subtitle)}</p>}
                        <div className="mt-8 flex flex-wrap gap-3">
                            {tr(p.cta1) && (
                                <a
                                    {...linkProps(p.cta1Href || '#shop')}
                                    className="bg-gold-gradient inline-flex h-14 items-center gap-2 rounded-full px-8 text-[16px] font-bold text-plum-950 shadow-[0_12px_32px_-10px_rgba(201,164,92,.7)] transition active:scale-95"
                                >
                                    {tr(p.cta1)} <ArrowLeft className="size-5 ltr:rotate-180" />
                                </a>
                            )}
                            {tr(p.cta2) && (
                                <a {...linkProps(p.cta2Href || '#colors')} className="inline-flex h-14 items-center rounded-full border border-white/30 px-7 text-[15px] font-semibold backdrop-blur-sm transition active:scale-95">
                                    {tr(p.cta2)}
                                </a>
                            )}
                        </div>
                    </div>

                    {p.stats.length > 0 && (
                        <dl className="mt-12 grid gap-2 border-t border-white/15 pt-6 text-center" style={{ gridTemplateColumns: `repeat(${p.stats.length}, minmax(0, 1fr))` }}>
                            {p.stats.map((s, i) => (
                                <div key={i}>
                                    <dt className="font-display text-gold-300 text-2xl font-bold">{s.value.replace('{colors}', String(colors))}</dt>
                                    <dd className="mt-0.5 text-[11px] text-white/60">{tr(s.label)}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── categories ───────────────────────── */

interface CategoriesProps {
    /** auto = every category with products (today's circles); custom = the list below */
    source: 'auto' | 'custom';
    items: { category: string; image: string; label: Bi }[];
    showOffers: boolean;
    offersLabel: Bi;
    /** empty = the offers page */
    offersHref: string;
}

const categories: SectionDef<CategoriesProps> = {
    type: 'royal.categories',
    label: 'دواير الأقسام',
    description: 'الأقسام في دواير زي الستوري',
    icon: Grid2x2,
    fields: [
        {
            kind: 'select',
            key: 'source',
            label: 'الدواير',
            options: [
                { value: 'auto', label: 'كل الأقسام (تلقائي)' },
                { value: 'custom', label: 'أقسام أختارها' },
            ],
        },
        {
            kind: 'list',
            key: 'items',
            label: 'الأقسام (بالترتيب اللي تحبيه)',
            itemLabel: 'قسم',
            max: 12,
            showIf: { key: 'source', value: 'custom' },
            fields: [
                { kind: 'category', key: 'category', label: 'القسم' },
                { kind: 'image', key: 'image', label: 'صورة الدايرة', aspect: '1/1', hint: 'لو فاضية بتظهر صورة القسم' },
                { kind: 'text', key: 'label', label: 'الاسم', hint: 'لو فاضي بيظهر اسم القسم' },
            ],
            newItem: () => ({ category: '', image: '', label: bi('') }),
        },
        { kind: 'toggle', key: 'showOffers', label: 'إظهار دايرة العروض' },
        { kind: 'text', key: 'offersLabel', label: 'اسم دايرة العروض', showIf: { key: 'showOffers', value: true } },
        { kind: 'link', key: 'offersHref', label: 'رابط دايرة العروض', hint: 'فاضي = صفحة العروض', showIf: { key: 'showOffers', value: true } },
    ],
    defaults: () => ({ source: 'auto', items: [], showOffers: true, offersLabel: bi('العروض'), offersHref: '' }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const circles =
            p.source === 'custom'
                ? p.items.flatMap((it) => {
                      const c = data.categories.find((x) => x.slug === it.category);
                      return c ? [{ slug: c.slug, name: tr(it.label) || c.name, image: it.image || (c.image ?? categoryImage[c.slug]) }] : [];
                  })
                : data.categories.map((c) => ({ slug: c.slug, name: c.name, image: c.image ?? categoryImage[c.slug] }));
        return (
            <section className="mx-auto max-w-6xl pt-10">
                <div className="no-scrollbar flex snap-x gap-5 overflow-x-auto px-6 pb-2">
                    {circles.map((c) => (
                        <Link key={c.slug} href={route('category', c.slug)} className="flex w-[84px] shrink-0 snap-start flex-col items-center text-center">
                            <span className="from-gold-300 via-gold-500 to-plum-500 rounded-full bg-gradient-to-tr p-[2.5px]">
                                <span className="bg-ivory block rounded-full p-[3px]">
                                    <img src={c.image} alt={c.name} loading="lazy" className="size-[72px] rounded-full object-cover" />
                                </span>
                            </span>
                            <span className="mt-2 text-[14px] font-semibold text-plum-900">{c.name}</span>
                        </Link>
                    ))}
                    {p.showOffers && (
                        <SmartLink href={p.offersHref || route('offers')} className="flex w-[84px] shrink-0 snap-start flex-col items-center text-center">
                            <span className="bg-plum-900 grid size-[82px] place-items-center rounded-full">
                                <Sparkles className="text-gold-300 size-7" />
                            </span>
                            <span className="mt-2 text-[14px] font-semibold text-plum-900">{tr(p.offersLabel)}</span>
                        </SmartLink>
                    )}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── products ───────────────────────── */

interface ProductsProps extends GridSource {
    eyebrow: Bi;
    title: Bi;
    /** in-page link target, e.g. "shop" for #shop */
    anchor: string;
}

const products: SectionDef<ProductsProps> = {
    type: 'royal.products',
    label: 'شبكة منتجات',
    description: 'كل المنتجات أو منتجات قسم معيّن أو منتجات تختاريها',
    icon: ShoppingBag,
    fields: [
        ...headFields,
        ...productSourceFields(),
        { kind: 'plain', key: 'anchor', label: 'اسم الرابط الداخلي', hint: 'علشان زرار يودّي للقسم ده (مثلًا shop يتفتح بـ #shop). سيبيه زي ما هو لو مش متأكدة.' },
    ],
    defaults: () => ({ eyebrow: bi('الأكثر طلبًا'), title: bi('اختيارات سُمو'), source: 'all', category: '', limit: 0, anchor: 'shop', ...gridDefaults() }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const list = resolveProducts(p, data);
        const all = useAllLink(p);
        if (list.length === 0) return null;
        return (
            <section id={p.anchor || undefined} className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-12">
                <SectionHead eyebrow={tr(p.eyebrow)} title={tr(p.title)} href={all?.href} linkText={all?.text} />
                <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4 md:gap-x-6">
                    {list.map((x, i) => (
                        <ProductCard key={x.id} product={x} eager={i < 2} />
                    ))}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── colours ───────────────────────── */

const colors: SectionDef<ColorSource & { eyebrow: Bi; title: Bi }> = {
    type: 'royal.colors',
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
            <section id="colors" className="scroll-mt-20 pt-16">
                <div className="mx-auto max-w-6xl px-5">
                    <SectionHead eyebrow={tr(p.eyebrow)} title={tr(p.title)} />
                </div>
                <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2">
                    {palette.map((c) => (
                        <Link key={c.variant} href={route('product', { product: c.product, color: c.variant })} className="group relative w-[42%] shrink-0 snap-start overflow-hidden rounded-[22px] sm:w-56">
                            <img src={c.image} alt={c.color} loading="lazy" className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                            <span className="absolute inset-x-3 bottom-3 flex items-center gap-2 text-[15px] font-semibold text-white">
                                <span className="size-4 rounded-full ring-2 ring-white/80" style={{ backgroundColor: c.hex ?? '#ccc' }} />
                                {c.color}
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
    type: 'royal.fabric',
    label: 'حكاية الخامة',
    description: 'صورة وكلام ومميزات في كارت بنفسجي',
    icon: Wind,
    fields: [
        { kind: 'image', key: 'image', label: 'الصورة', aspect: '4/3' },
        { kind: 'text', key: 'imageAlt', label: 'وصف الصورة (لمحركات البحث)', hint: 'لو فاضي بيستخدم العنوان' },
        { kind: 'text', key: 'eyebrow', label: 'العنوان الصغير' },
        { kind: 'text', key: 'title', label: 'العنوان', hint: 'الكلمة الدهبي بين [ ]' },
        { kind: 'textarea', key: 'body', label: 'الكلام' },
        { kind: 'list', key: 'features', label: 'المميزات', itemLabel: 'ميزة', max: 8, fields: [{ kind: 'text', key: 'text', label: 'الميزة' }], newItem: () => ({ text: bi('') }) },
    ],
    defaults: () => ({
        image: media('fabric'),
        imageAlt: bi(''),
        eyebrow: bi('ليه سُمو؟'),
        title: bi('السر في [الخامة]'),
        body: bi('بنختار خامات كثيفة ومريحة، ما بتشفّش ولا بتوبّر، علشان القطعة تعيش معاكي سنين وتفضل بنفس شكلها.'),
        features: ['خامة كثيفة مش شفافة', 'مقاومة للوبر', 'ألوان ثابتة مع الغسيل', 'قصّات بطبقات أنيقة'].map((f) => ({ text: bi(f) })),
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        return (
            <section className="mx-auto max-w-6xl px-5 pt-16">
                <div className="bg-plum-900 relative grid overflow-hidden rounded-[28px] text-white md:grid-cols-2">
                    {p.image && <img {...imgAttrs(p.image, '(min-width: 768px) 50vw, 100vw')} alt={tr(p.imageAlt) || plain(tr(p.title))} loading="lazy" className="h-72 w-full object-cover md:h-full" />}
                    <div className="relative p-7 md:p-12">
                        <img src="/media/logo-gold.png" alt="" className="absolute -top-6 end-4 h-32 opacity-10" />
                        {tr(p.eyebrow) && <Eyebrow light>{tr(p.eyebrow)}</Eyebrow>}
                        <h2 className="font-ruqaa mt-3 text-[40px] leading-tight">
                            <Highlight text={tr(p.title)} />
                        </h2>
                        {tr(p.body) && <p className="mt-3 leading-relaxed text-white/75">{tr(p.body)}</p>}
                        {p.features.length > 0 && (
                            <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">
                                {p.features.map((f, i) => (
                                    <li key={i} className="flex items-center gap-2">
                                        <span className="bg-gold-400 size-1.5 rounded-full" />
                                        {tr(f.text)}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </section>
        );
    },
};

/* ───────────────────────── offers (kept as its own block for the default page) ───────────────────────── */

const offers: SectionDef<GridSource & { eyebrow: Bi; title: Bi }> = {
    type: 'royal.offers',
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
            <section className="mx-auto max-w-6xl px-5 pt-16">
                <SectionHead eyebrow={tr(p.eyebrow)} title={tr(p.title)} href={all?.href} linkText={all?.text} />
                <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4">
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
    type: 'royal.lookbook',
    label: 'الإطلالات',
    description: 'صور إطلالات كل واحدة بتفتح المنتج',
    icon: Images,
    fields: [
        ...headFields,
        { kind: 'text', key: 'badge', label: 'كلمة على الصورة' },
        { kind: 'text', key: 'alt', label: 'وصف الصور (لمحركات البحث)', hint: 'لو فاضي بيستخدم العنوان' },
        {
            kind: 'list',
            key: 'items',
            label: 'الصور',
            itemLabel: 'صورة',
            max: 12,
            fields: [
                { kind: 'image', key: 'image', label: 'الصورة', aspect: '1/1' },
                { kind: 'link', key: 'href', label: 'بتفتح إيه؟' },
                { kind: 'text', key: 'alt', label: 'وصف الصورة دي', hint: 'اختياري' },
            ],
            newItem: () => ({ image: '', href: '', alt: bi('') }),
        },
    ],
    defaults: () => ({
        eyebrow: bi('إطلالات حقيقية'),
        title: bi('سُمو في كل مشوار'),
        badge: bi('شوفي المنتج'),
        alt: bi(''),
        items: LOOKS.map((l) => ({ image: media(l.image), href: route('product', { product: l.product, c: l.color }, false), alt: bi('') })),
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const items = p.items.filter((x) => x.image);
        if (items.length === 0) return null;
        return (
            <section className="mx-auto max-w-6xl px-5 pt-16">
                <SectionHead eyebrow={tr(p.eyebrow)} title={tr(p.title)} />
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {items.map((l, i) => {
                        const inner = (
                            <>
                                <img {...imgAttrs(l.image, '(min-width: 768px) 33vw, 50vw')} alt={tr(l.alt) || tr(p.alt) || tr(p.title)} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                                {l.href && tr(p.badge) && (
                                    <span className="absolute start-2 bottom-2 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-plum-900 opacity-90 backdrop-blur">{tr(p.badge)}</span>
                                )}
                            </>
                        );
                        const cls = `group relative overflow-hidden rounded-[20px] ${i % 3 === 0 ? 'row-span-2 min-h-72' : 'aspect-square'}`;
                        return l.href ? (
                            <a key={i} {...linkProps(l.href)} className={cls}>
                                {inner}
                            </a>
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
    type: 'royal.reviews',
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
            <section className="bg-cream mt-16 py-14">
                <div className="mx-auto max-w-6xl px-5">
                    <SectionHead eyebrow={tr(p.eyebrow)} title={tr(p.title)} />
                </div>
                <div className="no-scrollbar flex snap-x snap-mandatory items-center gap-4 overflow-x-auto px-5 pt-1 pb-6">
                    {items.map((r) =>
                        r.kind === 'screenshot' && r.image ? (
                            <button type="button" key={r.id} onClick={() => setOpen(shots.indexOf(r))} className="w-[72%] shrink-0 cursor-zoom-in snap-center sm:w-72" aria-label={t('تكبير الصورة')}>
                                <img {...imgAttrs(r.image, '(min-width: 640px) 18rem, 72vw')} alt={alt} loading="lazy" className="w-full rounded-[22px] shadow-[0_20px_40px_-24px_rgba(42,14,49,.5)]" />
                            </button>
                        ) : r.kind === 'text' ? (
                            <TextReviewCard key={r.id} review={r} look="royal" className="w-[78%] shrink-0 snap-center sm:w-80" />
                        ) : null,
                    )}
                </div>
                <Lightbox images={shots.map((x) => ({ url: x.image!, alt }))} index={open} onClose={() => setOpen(null)} />
            </section>
        );
    },
};

/* ───────────────────────── how it works ───────────────────────── */

interface StepsProps {
    eyebrow: Bi;
    title: Bi;
    steps: { title: Bi; body: Bi }[];
    note: Bi;
}

const STEP_ICONS = [Sparkles, Truck, MessageCircleHeart, Banknote];

const steps: SectionDef<StepsProps> = {
    type: 'royal.steps',
    label: 'خطوات الطلب',
    description: 'إزاي تطلبي في خطوات بسيطة',
    icon: ListOrdered,
    fields: [
        ...headFields,
        {
            kind: 'list',
            key: 'steps',
            label: 'الخطوات',
            itemLabel: 'خطوة',
            max: 4,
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
            <section className="mx-auto max-w-6xl px-5 pt-16">
                <div className="text-center">
                    {tr(p.eyebrow) && <Eyebrow>{tr(p.eyebrow)}</Eyebrow>}
                    <h2 className="font-display mt-2 text-[28px] font-bold text-plum-900">{tr(p.title)}</h2>
                </div>
                <ol className="mt-8 grid gap-4 sm:grid-cols-3">
                    {p.steps.map((s, i) => {
                        const Icon = STEP_ICONS[i % STEP_ICONS.length];
                        return (
                            <li key={i} className="bg-card relative flex items-start gap-4 rounded-[22px] p-5 ring-1 ring-black/5">
                                <span className="font-ruqaa text-gold-500/25 absolute end-4 top-1 text-6xl">{i + 1}</span>
                                <span className="bg-plum-900 text-gold-300 grid size-12 shrink-0 place-items-center rounded-2xl">
                                    <Icon className="size-5" />
                                </span>
                                <div>
                                    <p className="font-semibold text-plum-900">{tr(s.title)}</p>
                                    <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{tr(s.body)}</p>
                                </div>
                            </li>
                        );
                    })}
                </ol>
                {tr(p.note) && (
                    <div className="bg-gold-100/70 mt-4 flex items-center justify-center gap-2 rounded-2xl p-4 text-sm font-semibold text-plum-900">
                        <Banknote className="text-gold-600 size-5" /> {tr(p.note)}
                    </div>
                )}
            </section>
        );
    },
};

/* ───────────────────────── exports ───────────────────────── */

export const royalSections: SectionDef[] = [hero, categories, products, colors, fabric, offers, lookbook, reviews, steps];

export const royalDefaultLayout = (): SectionInstance[] =>
    ['hero', 'categories', 'products', 'colors', 'fabric', 'offers', 'lookbook', 'reviews', 'steps'].map((name) => ({ id: `royal-${name}`, type: `royal.${name}`, props: {} }));

export function RoyalShell({ children }: { children: ReactNode }) {
    return (
        <StoreLayout overlayHeader>
            <Head title="">
                <link rel="preload" as="image" href={media('hero')} />
            </Head>
            {children}
        </StoreLayout>
    );
}
