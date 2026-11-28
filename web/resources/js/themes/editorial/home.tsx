import StoreLayout from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import type { ProductCardData } from '@/types/store';
import { Head, Link } from '@inertiajs/react';
import { LOOKS, media, type HomeProps } from '../types';
import EditorialProductCard from './card';
import { Banner, TextLink } from './parts';

function ProductRow({ id, title, products, href, eagerCount = 0 }: { id?: string; title: string; products: ProductCardData[]; href?: string; eagerCount?: number }) {
    const { t } = useI18n();
    if (products.length === 0) return null;
    return (
        <section id={id} className="relative scroll-mt-14 bg-white pt-5 pb-14">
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

export default function EditorialHome({ categories, offers, products, palette }: HomeProps) {
    const { t } = useI18n();
    const first = categories[0];
    const second = categories[1] ?? categories[0];
    const catHref = (slug?: string) => (slug ? route('category', slug) : route('offers'));
    const secondRow = offers.length >= 2 ? { title: t('عروض وقطع خاصة'), items: offers.slice(0, 4), href: route('offers') } : { title: t('الأكثر طلبًا'), items: [...products].reverse().slice(0, 4), href: undefined };
    const nameOf = (slug: string) => products.find((p) => p.slug === slug)?.name;
    const looks = [LOOKS[0], LOOKS[5], LOOKS[2]];

    return (
        <StoreLayout overlayHeader>
            <Head title="">
                <link rel="preload" as="image" href={media('hero', 700)} />
            </Head>

            <Banner image="hero" alt={t('خمار سمو باللون الأسود')} title={t('كوليكشن سُمو الجديد')} text={t('خمارات ونقابات وفساتين بقصّات راقية')} href="#shop" cta={t('تسوّقي')} eager position="50% 20%" />

            <ProductRow id="shop" title={t('اختيارات سُمو')} products={products.slice(0, 4)} href={catHref(first?.slug)} eagerCount={2} />

            {first && <Banner image="cat-khimar" alt={first.name} title={first.name} text={t(':count موديل', { count: first.count })} href={catHref(first.slug)} cta={t('تسوّقي')} />}
            <Banner image="fabric" alt={t('خامة شيفون سمو')} title={t('خامات تدوم')} text={t('كثيفة ومريحة وألوانها ثابتة مع الغسيل')} href={catHref(second?.slug)} cta={t('تسوّقي')} />

            <ProductRow title={secondRow.title} products={secondRow.items} href={secondRow.href} />

            {looks.map((l, i) => (
                <Banner
                    key={l.image}
                    image={l.image}
                    alt={t('إطلالة من سمو')}
                    title={i === 0 ? t('سُمو في كل مشوار') : t('إطلالة من سمو')}
                    text={nameOf(l.product)}
                    href={route('product', { product: l.product, c: l.color })}
                    cta={t('شوفي المنتج')}
                />
            ))}

            {palette.length > 0 && (
                <section className="relative bg-white pt-5 pb-14">
                    <div className="px-4 pb-4 md:px-6">
                        <h2 className="ed-label">{t('كل لون له حكاية')}</h2>
                    </div>
                    <div className="grid grid-cols-3 gap-[3px] md:grid-cols-6">
                        {palette.map((c) => (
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
            )}
        </StoreLayout>
    );
}
