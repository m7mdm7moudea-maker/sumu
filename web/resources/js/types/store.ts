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
    categories: { slug: string; name: string }[];
}
