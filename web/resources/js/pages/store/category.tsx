import { ProductCard } from '@/components/store/product-card';
import StoreLayout from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ProductCardData } from '@/types/store';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, ChevronLeft } from 'lucide-react';
import { useMemo } from 'react';

interface Props {
    category: { slug: string; name: string };
    products: ProductCardData[];
    sort: string;
}

const SORTS = ['featured', 'popular', 'price_asc', 'price_desc', 'newest'] as const;

export default function Category({ category, products, sort }: Props) {
    const { t } = useI18n();
    const { url } = usePage();
    // colour lives in the URL (?color=) next to ?sort= so the view is shareable and Back works
    const color = new URLSearchParams(url.split('?')[1] ?? '').get('color');

    const labels: Record<(typeof SORTS)[number], string> = {
        featured: t('المميّز'),
        popular: t('الأكثر طلبًا'),
        price_asc: t('السعر: من الأقل'),
        price_desc: t('السعر: من الأعلى'),
        newest: t('الأحدث'),
    };

    const go = (next: { color?: string | null; sort?: string }) => {
        const c = next.color === undefined ? color : next.color;
        const s = next.sort ?? sort;
        const query: Record<string, string> = {};
        if (s !== 'featured') query.sort = s;
        if (c) query.color = c;
        router.get(url.split('?')[0], query, { preserveScroll: true, preserveState: true, only: ['products', 'sort'] });
    };
    const setColor = (c: string | null) => go({ color: c });

    const colors = useMemo(() => {
        const map = new Map<string, string | null>();
        products.forEach((p) => p.colors.forEach((c) => map.set(c.name, c.hex)));
        return [...map.entries()];
    }, [products]);

    const shown = color ? products.filter((p) => p.colors.some((c) => c.name === color)) : products;

    return (
        <StoreLayout>
            <Head title={category.name} />

            <div className="mx-auto max-w-6xl px-4 pt-5">
                <nav className="text-muted-foreground flex items-center gap-1 text-xs">
                    <Link href={route('home')}>{t('الرئيسية')}</Link>
                    <ChevronLeft className="size-3.5 ltr:rotate-180" />
                    <span className="text-plum-800">{category.name}</span>
                </nav>
                <h1 className="mt-2 text-3xl font-bold text-plum-900">{category.name}</h1>
                <p className="text-muted-foreground mt-1 text-sm">{t(':count موديل', { count: shown.length })}</p>

                <div className="mt-4 flex items-center gap-2">
                    <label className="relative shrink-0">
                        <span className="sr-only">{t('ترتيب المنتجات')}</span>
                        <select
                            value={sort}
                            onChange={(e) => go({ sort: e.target.value })}
                            className="border-border bg-card h-10 cursor-pointer appearance-none rounded-full border ps-4 pe-9 text-sm font-medium text-plum-900 focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:outline-none"
                        >
                            {SORTS.map((k) => (
                                <option key={k} value={k}>
                                    {k === 'featured' ? `${t('ترتيب')}: ${labels[k]}` : labels[k]}
                                </option>
                            ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-plum-700" />
                    </label>
                {colors.length > 1 && (
                    <div className="no-scrollbar -me-4 flex min-w-0 flex-1 gap-2 overflow-x-auto pe-4 pb-1" role="group" aria-label={t('فلتر اللون')}>
                        <button
                            onClick={() => setColor(null)}
                            className={cn(
                                'h-10 shrink-0 rounded-full border px-4 text-sm font-medium',
                                !color ? 'border-plum-700 bg-plum-700 text-white' : 'border-border bg-card text-plum-900',
                            )}
                        >
                            {t('كل الألوان')}
                        </button>
                        {colors.map(([name, hex]) => (
                            <button
                                key={name}
                                onClick={() => setColor(color === name ? null : name)}
                                aria-pressed={color === name}
                                className={cn(
                                    'inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-medium',
                                    color === name ? 'border-plum-700 bg-plum-50 text-plum-900' : 'border-border bg-card text-plum-900',
                                )}
                            >
                                <span className="size-4 rounded-full ring-1 ring-black/10" style={{ backgroundColor: hex ?? '#ccc' }} />
                                {name}
                            </button>
                        ))}
                    </div>
                )}
                </div>

                {shown.length > 0 ? (
                    <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
                        {shown.map((p, i) => (
                            <ProductCard key={p.id} product={p} eager={i < 2} />
                        ))}
                    </div>
                ) : (
                    <div className="bg-card mt-8 rounded-3xl p-10 text-center ring-1 ring-black/5">
                        <p className="font-display text-xl text-plum-900">{t('قريبًا إن شاء الله')}</p>
                        <p className="text-muted-foreground mt-2 text-sm">{t('بنجهّز موديلات جديدة للقسم ده.')}</p>
                        <Link href={route('home')} className="bg-plum-700 mt-5 inline-block rounded-full px-6 py-3 text-sm font-semibold text-white">
                            {t('تصفّحي باقي المنتجات')}
                        </Link>
                    </div>
                )}
            </div>
        </StoreLayout>
    );
}
