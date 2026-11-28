import { useTr } from '@/content/helpers';
import type { Bi, SectionDef, SectionInstance, SectionProps } from '@/content/types';
import { bi } from '@/content/types';
import StoreLayout from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import type { ProductCardData } from '@/types/store';
import { Head, Link } from '@inertiajs/react';
import { Grid2x2, Images, LayoutPanelTop, Palette, ShoppingBag, Sparkles, Tag } from 'lucide-react';
import { LOOKS, media } from '../types';
import EditorialProductCard from './card';
import { Banner, TextLink } from './parts';

/* ───────────────────────── shared bits ───────────────────────── */

const POSITIONS = [
    { value: '50% 0%', label: 'أعلى' },
    { value: '50% 20%', label: 'أعلى شوية' },
    { value: '50% 30%', label: 'الوضع العادي' },
    { value: '50% 50%', label: 'النص' },
    { value: '50% 80%', label: 'أسفل' },
];

const catHref = (slug?: string) => (slug ? route('category', slug) : route('offers'));

function ProductRow({ id, title, products, href, eagerCount = 0 }: { id?: string; title: string; products: ProductCardData[]; href?: string; eagerCount?: number }) {
    const { t } = useI18n();
    if (products.length === 0) return null;
    return (
        <section id={id || undefined} className="relative scroll-mt-14 bg-white pt-5 pb-14">
            <div className="flex items-baseline justify-between gap-4 px-4 pb-4 md:px-6">
                <h2 className="ed-label">{title}</h2>
                {href && (
                    <TextLink href={href} className="text-black/70">
                        {t('عرض الكل')}
                    </TextLink>
                )}
            </div>
            <div className="grid grid-cols-2 gap-x-[3px] gap-y-9 md:grid-cols-4">
                {products.map((p, i) => (
                    <EditorialProductCard key={p.id} product={p} eager={i < eagerCount} />
                ))}
            </div>
        </section>
    );
}

/* ───────────────────────── hero banner ───────────────────────── */

interface BannerProps {
    image: string;
    imageAlt: Bi;
    title: Bi;
    text: Bi;
    cta: Bi;
    ctaHref: string;
    position: string;
}

const bannerFields = (withHref = true): SectionDef['fields'] => [
    { kind: 'image', key: 'image', label: 'الصورة', aspect: '4/5' },
    { kind: 'text', key: 'imageAlt', label: 'وصف الصورة (لمحركات البحث)' },
    { kind: 'select', key: 'position', label: 'مكان تركيز الصورة', options: POSITIONS },
    { kind: 'text', key: 'title', label: 'العنوان' },
    { kind: 'text', key: 'text', label: 'الوصف' },
    { kind: 'text', key: 'cta', label: 'نص الزرار' },
    ...(withHref ? ([{ kind: 'link', key: 'ctaHref', label: 'رابط الزرار' }] as SectionDef['fields']) : []),
];

const hero: SectionDef<BannerProps> = {
    type: 'editorial.hero',
    label: 'الواجهة الرئيسية',
    description: 'صورة كبيرة بإطار وعنوان وزرار',
    icon: LayoutPanelTop,
    fields: bannerFields(),
    defaults: () => ({
        image: media('hero'),
        imageAlt: bi('خمار سمو باللون الأسود'),
        position: '50% 20%',
        title: bi('كوليكشن سُمو الجديد'),
        text: bi('خمارات ونقابات وفساتين بقصّات راقية'),
        cta: bi('تسوّقي'),
        ctaHref: '#shop',
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        return <Banner image={p.image} alt={tr(p.imageAlt)} title={tr(p.title)} text={tr(p.text) || undefined} href={p.ctaHref || '#shop'} cta={tr(p.cta)} eager position={p.position} />;
    },
};

/* ───────────────────────── products rows ───────────────────────── */

interface PicksProps {
    title: Bi;
    category: string;
    limit: number;
    anchor: string;
}

const picks: SectionDef<PicksProps> = {
    type: 'editorial.picks',
    label: 'اختيارات المنتجات',
    description: 'صف منتجات بعنوان ورابط عرض الكل',
    icon: ShoppingBag,
    fields: [
        { kind: 'text', key: 'title', label: 'العنوان' },
        { kind: 'category', key: 'category', label: 'القسم', hint: 'سيبيه فاضي لعرض كل المنتجات' },
        { kind: 'number', key: 'limit', label: 'عدد المنتجات', min: 2, max: 12 },
        { kind: 'plain', key: 'anchor', label: 'اسم الرابط الداخلي', hint: 'للزراير اللي بتودّي لهنا، مثلًا shop' },
    ],
    defaults: () => ({ title: bi('اختيارات سُمو'), category: '', limit: 4, anchor: 'shop' }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const list = p.category ? data.products.filter((x) => x.category_slug === p.category) : data.products;
        return <ProductRow id={p.anchor} title={tr(p.title)} products={list.slice(0, p.limit || 4)} href={catHref(p.category || data.categories[0]?.slug)} eagerCount={2} />;
    },
};

interface MoreProps {
    title: Bi;
    altTitle: Bi;
    limit: number;
}

const more: SectionDef<MoreProps> = {
    type: 'editorial.more',
    label: 'العروض والأكثر طلبًا',
    description: 'صف عروض، ولو مفيش عروض بيعرض الأكثر طلبًا',
    icon: Tag,
    fields: [
        { kind: 'text', key: 'title', label: 'عنوان العروض' },
        { kind: 'text', key: 'altTitle', label: 'العنوان لو مفيش عروض', hint: 'بيظهر مع الأكثر طلبًا' },
        { kind: 'number', key: 'limit', label: 'عدد المنتجات', min: 2, max: 12 },
    ],
    defaults: () => ({ title: bi('عروض وقطع خاصة'), altTitle: bi('الأكثر طلبًا'), limit: 4 }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const n = p.limit || 4;
        const hasOffers = data.offers.length >= 2;
        return <ProductRow title={tr(hasOffers ? p.title : p.altTitle)} products={hasOffers ? data.offers.slice(0, n) : [...data.products].reverse().slice(0, n)} href={hasOffers ? route('offers') : undefined} />;
    },
};

/* ───────────────────────── category banner ───────────────────────── */

interface CategoryBannerProps {
    category: string;
    image: string;
    position: string;
    cta: Bi;
}

const categoryBanner: SectionDef<CategoryBannerProps> = {
    type: 'editorial.category',
    label: 'بانر قسم',
    description: 'صورة بإطار باسم القسم وعدد موديلاته',
    icon: Grid2x2,
    fields: [
        { kind: 'category', key: 'category', label: 'القسم', hint: 'سيبيه فاضي لأول قسم' },
        { kind: 'image', key: 'image', label: 'الصورة', aspect: '4/5' },
        { kind: 'select', key: 'position', label: 'مكان تركيز الصورة', options: POSITIONS },
        { kind: 'text', key: 'cta', label: 'نص الزرار' },
    ],
    defaults: () => ({ category: '', image: media('cat-khimar'), position: '50% 30%', cta: bi('تسوّقي') }),
    Component: ({ props: p, data }) => {
        const { t } = useI18n();
        const tr = useTr();
        const c = data.categories.find((x) => x.slug === p.category) ?? data.categories[0];
        if (!c) return null;
        return <Banner image={p.image} alt={c.name} title={c.name} text={t(':count موديل', { count: c.count })} href={catHref(c.slug)} cta={tr(p.cta)} position={p.position} />;
    },
};

/* ───────────────────────── fabric / free banner ───────────────────────── */

const fabric: SectionDef<BannerProps> = {
    type: 'editorial.fabric',
    label: 'بانر الخامة',
    description: 'صورة بإطار وعنوان ووصف وزرار',
    icon: Sparkles,
    fields: bannerFields(),
    defaults: () => ({
        image: media('fabric'),
        imageAlt: bi('خامة شيفون سمو'),
        position: '50% 30%',
        title: bi('خامات تدوم'),
        text: bi('كثيفة ومريحة وألوانها ثابتة مع الغسيل'),
        cta: bi('تسوّقي'),
        ctaHref: '',
    }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const second = data.categories[1] ?? data.categories[0];
        return <Banner image={p.image} alt={tr(p.imageAlt)} title={tr(p.title)} text={tr(p.text) || undefined} href={p.ctaHref || catHref(second?.slug)} cta={tr(p.cta)} position={p.position} />;
    },
};

/* ───────────────────────── looks ───────────────────────── */

interface LooksProps {
    cta: Bi;
    items: { image: string; imageAlt: Bi; title: Bi; product: string; color: string }[];
}

const looks: SectionDef<LooksProps> = {
    type: 'editorial.looks',
    label: 'الإطلالات',
    description: 'صور إطلالات بإطار، كل صورة بتفتح منتجها',
    icon: Images,
    fields: [
        { kind: 'text', key: 'cta', label: 'نص الزرار' },
        {
            kind: 'list',
            key: 'items',
            label: 'الإطلالات',
            itemLabel: 'إطلالة',
            max: 12,
            fields: [
                { kind: 'image', key: 'image', label: 'الصورة', aspect: '4/5' },
                { kind: 'text', key: 'imageAlt', label: 'وصف الصورة (لمحركات البحث)' },
                { kind: 'text', key: 'title', label: 'العنوان' },
                { kind: 'plain', key: 'product', label: 'كود المنتج', hint: 'الاسم الإنجليزي في رابط المنتج، مثلًا khimar-round' },
                { kind: 'plain', key: 'color', label: 'اللون' },
            ],
            newItem: () => ({ image: media('look-1'), imageAlt: bi('إطلالة من سمو'), title: bi('إطلالة من سمو'), product: LOOKS[0].product, color: LOOKS[0].color }),
        },
    ],
    defaults: () => ({
        cta: bi('شوفي المنتج'),
        items: [LOOKS[0], LOOKS[5], LOOKS[2]].map((l, i) => ({
            image: media(l.image),
            imageAlt: bi('إطلالة من سمو'),
            title: bi(i === 0 ? 'سُمو في كل مشوار' : 'إطلالة من سمو'),
            product: l.product,
            color: l.color,
        })),
    }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        return (
            <>
                {p.items.map((l, i) => (
                    <Banner
                        key={`${l.image}-${i}`}
                        image={l.image}
                        alt={tr(l.imageAlt)}
                        title={tr(l.title)}
                        text={data.products.find((x) => x.slug === l.product)?.name}
                        href={route('product', { product: l.product, c: l.color })}
                        cta={tr(p.cta)}
                    />
                ))}
            </>
        );
    },
};

/* ───────────────────────── palette ───────────────────────── */

interface PaletteProps {
    title: Bi;
}

const palette: SectionDef<PaletteProps> = {
    type: 'editorial.palette',
    label: 'ألوان سمو',
    description: 'شبكة الألوان المتاحة، كل لون بيفتح منتجه',
    icon: Palette,
    fields: [{ kind: 'text', key: 'title', label: 'العنوان' }],
    defaults: () => ({ title: bi('كل لون له حكاية') }),
    Component: ({ props: p, data }: SectionProps<PaletteProps>) => {
        const tr = useTr();
        if (data.palette.length === 0) return null;
        return (
            <section className="relative bg-white pt-5 pb-14">
                <div className="px-4 pb-4 md:px-6">
                    <h2 className="ed-label">{tr(p.title)}</h2>
                </div>
                <div className="grid grid-cols-3 gap-[3px] md:grid-cols-6">
                    {data.palette.map((c) => (
                        <Link key={c.color} href={route('product', { product: c.product, color: c.variant })} className="group block">
                            <div className="aspect-[4/5] overflow-hidden bg-[#f3f3f3]">
                                <img src={c.image} alt={c.color} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]" />
                            </div>
                            <span className="flex items-center gap-1.5 px-2 pt-2">
                                <span className="size-2.5 shrink-0 border border-black/20" style={{ backgroundColor: c.hex ?? '#ccc' }} />
                                <span className="ed-name truncate">{c.color}</span>
                            </span>
                        </Link>
                    ))}
                </div>
            </section>
        );
    },
};

/* ───────────────────────── registry ───────────────────────── */

export const editorialSections: SectionDef[] = [hero, picks, categoryBanner, fabric, more, looks, palette];

export const editorialDefaultLayout = (): SectionInstance[] =>
    ['hero', 'picks', 'category', 'fabric', 'more', 'looks', 'palette'].map((name) => ({ id: `editorial-${name}`, type: `editorial.${name}`, props: {} }));

export function EditorialShell({ children }: { children: React.ReactNode }) {
    return (
        <StoreLayout>
            <Head title="">
                <link rel="preload" as="image" href={media('hero', 700)} />
            </Head>
            {children}
        </StoreLayout>
    );
}
