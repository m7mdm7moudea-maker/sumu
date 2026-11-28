import { CardPrice, ColorDots } from '@/components/store/product-card';
import { ProductVisual } from '@/components/store/product-visual';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ProductCardData } from '@/types/store';
import type { StoreShared } from '@/types/store';
import { Link, usePage } from '@inertiajs/react';

/** Dark card: image on charcoal, gold hairline on hover/focus, ivory name, gold price. */
export function NoirProductCard({ product, eager, className }: { product: ProductCardData; eager?: boolean; className?: string }) {
    const { t } = useI18n();
    const { store } = usePage<{ store: StoreShared }>().props;
    const kind = product.category_slug === 'dresses' || product.category_slug === 'skirts' ? 'dress' : 'khimar';

    return (
        <Link href={route('product', product.slug)} prefetch className={cn('group block outline-none', className)}>
            <div className="bg-card relative aspect-[4/5] overflow-hidden rounded-[4px] ring-1 ring-[var(--nx-line-faint)] transition group-hover:ring-[var(--nx-gold)] group-focus-visible:ring-2 group-focus-visible:ring-[var(--nx-gold)]">
                <ProductVisual
                    image={product.image}
                    hex={product.colors[0]?.hex}
                    alt={product.name}
                    kind={kind}
                    category={product.category_slug}
                    eager={eager}
                    className="transition duration-700 ease-out group-hover:scale-[1.04]"
                />
                {product.image2 && (
                    <img src={product.image2} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover:opacity-100" />
                )}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#1A0A21]/70 to-transparent" />
                {product.is_offer && (
                    <span className="bg-gold-gradient absolute top-2.5 start-2.5 rounded-[2px] px-2.5 py-1 text-[11px] font-bold text-[#1A0A21]">{store.labels.offer}</span>
                )}
                <span className="absolute bottom-2.5 start-2.5 rounded-[2px] bg-[#1A0A21]/70 px-2 py-1 text-[11px] font-medium text-[#E8D3A6] backdrop-blur">
                    {t(':count لون', { count: product.colors.length })}
                </span>
                {!product.available && <span className="absolute inset-0 grid place-items-center bg-[#1A0A21]/65 text-sm font-semibold text-[#F5F1E8]">{store.labels.sold_out}</span>}
            </div>
            <div className="pt-3">
                <h3 className="font-display text-[16px] leading-snug font-semibold text-[var(--nx-ink)] md:text-[18px]">{product.name}</h3>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                    <CardPrice
                        product={product}
                        className={cn('text-[15px] font-semibold text-[var(--nx-price)] [font-variant-numeric:lining-nums]', product.price_on_request && 'text-sm')}
                    />
                    <ColorDots colors={product.colors} max={4} />
                </div>
            </div>
        </Link>
    );
}
