import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ProductCardData, StoreShared } from '@/types/store';
import { Link, usePage } from '@inertiajs/react';
import { ProductVisual } from './product-visual';
import { useTheme } from '@/themes';

/** Price line of a card: the price, or the "price on request" label. */
export function CardPrice({ product, className }: { product: ProductCardData; className?: string }) {
    const { store } = usePage<{ store: StoreShared }>().props;
    const { money } = useI18n();
    if (product.price_on_request) return <span className={cn(className, 'text-[13px] whitespace-nowrap')}>{store.labels.price_on_request}</span>;
    return (
        <span className={className}>
            {money(product.price)}
            {product.compare_at_price && <span className="ms-2 text-xs font-normal text-[var(--nx-muted,var(--color-muted-foreground))] line-through">{money(product.compare_at_price)}</span>}
        </span>
    );
}

export function ColorDots({ colors, max = 5, className }: { colors: ProductCardData['colors']; max?: number; className?: string }) {
    const { t } = useI18n();
    const shown = colors.slice(0, max);
    return (
        <div className={cn('flex items-center', className)} aria-label={t('متاح بـ :count لون', { count: colors.length })}>
            <div className="flex -space-x-1.5 space-x-reverse">
                {shown.map((c) => (
                    <span key={c.name} title={c.name} className="ring-ivory size-4 rounded-full ring-2" style={{ backgroundColor: c.hex ?? '#ccc' }} />
                ))}
            </div>
            {colors.length > max && <span className="text-muted-foreground ms-1.5 text-[11px] font-medium">+{colors.length - max}</span>}
        </div>
    );
}

export function RoyalProductCard({ product, eager, className }: { product: ProductCardData; eager?: boolean; className?: string }) {
    const { t } = useI18n();
    const { store } = usePage<{ store: StoreShared }>().props;
    const kind = product.category_slug === 'dresses' || product.category_slug === 'skirts' ? 'dress' : 'khimar';

    return (
        <Link href={route('product', product.slug)} prefetch className={cn('group block', className)}>
            <div className="bg-cream relative aspect-[4/5] overflow-hidden rounded-[22px]">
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
                    <img
                        src={product.image2}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover:opacity-100"
                    />
                )}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/25 to-transparent" />
                {product.is_offer && (
                    <span className="bg-gold-gradient absolute top-3 start-3 rounded-full px-3 py-1 text-[11px] font-bold text-plum-950 shadow">{store.labels.offer}</span>
                )}
                <span className="absolute bottom-3 start-3 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-plum-900 backdrop-blur">
                    {t(':count لون', { count: product.colors.length })}
                </span>
                {!product.available && (
                    <span className="bg-ivory/70 absolute inset-0 grid place-items-center text-sm font-semibold text-plum-900 backdrop-blur-[2px]">{store.labels.sold_out}</span>
                )}
            </div>
            <div className="px-1 pt-3">
                <h3 className="font-display text-[17px] leading-snug font-semibold text-plum-900">{product.name}</h3>
                <div className="mt-1 flex items-center justify-between gap-2">
                    <CardPrice product={product} className={cn('text-[15px] font-bold text-plum-700', product.price_on_request && 'text-sm font-semibold')} />
                    <ColorDots colors={product.colors} max={4} />
                </div>
            </div>
        </Link>
    );
}

/** Product card of the active theme (falls back to the royal card). */
export function ProductCard(props: { product: ProductCardData; eager?: boolean; className?: string }) {
    const theme = useTheme();
    const Card = theme.ProductCard ?? RoyalProductCard;
    return <Card {...props} />;
}
