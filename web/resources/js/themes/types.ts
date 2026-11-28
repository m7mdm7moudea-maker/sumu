import type { ReviewData } from '@/components/store/review-cards';
import type { ContentProp, SectionDef, SectionInstance } from '@/content/types';
import type { ProductCardData, StoreShared } from '@/types/store';
import type { ComponentType, ReactNode } from 'react';

export type ThemeName = 'royal' | 'edition' | 'noir';

export interface PaletteColor {
    color: string;
    hex: string | null;
    image: string;
    product: string;
    product_name?: string;
    variant: number;
}

export interface PickerProduct {
    id: number;
    slug: string;
    name: string;
    code: string | null;
    image: string | null;
    colors: { id: number; name: string; hex: string | null }[];
}

/** Props the home page receives from StoreController@home (same data for every theme). */
export interface HomeProps {
    categories: { slug: string; name: string; image: string | null; count: number }[];
    offers: ProductCardData[];
    products: ProductCardData[];
    palette: PaletteColor[];
    /** every colour with its own photo, one per variant (pickers + "colours I choose" sections) */
    paletteAll?: PaletteColor[];
    /** product picker data for the visual editor (staff only; null for visitors) */
    picker?: { products: PickerProduct[] } | null;
    /** featured + published customer reviews (dashboard: آراء العميلات) */
    reviews?: ReviewData[];
    /** editable sections (visual editor) */
    content?: ContentProp;
}

export interface ChromeProps {
    store: StoreShared;
    /** Home page puts the header over a full-bleed hero. */
    overlay: boolean;
    /** True once the page has scrolled past the hero (overlay header becomes solid). */
    scrolled: boolean;
    bagCount: number;
}

/**
 * A storefront theme. Colours/fonts/corners come from resources/css/themes/<name>.css
 * (`[data-theme="<name>"]` overrides the brand tokens, so every page restyles).
 * The optional components replace the default (royal) ones for layout differences.
 */
export interface Theme {
    name: ThemeName;
    /** Label shown in the design switcher (Arabic key, translated with t()). */
    label: string;
    /** Short description for the switcher (Arabic key). */
    description: string;
    /** Swatches previewing the palette in the switcher. */
    swatches: string[];
    /** Legacy fixed home page (themes not yet moved to editable sections). */
    Home?: ComponentType<HomeProps>;
    /** Editable home: the theme's own section types (type "<theme>.<name>"), see resources/js/content/types.ts. */
    sections?: SectionDef[];
    /** The theme's built-in section list, shown until the owner publishes changes. */
    defaultLayout?: () => SectionInstance[];
    /** Wraps the sections (StoreLayout with the theme's header mode, preloads…). */
    HomeShell?: ComponentType<{ children: ReactNode }>;
    Header?: ComponentType<ChromeProps>;
    Footer?: ComponentType<ChromeProps>;
    ProductCard?: ComponentType<{ product: ProductCardData; eager?: boolean; className?: string }>;
    /** Extra wrapper class for <main> (e.g. different background). */
    mainClassName?: string;
    /** Render-prop for anything theme-specific appended to the layout. */
    extras?: () => ReactNode;
}

/** Media helper shared by themes: /media/<name>-<w>.webp produced by tools/build-media.js */
export const media = (name: string, w: 500 | 700 | 800 | 1000 | 1400 = 700) => `/media/${name}-${w}.webp`;

/**
 * Lookbook photos mapped to the product + colour they show, so tapping a photo opens that product.
 * (variant ids come from the seeded catalog; colour is matched by name on the server if ids change)
 */
export const LOOKS: { image: string; product: string; color: string }[] = [
    { image: 'look-1', product: 'khimar-round', color: 'بني' },
    { image: 'look-2', product: 'khimar-round', color: 'رصاصي' },
    { image: 'look-3', product: 'khimar-round', color: 'لافندر' },
    { image: 'look-5', product: 'khimar-round', color: 'مينت' },
    { image: 'look-6', product: 'khimar-round', color: 'كافيه' },
    { image: 'look-4', product: 'khimar-triangle', color: 'برجاندي' },
];
