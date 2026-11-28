import { ColorDots } from '@/components/store/product-card';
import { ProductVisual } from '@/components/store/product-visual';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ProductCardData } from '@/types/store';
import { Link } from '@inertiajs/react';

/** Quiet card: image, name, small price, tiny colour dots. */
export default function MinimalProductCard({ product, eager, className }: { product: ProductCardData; eager?: boolean; className?: string }) {
    const { t, money } = useI18n();
    const kind = product.category_slug === 'dresses' || product.category_slug === 'skirts' ? 'dress' : 'khimar';

    return (
        <Link href={route('product', product.slug)} prefetch className={cn('group block rounded-[10px]', className)}>
            <div className="mn-zoom bg-cream relative aspect-[4/5] overflow-hidden rounded-[10px]">
                <ProductVisual image={product.image} hex={product.colors[0]?.hex} alt={product.name} kind={kind}
                    category={product.category_slug} eager={eager} />
                {product.image2 && (
                    <img src={product.image2} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-1000 group-hover:opacity-100" />
                )}
                {product.is_offer && (
                    <span className="bg-ivory/90 text-gold-600 absolute start-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-normal">{t('عرض خاص')}</span>
                )}
                {!product.available && (
                    <span className="bg-ivory/70 text-plum-900 absolute inset-0 grid place-items-center text-[13px] font-normal">{t('نفدت الكمية')}</span>
                )}
            </div>
            <div className="px-0.5 pt-3">
                <h3 className="text-plum-900 text-[14.5px] leading-snug font-normal">{product.name}</h3>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="text-plum-600 text-[12.5px] font-light">
                        {money(product.price)}
                        {product.compare_at_price && <span className="text-plum-500 ms-2 text-[11px] line-through">{money(product.compare_at_price)}</span>}
                    </span>
                    <ColorDots colors={product.colors} max={4} className="[&>div]:gap-1 [&>div]:space-x-0 [&_span.rounded-full]:size-2.5 [&_span.rounded-full]:ring-1" />
                </div>
            </div>
        </Link>
    );
}
