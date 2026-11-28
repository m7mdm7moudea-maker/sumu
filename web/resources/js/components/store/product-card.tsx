import { money } from '@/lib/store';
import type { ProductCardData } from '@/types/store';
import { Link } from '@inertiajs/react';
import { ProductVisual } from './product-visual';

export function ColorDots({ colors, max = 6 }: { colors: ProductCardData['colors']; max?: number }) {
    const shown = colors.slice(0, max);
    return (
        <div className="flex items-center gap-1" aria-label={`${colors.length} لون`}>
            {shown.map((c) => (
                <span
                    key={c.name}
                    title={c.name}
                    className="size-3.5 rounded-full ring-1 ring-black/10"
                    style={{ backgroundColor: c.hex ?? '#ccc' }}
                />
            ))}
            {colors.length > max && <span className="text-muted-foreground ms-0.5 text-[11px]">+{colors.length - max}</span>}
        </div>
    );
}

export function ProductCard({ product, eager }: { product: ProductCardData; eager?: boolean }) {
    const kind = product.category === 'فساتين' ? 'dress' : 'khimar';

    return (
        <Link
            href={route('product', product.slug)}
            prefetch
            className="group bg-card block overflow-hidden rounded-2xl ring-1 ring-black/5 transition active:scale-[0.98]"
        >
            <div className="relative aspect-[3/4] overflow-hidden">
                <ProductVisual
                    image={product.image}
                    hex={product.colors[0]?.hex}
                    alt={product.name}
                    kind={kind}
                    eager={eager}
                    className="transition duration-500 group-hover:scale-105"
                />
                {product.is_offer && (
                    <span className="bg-gold-500 absolute top-2 start-2 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white">عرض خاص</span>
                )}
                {!product.available && (
                    <span className="absolute inset-0 grid place-items-center bg-white/60 text-sm font-semibold text-plum-900">نفدت الكمية</span>
                )}
            </div>
            <div className="space-y-1.5 p-3">
                <h3 className="font-sans text-[15px] leading-snug font-semibold text-plum-900">{product.name}</h3>
                <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-bold text-plum-700">{money(product.price)}</span>
                    {product.compare_at_price && (
                        <span className="text-muted-foreground text-xs line-through">{money(product.compare_at_price)}</span>
                    )}
                </div>
                <ColorDots colors={product.colors} />
            </div>
        </Link>
    );
}
