import { asIds } from '@/content/editor/pickers';
import { useTr } from '@/content/helpers';
import type { Bi, Field } from '@/content/types';
import { bi } from '@/content/types';
import type { HomeProps, PaletteColor } from '@/themes/types';
import type { ProductCardData } from '@/types/store';

/**
 * Shared "which products / colours does this section show" logic for every product grid and colour strip
 * (royal / noir / edition / library), so the editor controls and the storefront behave the same everywhere.
 */

export type ProductSource = 'all' | 'offers' | 'category' | 'picked';

export interface GridSource {
    source: ProductSource;
    category: string;
    /** product ids in the order the owner chose (source = picked) */
    picked: number[];
    /** 0 or blank = no limit */
    limit: number;
    /** text of the "see all" link; empty hides it */
    allText: Bi;
    /** where it goes; empty = automatic (offers page / the category page), none for other sources */
    allHref: string;
}

export const gridDefaults = (): Pick<GridSource, 'picked' | 'allText' | 'allHref'> => ({ picked: [], allText: bi('عرض الكل'), allHref: '' });

const linkFields = [
    { kind: 'text', key: 'allText', label: 'نص رابط «عرض الكل»', hint: 'سيبيه فاضي لو مش عايزة الرابط يظهر' },
    { kind: 'link', key: 'allHref', label: 'رابط «عرض الكل»', hint: 'فاضي = الرابط التلقائي (صفحة العروض أو القسم)' },
] as const satisfies Field[];

const pickedField: Field = { kind: 'products', key: 'picked', label: 'المنتجات (بالترتيب اللي تحبيه)', max: 40, showIf: { key: 'source', value: 'picked' } };
const limitField: Field = { kind: 'number', key: 'limit', label: 'أقصى عدد (0 = الكل)', min: 0, max: 48 };

/** Source select + the controls each source needs + limit + "see all" link. */
export const productSourceFields = (): Field[] => [
    {
        kind: 'select',
        key: 'source',
        label: 'المنتجات',
        options: [
            { value: 'all', label: 'كل المنتجات' },
            { value: 'offers', label: 'العروض بس' },
            { value: 'category', label: 'قسم معيّن' },
            { value: 'picked', label: 'اختاري منتجات بنفسك' },
        ],
    },
    { kind: 'category', key: 'category', label: 'القسم', showIf: { key: 'source', value: 'category' } },
    pickedField,
    limitField,
    ...linkFields,
];

/** Offers blocks: automatic offers or a hand-picked list. */
export const offerSourceFields = (): Field[] => [
    {
        kind: 'select',
        key: 'source',
        label: 'المنتجات',
        options: [
            { value: 'offers', label: 'منتجات العروض (تلقائي)' },
            { value: 'picked', label: 'اختاري منتجات بنفسك' },
        ],
    },
    pickedField,
    { ...limitField, label: 'عدد المنتجات (0 = الكل)' },
    ...linkFields,
];

/** The products to show, in order. Picked ids resolve against the live (active) catalogue, so removed / inactive ones vanish. */
export function resolveProducts(p: Partial<GridSource>, data: HomeProps): ProductCardData[] {
    let list: ProductCardData[];
    if (p.source === 'picked') {
        const byId = new Map(data.products.map((x) => [x.id, x]));
        list = [...new Set(asIds(p.picked))].map((id) => byId.get(id)).filter((x): x is ProductCardData => !!x);
    } else if (p.source === 'offers') list = data.offers;
    else if (p.source === 'category' && p.category) list = data.products.filter((x) => x.category_slug === p.category);
    else list = data.products;
    const n = Number(p.limit);
    return n > 0 ? list.slice(0, Math.floor(n)) : list;
}

/** The "see all" link: the owner's text / target, else today's automatic one (offers → /offers, category → its page). */
export function useAllLink(p: Partial<GridSource>): { href: string; text: string } | undefined {
    const tr = useTr();
    const text = tr(p.allText ?? bi('عرض الكل'));
    const auto = p.source === 'offers' ? route('offers') : p.source === 'category' && p.category ? route('category', p.category) : undefined;
    const href = p.allHref || auto;
    return href && text ? { href, text } : undefined;
}

/* ───────────── colours ───────────── */

export interface ColorSource {
    source: 'auto' | 'picked';
    /** variant ids in the chosen order (source = picked) */
    picked: number[];
    limit: number;
}

export const colorSourceFields = (max?: number): Field[] => [
    {
        kind: 'select',
        key: 'source',
        label: 'الألوان',
        options: [
            { value: 'auto', label: 'تلقائي (ألوان المنتجات)' },
            { value: 'picked', label: 'ألوان أختارها' },
        ],
    },
    { kind: 'colors', key: 'picked', label: 'الألوان (بالترتيب اللي تحبيه)', max: max ?? 40, showIf: { key: 'source', value: 'picked' } },
];

/** Automatic = the store's colour strip; picked = those variants in order (inactive / photo-less ones are skipped). `limit` 0 = all. */
export function resolveColors(p: Partial<ColorSource>, data: HomeProps): PaletteColor[] {
    let list: PaletteColor[];
    if (p.source === 'picked') {
        const byId = new Map((data.paletteAll ?? data.palette).map((c) => [c.variant, c]));
        list = [...new Set(asIds(p.picked))].map((id) => byId.get(id)).filter((c): c is PaletteColor => !!c);
    } else list = data.palette;
    const n = Number(p.limit);
    return n > 0 ? list.slice(0, Math.floor(n)) : list;
}
