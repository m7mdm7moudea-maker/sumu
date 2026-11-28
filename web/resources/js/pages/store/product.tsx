import { ProductCard } from '@/components/store/product-card';
import { ProductVisual } from '@/components/store/product-visual';
import StoreLayout, { WhatsAppIcon } from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { askPriceMessage, bag, track, waLink } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { ProductCardData, ProductDetail, StoreShared } from '@/types/store';
import { Lightbox } from '@/components/store/lightbox';
import { TextReviewCard, type ReviewData } from '@/components/store/review-cards';
import { Head, Link, usePage } from '@inertiajs/react';
import { Check, ChevronLeft, Minus, Phone, Plus, ShoppingBag, Truck, Wallet } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface Props {
    product: ProductDetail;
    related: ProductCardData[];
    /** published reviews written about this product */
    reviews: ReviewData[];
}

export default function Product({ product, related, reviews }: Props) {
    const { store } = usePage<{ store: StoreShared }>().props;
    const { t, isRtl, money } = useI18n();
    const labels = store.labels;
    const firstAvailable =
        product.variants.find((v) => v.id === product.selected_variant) ?? product.variants.find((v) => v.available) ?? product.variants[0];
    const [variantId, setVariantId] = useState(firstAvailable?.id);
    const [qty, setQty] = useState(1);
    const [added, setAdded] = useState(false);
    const addedTimer = useRef<number>(undefined);
    const galleryRef = useRef<HTMLDivElement>(null);
    const [slide, setSlide] = useState(0);
    const [viewer, setViewer] = useState<number | null>(null);
    const [shotViewer, setShotViewer] = useState<number | null>(null);
    const shots = reviews.filter((r) => r.kind === 'screenshot' && r.image);

    const variant = product.variants.find((v) => v.id === variantId) ?? firstAvailable;
    const kind = product.category_slug === 'dresses' || product.category_slug === 'skirts' ? 'dress' : 'khimar';
    const onRequest = variant ? variant.price_on_request : product.price_on_request;
    const maxQty = Math.min(store.max_qty, variant?.stock ?? store.max_qty);

    const gallery = useMemo(() => {
        const forVariant = product.images.filter((i) => i.variant_id === variant?.id);
        return forVariant.length ? forVariant : product.images.filter((i) => i.variant_id === null);
    }, [product.images, variant?.id]);

    useEffect(() => {
        track('ViewContent', { content_ids: [product.id], content_name: product.name, ...(product.price_on_request ? {} : { value: product.price, currency: 'EGP' }), content_type: 'product' });
    }, [product.id]);

    useEffect(() => {
        setQty(1);
        setSlide(0);
        galleryRef.current?.scrollTo({ left: 0 });
    }, [variantId]);

    const add = () => {
        if (!variant?.available || variant.price_on_request) return;
        bag.add(variant.id, qty, maxQty);
        track('AddToCart', { content_ids: [variant.sku], value: variant.price * qty, currency: 'EGP' });
        setAdded(true);
        window.clearTimeout(addedTimer.current);
        addedTimer.current = window.setTimeout(() => setAdded(false), 6000);
    };

    // "price on request": WhatsApp with a ready message (phone call when there is no WhatsApp number)
    const askHref = store.whatsapp
        ? waLink(store.whatsapp, askPriceMessage(labels.ask_price_message, product.name, variant?.color ?? '', variant ? `${route('product', product.slug)}?color=${variant.id}` : route('product', product.slug)))
        : store.phone
          ? `tel:${store.phone}`
          : null;
    const AskIcon = store.whatsapp ? WhatsAppIcon : Phone;
    const askLabel = store.whatsapp ? labels.ask_price : t('اتصلي بينا لمعرفة السعر');

    return (
        <StoreLayout className="pb-28" hideWhatsApp>
            <Head title={product.name} />

            <div className="mx-auto max-w-6xl md:grid md:grid-cols-2 md:gap-10 md:px-4 md:pt-8">
                {/* Gallery */}
                <div className="relative">
                    <div
                        ref={galleryRef}
                        onScroll={(e) => setSlide(Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth))}
                        className="no-scrollbar bg-cream flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto md:rounded-[28px]"
                    >
                        {gallery.length ? (
                            gallery.map((img, i) => (
                                <button
                                    type="button"
                                    key={img.url}
                                    onClick={() => setViewer(i)}
                                    className="w-full shrink-0 cursor-zoom-in snap-center"
                                    aria-label={t('تكبير الصورة')}
                                >
                                    <ProductVisual image={img.url} alt={`${product.name} ${variant?.color ?? ''}`} eager={i === 0} />
                                </button>
                            ))
                        ) : (
                            <div className="w-full shrink-0">
                                <ProductVisual hex={variant?.hex} kind={kind} category={product.category_slug} alt={`${product.name} ${variant?.color ?? ''}`} eager />
                            </div>
                        )}
                    </div>
                    {gallery.length > 1 && (
                        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
                            {gallery.map((g, i) => (
                                <button
                                    key={g.url}
                                    aria-label={t('صورة :n', { n: i + 1 })}
                                    onClick={() => galleryRef.current?.scrollTo({ left: (isRtl ? -1 : 1) * i * galleryRef.current.clientWidth, behavior: 'smooth' })}
                                    className={cn('h-1.5 rounded-full bg-white/90 shadow transition-all', i === slide ? 'w-6' : 'w-1.5 opacity-60')}
                                />
                            ))}
                        </div>
                    )}
                    {product.is_offer && <span className="bg-gold-500 absolute top-3 start-3 rounded-full px-3 py-1 text-xs font-semibold text-white">{labels.offer}</span>}
                </div>

                {/* Details */}
                <div className="px-4 pt-5 md:px-0">
                    <nav className="text-muted-foreground flex items-center gap-1 text-xs">
                        <Link href={route('home')}>{t('الرئيسية')}</Link>
                        <ChevronLeft className="size-3.5 ltr:rotate-180" />
                        <Link href={route('category', product.category_slug)}>{product.category}</Link>
                    </nav>

                    <h1 className="font-display mt-2 text-[30px] leading-tight font-bold text-plum-900">{product.name}</h1>
                    <div className="mt-2 flex items-baseline gap-3">
                        {onRequest ? (
                            <span className="text-xl font-bold text-plum-700">{labels.price_on_request}</span>
                        ) : (
                            <>
                                <span className="text-2xl font-bold text-plum-700">{money(variant?.price ?? product.price)}</span>
                                {product.compare_at_price && <span className="text-muted-foreground line-through">{money(product.compare_at_price)}</span>}
                            </>
                        )}
                    </div>
                    {product.material && (
                        <p className="text-muted-foreground mt-1 text-sm">
                            {t('الخامة:')} <span className="font-medium text-plum-900">{product.material}</span>
                        </p>
                    )}

                    {/* Colors */}
                    <div className="mt-6">
                        <p className="text-sm font-semibold text-plum-900">
                            {t('اللون:')} <span className="font-normal text-plum-700">{variant?.color}</span>
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2.5" role="radiogroup" aria-label={t('اختاري اللون')}>
                            {product.variants.map((v) => (
                                <button
                                    key={v.id}
                                    role="radio"
                                    aria-checked={v.id === variant?.id}
                                    aria-label={v.available ? v.color : t(':color - نفد', { color: v.color })}
                                    title={v.color}
                                    onClick={() => setVariantId(v.id)}
                                    className={cn(
                                        'relative grid size-11 place-items-center rounded-full ring-offset-2 ring-offset-background transition',
                                        v.id === variant?.id ? 'ring-plum-700 ring-2' : 'ring-1 ring-black/10',
                                        !v.available && 'opacity-40',
                                    )}
                                >
                                    <span className="size-9 rounded-full ring-1 ring-black/10" style={{ backgroundColor: v.hex ?? '#ccc' }} />
                                    {!v.available && <span className="absolute h-0.5 w-10 rotate-45 bg-plum-900" />}
                                </button>
                            ))}
                        </div>
                        {variant && !variant.available && <p className="mt-3 text-sm font-medium text-destructive">{t('اللون ده نفد حاليًا، اختاري لون تاني.')}</p>}
                        {variant?.available && variant.stock !== null && variant.stock <= 3 && (
                            <p className="text-gold-600 mt-3 text-sm font-semibold">{variant.stock === 1 ? t('متبقي قطعة واحدة بس') : t('متبقي :count قطع بس', { count: variant.stock })}</p>
                        )}
                    </div>

                    {/* Quantity */}
                    {!onRequest && (
                        <div className="mt-6 flex items-center gap-4">
                            <p className="text-sm font-semibold text-plum-900">{t('الكمية')}</p>
                            <div className="bg-card flex items-center rounded-full ring-1 ring-black/10">
                                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-11 place-items-center text-plum-800 disabled:opacity-30" disabled={qty <= 1} aria-label={t('تقليل')}>
                                    <Minus className="size-4" />
                                </button>
                                <span className="w-8 text-center text-lg font-semibold tabular-nums" aria-live="polite">
                                    {qty}
                                </span>
                                <button onClick={() => setQty((q) => Math.min(maxQty, q + 1))} className="grid size-11 place-items-center text-plum-800 disabled:opacity-30" disabled={qty >= maxQty} aria-label={t('زيادة')}>
                                    <Plus className="size-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Desktop add button */}
                    {onRequest ? (
                        askHref && (
                            <a href={askHref} target="_blank" rel="noopener" className="mt-6 hidden h-14 w-full items-center justify-center gap-2 rounded-full bg-[#128C7E] text-[17px] font-semibold text-white md:flex">
                                <AskIcon className="size-5" /> {askLabel}
                            </a>
                        )
                    ) : (
                        <button
                            onClick={add}
                            disabled={!variant?.available}
                            className="bg-plum-700 mt-6 hidden h-14 w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold text-white disabled:opacity-40 md:flex"
                        >
                            <ShoppingBag className="size-5" /> {t('أضيفي للشنطة · :price', { price: money((variant?.price ?? 0) * qty) })}
                        </button>
                    )}

                    <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-card flex items-center gap-2 rounded-2xl p-3 ring-1 ring-black/5">
                            <Wallet className="text-gold-500 size-5 shrink-0" /> {store.badges[0]}
                        </div>
                        <div className="bg-card flex items-center gap-2 rounded-2xl p-3 ring-1 ring-black/5">
                            <Truck className="text-gold-500 size-5 shrink-0" /> {store.badges[1]}
                        </div>
                    </div>

                    {product.description && <p className="mt-6 leading-loose whitespace-pre-line text-plum-900/80">{product.description}</p>}

                    {store.whatsapp && !onRequest && (
                        <a
                            href={waLink(store.whatsapp, t('السلام عليكم، عندي استفسار عن :product لون :color', { product: product.name, color: variant?.color ?? '' }))}
                            target="_blank"
                            rel="noopener"
                            className="mt-6 flex h-12 items-center justify-center gap-2 rounded-full border border-[#25D366] font-semibold text-[#128C7E]"
                        >
                            <WhatsAppIcon className="size-5" /> {t('استفسري على واتساب')}
                        </a>
                    )}
                </div>
            </div>

            {reviews.length > 0 && (
                <section className="mx-auto max-w-6xl pt-12" aria-labelledby="product-reviews">
                    <h2 id="product-reviews" className="mb-4 px-4 text-2xl font-bold text-plum-900">
                        {t('آراء عميلاتنا عن المنتج ده')}
                    </h2>
                    <div className="no-scrollbar flex snap-x snap-mandatory items-center gap-3 overflow-x-auto px-4 pb-3">
                        {reviews.map((r) =>
                            r.kind === 'screenshot' && r.image ? (
                                <button type="button" key={r.id} onClick={() => setShotViewer(shots.indexOf(r))} className="w-44 shrink-0 cursor-zoom-in snap-start sm:w-52" aria-label={t('تكبير الصورة')}>
                                    <img src={r.image} alt={t('رأي عميلة من سمو')} loading="lazy" decoding="async" className="w-full rounded-[18px] shadow-[0_14px_30px_-20px_rgba(42,14,49,.5)] ring-1 ring-black/5" />
                                </button>
                            ) : r.kind === 'text' ? (
                                <TextReviewCard key={r.id} review={{ ...r, product: null }} look="plain" className="w-[80%] shrink-0 snap-start sm:w-80" />
                            ) : null,
                        )}
                    </div>
                </section>
            )}

            {related.length > 0 && (
                <section className="mx-auto max-w-6xl px-4 pt-12">
                    <h2 className="mb-4 text-2xl font-bold text-plum-900">{t('ممكن يعجبك كمان')}</h2>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        {related.map((p) => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </section>
            )}

            {/* Sticky mobile bar */}
            <div className="bg-background/95 pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-black/5 px-4 pt-3 backdrop-blur-md md:hidden">
                {onRequest ? (
                    askHref && (
                        <a href={askHref} target="_blank" rel="noopener" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#128C7E] py-3.5 text-[17px] font-semibold text-white shadow-lg shadow-plum-900/20 transition active:scale-[0.98]">
                            <AskIcon className="size-5" /> {askLabel}
                        </a>
                    )
                ) : added ? (
                    <div className="flex gap-2">
                        <Link href={route('checkout')} className="bg-plum-700 flex h-13 flex-1 items-center justify-center gap-2 rounded-full py-3.5 font-semibold text-white">
                            <Check className="size-5" /> {t('اتضافت · كمّلي الطلب')}
                        </Link>
                        <button onClick={() => setAdded(false)} className="h-13 rounded-full px-4 text-sm font-semibold text-plum-700 ring-1 ring-plum-300">
                            {t('لون تاني')}
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={add}
                        disabled={!variant?.available}
                        className="bg-plum-700 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-[17px] font-semibold text-white shadow-lg shadow-plum-900/20 transition active:scale-[0.98] disabled:opacity-40"
                    >
                        <ShoppingBag className="size-5" />
                        {variant?.available ? t('أضيفي للشنطة · :price', { price: money((variant?.price ?? 0) * qty) }) : t('نفد اللون ده')}
                    </button>
                )}
            </div>
            <Lightbox images={shots.map((r) => ({ url: r.image!, alt: t('رأي عميلة من سمو') }))} index={shotViewer} onClose={() => setShotViewer(null)} />
            <Lightbox images={gallery.map((g) => ({ url: g.url, alt: `${product.name} ${variant?.color ?? ''}` }))} index={viewer} onClose={() => setViewer(null)} />
        </StoreLayout>
    );
}
