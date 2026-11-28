import { Lightbox } from '@/components/store/lightbox';
import { ProductCard } from '@/components/store/product-card';
import { useState } from 'react';
import StoreLayout from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Banknote, MessageCircleHeart, Sparkles, Truck } from 'lucide-react';
import { LOOKS, media, type HomeProps } from '../types';

type Props = HomeProps;

const categoryImage: Record<string, string> = {
    khimar: media('cat-khimar'),
    niqab: media('cat-niqab'),
    dresses: media('cat-dresses'),
    skirts: media('cat-skirts'),
};

function Eyebrow({ children, light }: { children: React.ReactNode; light?: boolean }) {
    return (
        <span className={`inline-flex items-center gap-2 text-[12px] font-semibold tracking-wide ${light ? 'text-gold-300' : 'text-gold-600'}`}>
            <span className="bg-current h-px w-6 opacity-60" />
            {children}
        </span>
    );
}

/** Renders "before [highlight] after" with the bracketed word styled in gold. */
function Highlight({ text }: { text: string }) {
    const [pre, word = '', post = ''] = text.split(/\[|\]/);
    return (
        <>
            {pre}
            <span className="text-gold-gradient">{word}</span>
            {post}
        </>
    );
}

function SectionHead({ eyebrow, title, href, linkText }: { eyebrow: string; title: string; href?: string; linkText?: string }) {
    const { t } = useI18n();
    return (
        <div className="mb-6 flex items-end justify-between gap-4">
            <div>
                <Eyebrow>{eyebrow}</Eyebrow>
                <h2 className="font-display mt-2 text-[28px] leading-tight font-bold text-plum-900">{title}</h2>
            </div>
            {href && (
                <Link href={href} className="inline-flex shrink-0 items-center gap-1 pb-1 text-sm font-semibold text-plum-700">
                    {linkText ?? t('عرض الكل')} <ArrowLeft className="size-4 ltr:rotate-180" />
                </Link>
            )}
        </div>
    );
}

export default function RoyalHome({ categories, offers, products, palette }: Props) {
    const { t } = useI18n();
    const [review, setReview] = useState<number | null>(null);
    return (
        <StoreLayout overlayHeader>
            <Head title="">
                <link rel="preload" as="image" href={media('hero')} />
            </Head>

            {/* ───────── Hero ───────── */}
            <section className="bg-plum-950 relative isolate flex min-h-[100svh] items-end overflow-hidden text-white">
                {/* phone: full-bleed photo; desktop: photo fills the end half (keeps the photo's own watermark small) */}
                <img
                    src={media('hero')}
                    srcSet={`${media('hero')} 700w, ${media('hero', 1400)} 1400w`}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    alt={t('خمار سمو باللون الأسود')}
                    fetchPriority="high"
                    className="absolute inset-0 -z-10 h-full w-full scale-105 object-cover object-[50%_20%] md:inset-y-0 md:start-auto md:end-0 md:w-1/2 md:scale-100 md:object-[60%_30%]"
                />
                <div className="from-plum-950 via-plum-950/55 absolute inset-0 -z-10 bg-gradient-to-t to-transparent md:bg-gradient-to-l md:from-plum-950 md:via-plum-950/40 md:rtl:bg-gradient-to-r" />
                <div className="from-plum-950/50 absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b to-transparent" />

                <div className="mx-auto w-full max-w-6xl px-6 pt-40 pb-14 md:pb-24">
                    <div className="animate-rise max-w-lg">
                        <Eyebrow light>{t('كوليكشن سُمو الجديد')}</Eyebrow>
                        <h1 className="font-ruqaa mt-4 text-[56px] leading-[1.05] md:text-[88px]">
                            <Highlight text={t('هُويةٌ [تسمو] بكِ')} />
                        </h1>
                        <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-white/80">{t('خمارات ونقابات وفساتين بخامات مريحة وقصّات راقية — تتطلب من الموبايل وتوصلك لحد البيت.')}</p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <a
                                href="#shop"
                                className="bg-gold-gradient inline-flex h-14 items-center gap-2 rounded-full px-8 text-[16px] font-bold text-plum-950 shadow-[0_12px_32px_-10px_rgba(201,164,92,.7)] transition active:scale-95"
                            >
                                {t('تسوّقي الكوليكشن')} <ArrowLeft className="size-5 ltr:rotate-180" />
                            </a>
                            <a href="#colors" className="inline-flex h-14 items-center rounded-full border border-white/30 px-7 text-[15px] font-semibold backdrop-blur-sm transition active:scale-95">
                                {t('اختاري لونك')}
                            </a>
                        </div>
                    </div>

                    <dl className="mt-12 grid grid-cols-3 gap-2 border-t border-white/15 pt-6 text-center">
                        {[
                            { k: `+${products.reduce((s, p) => s + p.colors.length, 0)}`, v: t('لون متاح') },
                            { k: '27', v: t('محافظة نوصلها') },
                            { k: '1.4K', v: t('متابعة على فيسبوك') },
                        ].map((s) => (
                            <div key={s.v}>
                                <dt className="font-display text-gold-300 text-2xl font-bold">{s.k}</dt>
                                <dd className="mt-0.5 text-[11px] text-white/60">{s.v}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {/* ───────── Categories (story circles) ───────── */}
            <section className="mx-auto max-w-6xl pt-10">
                <div className="no-scrollbar flex snap-x gap-5 overflow-x-auto px-6 pb-2">
                    {categories.map((c) => (
                        <Link key={c.slug} href={route('category', c.slug)} className="flex w-[84px] shrink-0 snap-start flex-col items-center text-center">
                            <span className="from-gold-300 via-gold-500 to-plum-500 rounded-full bg-gradient-to-tr p-[2.5px]">
                                <span className="bg-ivory block rounded-full p-[3px]">
                                    <img src={c.image ?? categoryImage[c.slug]} alt={c.name} loading="lazy" className="size-[72px] rounded-full object-cover" />
                                </span>
                            </span>
                            <span className="mt-2 text-[14px] font-semibold text-plum-900">{c.name}</span>
                        </Link>
                    ))}
                    <Link href={route('offers')} className="flex w-[84px] shrink-0 snap-start flex-col items-center text-center">
                        <span className="bg-plum-900 grid size-[82px] place-items-center rounded-full">
                            <Sparkles className="text-gold-300 size-7" />
                        </span>
                        <span className="mt-2 text-[14px] font-semibold text-plum-900">{t('العروض')}</span>
                    </Link>
                </div>
            </section>

            {/* ───────── Best sellers ───────── */}
            <section id="shop" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-12">
                <SectionHead eyebrow={t('الأكثر طلبًا')} title={t('اختيارات سُمو')} />
                <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4 md:gap-x-6">
                    {products.map((p, i) => (
                        <ProductCard key={p.id} product={p} eager={i < 2} />
                    ))}
                </div>
            </section>

            {/* ───────── Pick your color ───────── */}
            {palette.length > 0 && (
                <section id="colors" className="scroll-mt-20 pt-16">
                    <div className="mx-auto max-w-6xl px-5">
                        <SectionHead eyebrow={t('لونك على ذوقك')} title={t('كل لون له حكاية')} />
                    </div>
                    <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2">
                        {palette.map((c) => (
                            <Link
                                key={c.color}
                                href={route('product', { product: c.product, color: c.variant })}
                                className="group relative w-[42%] shrink-0 snap-start overflow-hidden rounded-[22px] sm:w-56"
                            >
                                <img src={c.image} alt={c.color} loading="lazy" className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                <span className="absolute inset-x-3 bottom-3 flex items-center gap-2 text-[15px] font-semibold text-white">
                                    <span className="size-4 rounded-full ring-2 ring-white/80" style={{ backgroundColor: c.hex ?? '#ccc' }} />
                                    {c.color}
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* ───────── Fabric story ───────── */}
            <section className="mx-auto max-w-6xl px-5 pt-16">
                <div className="bg-plum-900 relative grid overflow-hidden rounded-[28px] text-white md:grid-cols-2">
                    <img src={media('fabric')} alt={t('خامة شيفون سمو')} loading="lazy" className="h-72 w-full object-cover md:h-full" />
                    <div className="relative p-7 md:p-12">
                        <img src="/media/logo-gold.png" alt="" className="absolute -top-6 end-4 h-32 opacity-10" />
                        <Eyebrow light>{t('ليه سُمو؟')}</Eyebrow>
                        <h2 className="font-ruqaa mt-3 text-[40px] leading-tight">
                            <Highlight text={t('السر في [الخامة]')} />
                        </h2>
                        <p className="mt-3 leading-relaxed text-white/75">{t('بنختار خامات كثيفة ومريحة، ما بتشفّش ولا بتوبّر، علشان القطعة تعيش معاكي سنين وتفضل بنفس شكلها.')}</p>
                        <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">
                            {['خامة كثيفة مش شفافة', 'مقاومة للوبر', 'ألوان ثابتة مع الغسيل', 'قصّات بطبقات أنيقة'].map((feature) => (
                                <li key={feature} className="flex items-center gap-2">
                                    <span className="bg-gold-400 size-1.5 rounded-full" />
                                    {t(feature)}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* ───────── Offers ───────── */}
            {offers.length > 0 && (
                <section className="mx-auto max-w-6xl px-5 pt-16">
                    <SectionHead eyebrow={t('كميات محدودة')} title={t('عروض وقطع خاصة')} href={route('offers')} />
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4">
                        {offers.slice(0, 4).map((p) => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </section>
            )}

            {/* ───────── Lookbook ───────── */}
            <section className="mx-auto max-w-6xl px-5 pt-16">
                <SectionHead eyebrow={t('إطلالات حقيقية')} title={t('سُمو في كل مشوار')} />
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {LOOKS.map((l, i) => (
                        <Link
                            key={l.image}
                            href={route('product', { product: l.product, c: l.color })}
                            className={`group relative overflow-hidden rounded-[20px] ${i % 3 === 0 ? 'row-span-2 min-h-72' : 'aspect-square'}`}
                        >
                            <img src={media(l.image)} alt={t('إطلالة من سمو')} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                            <span className="absolute bottom-2 start-2 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-plum-900 opacity-90 backdrop-blur">
                                {t('شوفي المنتج')}
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* ───────── Reviews ───────── */}
            <section className="bg-cream mt-16 py-14">
                <div className="mx-auto max-w-6xl px-5">
                    <SectionHead eyebrow={t('من رسايلكم')} title={t('عميلات سُمو بيقولوا')} />
                </div>
                <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2">
                    {[1, 2, 3, 4, 5, 6].map((n, i) => (
                        <button type="button" key={n} onClick={() => setReview(i)} className="w-[72%] shrink-0 cursor-zoom-in snap-center sm:w-72" aria-label={t('تكبير الصورة')}>
                            <img src={`/media/review-${n}-800.webp`} alt={t('رأي عميلة من سمو')} loading="lazy" className="w-full rounded-[22px] shadow-[0_20px_40px_-24px_rgba(42,14,49,.5)]" />
                        </button>
                    ))}
                </div>
                <Lightbox
                    images={[1, 2, 3, 4, 5, 6].map((n) => ({ url: `/media/review-${n}-800.webp`, alt: t('رأي عميلة من سمو') }))}
                    index={review}
                    onClose={() => setReview(null)}
                />
            </section>

            {/* ───────── How it works ───────── */}
            <section className="mx-auto max-w-6xl px-5 pt-16">
                <div className="text-center">
                    <Eyebrow>{t('بكل سهولة')}</Eyebrow>
                    <h2 className="font-display mt-2 text-[28px] font-bold text-plum-900">{t('طلبك في 3 خطوات')}</h2>
                </div>
                <ol className="mt-8 grid gap-4 sm:grid-cols-3">
                    {[
                        { icon: Sparkles, title: 'اختاري الموديل واللون', d: 'وضيفي أكتر من لون في نفس الطلب.' },
                        { icon: Truck, title: 'اكتبي العنوان', d: 'ومصاريف الشحن بتظهر لك فورًا.' },
                        { icon: MessageCircleHeart, title: 'نأكد معاكي ونشحن', d: 'ونتابع معاكي على واتساب لحد ما يوصل.' },
                    ].map(({ icon: Icon, title, d }, i) => (
                        <li key={title} className="bg-card relative flex items-start gap-4 rounded-[22px] p-5 ring-1 ring-black/5">
                            <span className="font-ruqaa text-gold-500/25 absolute top-1 end-4 text-6xl">{i + 1}</span>
                            <span className="bg-plum-900 text-gold-300 grid size-12 shrink-0 place-items-center rounded-2xl">
                                <Icon className="size-5" />
                            </span>
                            <div>
                                <p className="font-semibold text-plum-900">{t(title)}</p>
                                <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{t(d)}</p>
                            </div>
                        </li>
                    ))}
                </ol>
                <div className="bg-gold-100/70 mt-4 flex items-center justify-center gap-2 rounded-2xl p-4 text-sm font-semibold text-plum-900">
                    <Banknote className="text-gold-600 size-5" /> {t('الدفع عند الاستلام لكل محافظات مصر')}
                </div>
            </section>
        </StoreLayout>
    );
}
