import { ProductCard } from '@/components/store/product-card';
import { ReviewShot } from '@/components/store/review-shot';
import { imgAttrs, linkProps, useTr } from '@/content/helpers';
import type { Bi, SectionDef, SectionInstance } from '@/content/types';
import { bi } from '@/content/types';
import StoreLayout from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import type { StoreShared } from '@/types/store';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Grid2x2, Images, LayoutPanelTop, ListOrdered, Palette, Quote, ShoppingBag, Star, Tag } from 'lucide-react';
import type { ReactNode } from 'react';
import { LOOKS, media } from '../types';

/* ───────────────────────── shared bits ───────────────────────── */

function SectionTitle({ title, hint, href, linkText }: { title: string; hint?: string; href?: string; linkText?: string }) {
    return (
        <div className="mb-8 flex items-end justify-between gap-4">
            <div>
                {hint && <p className="text-gold-600 mb-2 text-[12px] font-normal">{hint}</p>}
                <h2 className="text-plum-900 text-[24px] leading-tight font-medium md:text-[30px]">{title}</h2>
            </div>
            {href && (
                <Link href={href} className="mn-link text-plum-700 inline-flex shrink-0 items-center gap-1.5 text-[13px] font-normal">
                    {linkText} <ArrowLeft className="size-3.5 ltr:rotate-180" strokeWidth={1.5} />
                </Link>
            )}
        </div>
    );
}

const headFields = [
    { kind: 'text', key: 'hint', label: 'العنوان الصغير' },
    { kind: 'text', key: 'title', label: 'العنوان' },
] as const;

/* ───────────────────────── hero ───────────────────────── */

interface HeroProps {
    eyebrow: Bi;
    title: Bi;
    subtitle: Bi;
    image: string;
    imageAlt: Bi;
    cta: Bi;
    ctaHref: string;
}

const hero: SectionDef<HeroProps> = {
    type: 'minimal.hero',
    label: 'الواجهة الرئيسية',
    description: 'صورة وعنوان وزرار في تصميم هادي',
    icon: LayoutPanelTop,
    fields: [
        { kind: 'image', key: 'image', label: 'الصورة', aspect: '4/5' },
        { kind: 'text', key: 'imageAlt', label: 'وصف الصورة (لمحركات البحث)' },
        { kind: 'text', key: 'eyebrow', label: 'العنوان الصغير' },
        { kind: 'text', key: 'title', label: 'العنوان' },
        { kind: 'textarea', key: 'subtitle', label: 'الوصف' },
        { kind: 'text', key: 'cta', label: 'الزرار' },
        { kind: 'link', key: 'ctaHref', label: 'رابط الزرار' },
    ],
    defaults: () => ({
        eyebrow: bi('كوليكشن سُمو الجديد'),
        title: bi('هُويةٌ تسمو بكِ'),
        subtitle: bi('خمارات ونقابات وفساتين بخامات مريحة وقصّات راقية — تتطلب من الموبايل وتوصلك لحد البيت.'),
        image: media('hero'),
        imageAlt: bi('خمار سمو باللون الأسود'),
        cta: bi('تسوّقي الكوليكشن'),
        ctaHref: '#shop',
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const img =
            p.image === media('hero')
                ? { src: media('hero'), srcSet: `${media('hero')} 700w, ${media('hero', 1400)} 1400w`, sizes: '(min-width: 768px) 560px, 92vw' }
                : imgAttrs(p.image, '(min-width: 768px) 560px, 92vw');
        return (
            <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pt-6 md:grid-cols-2 md:gap-16 md:pt-12">
                <div className="mn-fade bg-cream ring-border rounded-[14px] p-2 ring-1">
                    {img.src && <img {...img} alt={tr(p.imageAlt)} fetchPriority="high" className="aspect-[4/5] w-full rounded-[10px] object-cover object-[50%_20%]" />}
                </div>
                <div className="mn-fade text-start">
                    {tr(p.eyebrow) && <p className="text-gold-600 text-[12px] font-normal">{tr(p.eyebrow)}</p>}
                    <h1 className="text-plum-900 mt-4 text-[38px] leading-[1.2] font-medium md:text-[54px]">{tr(p.title)}</h1>
                    {tr(p.subtitle) && <p className="text-plum-600 mt-4 max-w-sm text-[15px] leading-loose font-light">{tr(p.subtitle)}</p>}
                    {tr(p.cta) && (
                        <a {...linkProps(p.ctaHref || '#shop')} className="mn-link text-plum-900 mt-8 inline-flex items-center gap-2 text-[15px] font-normal">
                            {tr(p.cta)} <ArrowLeft className="size-4 ltr:rotate-180" strokeWidth={1.5} />
                        </a>
                    )}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── categories ───────────────────────── */

const categories: SectionDef<{ hint: Bi; title: Bi }> = {
    type: 'minimal.categories',
    label: 'الأقسام',
    description: 'صورة لكل قسم بتتحرك أفقيًا',
    icon: Grid2x2,
    fields: [...headFields],
    defaults: () => ({ hint: bi(''), title: bi('تسوّقي حسب القسم') }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const { t } = useI18n();
        if (data.categories.length === 0) return null;
        return (
            <section className="mx-auto max-w-6xl pt-20">
                <div className="px-5">
                    <SectionTitle title={tr(p.title)} hint={tr(p.hint)} />
                </div>
                <div className="no-scrollbar flex snap-x gap-4 overflow-x-auto px-5 pb-2 md:gap-6">
                    {data.categories.map((c) => (
                        <Link key={c.slug} href={route('category', c.slug)} className="group w-[38%] max-w-[210px] min-w-[132px] shrink-0 snap-start rounded-[10px] md:w-[22%]">
                            <span className="mn-zoom bg-cream block overflow-hidden rounded-[10px]">
                                <img src={c.image ?? media(`cat-${c.slug}`)} alt="" loading="lazy" className="aspect-[3/4.4] w-full object-cover" />
                            </span>
                            <span className="text-plum-900 mt-3 block text-[14px] font-normal">{c.name}</span>
                            <span className="text-plum-500 block text-[11.5px] font-light">{t(':count موديل', { count: c.count })}</span>
                        </Link>
                    ))}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── products ───────────────────────── */

interface ProductsProps {
    hint: Bi;
    title: Bi;
    source: 'all' | 'offers' | 'category';
    category: string;
    limit: number;
}

const products: SectionDef<ProductsProps> = {
    type: 'minimal.products',
    label: 'شبكة منتجات',
    description: 'كل المنتجات أو منتجات قسم معيّن',
    icon: ShoppingBag,
    fields: [
        ...headFields,
        {
            kind: 'select',
            key: 'source',
            label: 'المنتجات',
            options: [
                { value: 'all', label: 'كل المنتجات' },
                { value: 'offers', label: 'العروض بس' },
                { value: 'category', label: 'قسم معيّن' },
            ],
        },
        { kind: 'category', key: 'category', label: 'القسم', hint: 'لو اخترتي "قسم معيّن"' },
        { kind: 'number', key: 'limit', label: 'أقصى عدد (0 = الكل)', min: 0, max: 48 },
    ],
    defaults: () => ({ hint: bi('الأكثر طلبًا'), title: bi('اختيارات سُمو'), source: 'all', category: '', limit: 0 }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        let list = p.source === 'offers' ? data.offers : p.source === 'category' && p.category ? data.products.filter((x) => x.category_slug === p.category) : data.products;
        if (p.limit > 0) list = list.slice(0, p.limit);
        return (
            <section id="shop" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-20">
                <SectionTitle title={tr(p.title)} hint={tr(p.hint)} />
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-8 md:gap-y-14">
                    {list.map((x, i) => (
                        <ProductCard key={x.id} product={x} eager={i < 2} />
                    ))}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── colours ───────────────────────── */

const colors: SectionDef<{ hint: Bi; title: Bi; note: Bi }> = {
    type: 'minimal.colors',
    label: 'شريط الألوان',
    description: 'صورة لكل لون متاح، بتفتح المنتج باللون ده',
    icon: Palette,
    fields: [...headFields, { kind: 'text', key: 'note', label: 'سطر توضيحي' }],
    defaults: () => ({ hint: bi('لونك على ذوقك'), title: bi('كل لون له حكاية'), note: bi('اضغطي على اللون لتشوفي القطعة بيه.') }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        if (data.palette.length === 0) return null;
        return (
            <section id="colors" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-24">
                <SectionTitle title={tr(p.title)} hint={tr(p.hint)} />
                {tr(p.note) && <p className="text-plum-600 -mt-4 mb-8 max-w-sm text-[13px] font-light">{tr(p.note)}</p>}
                <ul className="grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 md:grid-cols-6">
                    {data.palette.map((c) => (
                        <li key={c.color}>
                            <Link href={route('product', { product: c.product, color: c.variant })} className="mn-zoom group flex flex-col items-center rounded-[10px] text-center">
                                <span className="bg-cream ring-border block aspect-square w-full overflow-hidden rounded-full p-1 ring-1">
                                    <img src={c.image} alt={c.color} loading="lazy" className="h-full w-full rounded-full object-cover" />
                                </span>
                                <span className="text-plum-700 mt-2.5 flex items-center gap-1.5 text-[12.5px] font-light">
                                    <span className="ring-plum-300 size-2 rounded-full ring-1" style={{ backgroundColor: c.hex ?? '#ccc' }} aria-hidden />
                                    {c.color}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>
        );
    },
};

/* ───────────────────────── quote ───────────────────────── */

const quote: SectionDef<{ quote: Bi; text: Bi }> = {
    type: 'minimal.quote',
    label: 'جملة البراند',
    description: 'جملة كبيرة وتحتها سطرين عن الخامات',
    icon: Quote,
    fields: [
        { kind: 'text', key: 'quote', label: 'الجملة الكبيرة', hint: 'سيبيها فاضية علشان تظهر جملة المتجر (الشعار) تلقائيًا' },
        { kind: 'textarea', key: 'text', label: 'الوصف' },
    ],
    defaults: () => ({ quote: bi(''), text: bi('بنختار خامات كثيفة ومريحة، ما بتشفّش ولا بتوبّر، علشان القطعة تعيش معاكي سنين وتفضل بنفس شكلها.') }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const { store } = usePage<{ store: StoreShared }>().props;
        return (
            <section className="bg-plum-100/60 mt-24 px-6 py-20 text-center">
                <div className="mx-auto max-w-md">
                    <span className="bg-gold-500 mx-auto block h-px w-10" aria-hidden />
                    <p className="font-display text-plum-900 mt-8 text-[28px] leading-snug font-normal md:text-[34px]">{tr(p.quote) || store.tagline}</p>
                    {tr(p.text) && <p className="text-plum-600 mt-5 text-[14px] leading-loose font-light">{tr(p.text)}</p>}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── offers ───────────────────────── */

const offers: SectionDef<{ hint: Bi; title: Bi; linkText: Bi; limit: number }> = {
    type: 'minimal.offers',
    label: 'العروض',
    description: 'منتجات العروض مع رابط "عرض الكل"',
    icon: Tag,
    fields: [...headFields, { kind: 'text', key: 'linkText', label: 'نص الرابط' }, { kind: 'number', key: 'limit', label: 'عدد المنتجات', min: 1, max: 12 }],
    defaults: () => ({ hint: bi('كميات محدودة'), title: bi('عروض وقطع خاصة'), linkText: bi('عرض الكل'), limit: 4 }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        if (data.offers.length === 0) return null;
        return (
            <section className="mx-auto max-w-6xl px-5 pt-24">
                <SectionTitle title={tr(p.title)} hint={tr(p.hint)} href={route('offers')} linkText={tr(p.linkText)} />
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-8">
                    {data.offers.slice(0, p.limit || 4).map((x) => (
                        <ProductCard key={x.id} product={x} />
                    ))}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── lookbook ───────────────────────── */

interface Look {
    image: string;
    product: string;
    color: string;
}

const lookbook: SectionDef<{ hint: Bi; title: Bi; looks: Look[] }> = {
    type: 'minimal.lookbook',
    label: 'إطلالات سمو',
    description: 'صور إطلالات في عمودين، كل صورة بتفتح المنتج واللون',
    icon: Images,
    fields: [
        ...headFields,
        {
            kind: 'list',
            key: 'looks',
            label: 'الإطلالات',
            itemLabel: 'إطلالة',
            max: 12,
            fields: [
                { kind: 'image', key: 'image', label: 'الصورة', aspect: '3/4' },
                { kind: 'plain', key: 'product', label: 'كود المنتج (slug)', hint: 'مثال: khimar-round' },
                { kind: 'plain', key: 'color', label: 'اسم اللون' },
            ],
            newItem: () => ({ image: '', product: '', color: '' }),
        },
    ],
    defaults: () => ({
        hint: bi('إطلالات حقيقية'),
        title: bi('سُمو في كل مشوار'),
        looks: LOOKS.map((l) => ({ image: media(l.image), product: l.product, color: l.color })),
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const { t } = useI18n();
        const looks = p.looks.filter((l) => l.image);
        if (looks.length === 0) return null;
        const colA = looks.filter((_, i) => i % 2 === 0);
        const colB = looks.filter((_, i) => i % 2 === 1);
        const look = (l: Look, key: number, tall: boolean) => {
            const img = (
                <img
                    {...imgAttrs(l.image, '(min-width: 1024px) 480px, 50vw')}
                    alt={`${t('إطلالة من سمو')} · ${l.color}`}
                    loading="lazy"
                    className={`w-full object-cover ${tall ? 'aspect-[3/4]' : 'aspect-[4/5]'}`}
                />
            );
            const cls = 'mn-zoom bg-cream block overflow-hidden rounded-[10px]';
            return l.product ? (
                <Link key={key} href={route('product', { product: l.product, c: l.color })} className={cls}>
                    {img}
                </Link>
            ) : (
                <div key={key} className={cls}>
                    {img}
                </div>
            );
        };
        return (
            <section className="mx-auto max-w-5xl px-5 pt-24">
                <SectionTitle title={tr(p.title)} hint={tr(p.hint)} />
                <div className="grid grid-cols-2 gap-3 md:gap-6">
                    <div className="flex flex-col gap-3 md:gap-6">{colA.map((l, i) => look(l, i * 2, i % 2 === 0))}</div>
                    <div className="flex flex-col gap-3 pt-12 md:gap-6 md:pt-24">{colB.map((l, i) => look(l, i * 2 + 1, i % 2 === 1))}</div>
                </div>
            </section>
        );
    },
};

/* ───────────────────────── reviews ───────────────────────── */

const reviews: SectionDef<{ hint: Bi; title: Bi }> = {
    type: 'minimal.reviews',
    label: 'رسايل العميلات',
    description: 'صور رسايل العميلات بتتكبّر بالضغط',
    icon: Star,
    fields: [...headFields],
    defaults: () => ({ hint: bi('من رسايلكم'), title: bi('عميلات سُمو بيقولوا') }),
    Component: ({ props: p }) => {
        const tr = useTr();
        return (
            <section className="pt-24">
                <div className="mx-auto max-w-6xl px-5">
                    <SectionTitle title={tr(p.title)} hint={tr(p.hint)} />
                </div>
                <div className="no-scrollbar mx-auto flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                        <div key={n} className="bg-card ring-border w-[76%] shrink-0 snap-center rounded-[12px] p-2 ring-1 sm:w-64">
                            <ReviewShot n={n} className="w-full" imgClassName="rounded-[8px]" />
                        </div>
                    ))}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── steps ───────────────────────── */

interface StepsProps {
    title: Bi;
    steps: { title: Bi; d: Bi }[];
    note: Bi;
}

const steps: SectionDef<StepsProps> = {
    type: 'minimal.steps',
    label: 'طلبك في خطوات',
    description: 'خطوات الطلب وسطر الدفع',
    icon: ListOrdered,
    fields: [
        { kind: 'text', key: 'title', label: 'العنوان' },
        {
            kind: 'list',
            key: 'steps',
            label: 'الخطوات',
            itemLabel: 'خطوة',
            max: 3,
            fields: [
                { kind: 'text', key: 'title', label: 'العنوان' },
                { kind: 'text', key: 'd', label: 'الوصف' },
            ],
            newItem: () => ({ title: bi(''), d: bi('') }),
        },
        { kind: 'text', key: 'note', label: 'السطر الأخير' },
    ],
    defaults: () => ({
        title: bi('طلبك في 3 خطوات'),
        steps: [
            { title: bi('اختاري الموديل واللون'), d: bi('وضيفي أكتر من لون في نفس الطلب.') },
            { title: bi('اكتبي العنوان'), d: bi('ومصاريف الشحن بتظهر لك فورًا.') },
            { title: bi('نأكد معاكي ونشحن'), d: bi('ونتابع معاكي على واتساب لحد ما يوصل.') },
        ],
        note: bi('الدفع عند الاستلام لكل محافظات مصر'),
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        return (
            <section className="mx-auto max-w-3xl px-5 pt-24">
                <h2 className="text-plum-900 mb-10 text-center text-[24px] font-medium">{tr(p.title)}</h2>
                <ol className="grid grid-cols-3 gap-4 text-center">
                    {p.steps.map((s, i) => (
                        <li key={i} className="flex flex-col items-center">
                            <span className="text-gold-600 ring-plum-300 grid size-9 place-items-center rounded-full text-[14px] font-light ring-1">{i + 1}</span>
                            <p className="text-plum-900 mt-4 text-[13px] leading-snug font-normal">{tr(s.title)}</p>
                            <p className="text-plum-600 mt-1.5 text-[11.5px] leading-relaxed font-light">{tr(s.d)}</p>
                        </li>
                    ))}
                </ol>
                {tr(p.note) && <p className="text-plum-600 mt-10 text-center text-[12.5px] font-light">{tr(p.note)}</p>}
            </section>
        );
    },
};

/* ───────────────────────── exports ───────────────────────── */

export const minimalSections: SectionDef[] = [hero, categories, products, colors, quote, offers, lookbook, reviews, steps];

export const minimalDefaultLayout = (): SectionInstance[] =>
    ['hero', 'categories', 'products', 'colors', 'quote', 'offers', 'lookbook', 'reviews', 'steps'].map((name) => ({ id: `minimal-${name}`, type: `minimal.${name}`, props: {} }));

export function MinimalShell({ children }: { children: ReactNode }) {
    return (
        <StoreLayout>
            <Head title="">
                <link rel="preload" as="image" href={media('hero')} />
            </Head>
            {children}
        </StoreLayout>
    );
}
