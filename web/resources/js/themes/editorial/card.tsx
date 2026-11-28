import { ProductVisual } from '@/components/store/product-visual';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ProductCardData } from '@/types/store';
import { Link } from '@inertiajs/react';

/** Editorial product card: edge-to-edge 4:5 image, one line "NAME … price", tiny square colour chips. */
export default function EditorialProductCard({ product, eager, className }: { product: ProductCardData; eager?: boolean; className?: string }) {
    const { t, money } = useI18n();
    const kind = product.category_slug === 'dresses' || product.category_slug === 'skirts' ? 'dress' : 'khimar';

    return (
        <Link href={route('product', product.slug)} prefetch className={cn('group block', className)}>
            <div className="relative aspect-[4/5] overflow-hidden bg-[#f3f3f3]">
                <ProductVisual image={product.image} hex={product.colors[0]?.hex} alt={product.name} kind={kind}
                    category={product.category_slug} eager={eager} className="transition duration-700 ease-out group-hover:scale-[1.02]" />
                {product.image2 && (
                    <img src={product.image2} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100" />
                )}
                {product.is_offer && <span className="ed-label absolute top-2 start-2 bg-plum-700 px-2 py-1 text-white">{t('عرض خاص')}</span>}
                {!product.available && <span className="ed-label absolute inset-0 grid place-items-center bg-white/70">{t('نفدت الكمية')}</span>}
            </div>
            <div className="flex items-baseline justify-between gap-3 px-2 pt-2.5">
                <h3 className="ed-name min-w-0 group-hover:underline group-hover:decoration-plum-700 group-hover:underline-offset-4">{product.name}</h3>
                <span className="ed-price shrink-0">
                    {money(product.price)}
                    {product.compare_at_price && <span className="text-muted-foreground ms-1.5 font-normal line-through">{money(product.compare_at_price)}</span>}
                </span>
            </div>
            <div className="flex gap-1 px-2 pt-2" aria-label={t('متاح بـ :count لون', { count: product.colors.length })}>
                {product.colors.slice(0, 8).map((c) => (
                    <span key={c.name} title={c.name} className="size-2.5 border border-black/20" style={{ backgroundColor: c.hex ?? '#ccc' }} />
                ))}
                {product.colors.length > 8 && <span className="text-muted-foreground text-[10px] leading-[10px]">+{product.colors.length - 8}</span>}
            </div>
        </Link>
    );
}
