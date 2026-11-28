export interface ColorDot {
    name: string;
    hex: string | null;
}

export interface ProductCardData {
    id: number;
    slug: string;
    name: string;
    category: string | null;
    category_slug: string | null;
    price: number;
    /** price 0: shown as "price on request", asked about on WhatsApp, never orderable */
    price_on_request: boolean;
    compare_at_price: number | null;
    is_offer: boolean;
    image: string | null;
    image2: string | null;
    colors: ColorDot[];
    available: boolean;
}

export interface Variant {
    id: number;
    sku: string;
    color: string;
    hex: string | null;
    price: number;
    price_on_request: boolean;
    stock: number | null;
    available: boolean;
}

export interface ProductDetail extends ProductCardData {
    material: string | null;
    description: string | null;
    category_slug: string;
    selected_variant: number | null;
    images: { url: string; thumb: string; variant_id: number | null }[];
    variants: Variant[];
}

export interface BagVariant extends Variant {
    product_name: string;
    product_slug: string;
    image: string | null;
}

export interface Governorate {
    id: number;
    name: string;
    shipping_fee: number;
}

export interface StoreShared {
    name: string;
    tagline: string;
    whatsapp: string | null;
    phone: string | null;
    facebook: string | null;
    instagram: string | null;
    pixel: boolean;
    max_qty: number;
    /** Announcement bar messages in the visitor's language ([] = bar is off). */
    announcement: string[];
    footer: { blurb: string; address: string | null; hours: string | null; email: string | null; copyright: string };
    /** Product page trust badges: [cash on delivery, shipping]. */
    badges: [string, string];
    deposit: { option: string; note: string; amount: number };
    thanks: string;
    /** Editable storefront labels (dashboard: store texts). */
    labels: { offer: string; sold_out: string; price_on_request: string; ask_price: string; ask_price_message: string };
    logos: { header: string; header_white: string; lockup: string; lockup_white: string };
    categories: { slug: string; name: string }[];
    /** published policy pages for the footer */
    pages: { slug: string; title: string }[];
}
