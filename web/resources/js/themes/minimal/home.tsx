import { ReviewShot } from '@/components/store/review-shot';
import { ProductCard } from '@/components/store/product-card';
import StoreLayout from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import type { StoreShared } from '@/types/store';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { LOOKS, media, type HomeProps } from '../types';

function SectionTitle({ title, hint, href, linkText }: { title: string; hint?: string; href?: string; linkText?: string }) {
    return (
        <div className="mb-8 flex items-end justify-between gap-4">
            <div>
                {hint && <p className="text-gold-600 mb-2 text-[12px] font-normal">{hint}</p>}
                <h2 className="text-plum-900 text-[24px] leading-tight font-medium md:text-[30px]">{title}</h2>
            </div>
            {href && (
                <Link href={href} className="mn-link text-plum-700 inline-flex shrink-0 items-center gap-1.5 text-[13px] font-normal">
                    {linkText} <ArrowLeft className="size-3.5 ltr:rotate-180" strokeWidth={1.5} />
                </Link>
            )}
        </div>
    );
}

export default function MinimalHome({ categories, offers, products, palette }: HomeProps) {
    const { t } = useI18n();
    const { store } = usePage<{ store: StoreShared }>().props;
    const colA = LOOKS.filter((_, i) => i % 2 === 0);
    const colB = LOOKS.filter((_, i) => i % 2 === 1);

    const look = (l: (typeof LOOKS)[number], tall: boolean) => (
        <Link key={l.image} href={route('product', { product: l.product, c: l.color })} className="mn-zoom bg-cream block overflow-hidden rounded-[10px]">
            <img src={media(l.image)} alt={`${t('إطلالة من سمو')} · ${l.color}`} loading="lazy" className={`w-full object-cover ${tall ? 'aspect-[3/4]' : 'aspect-[4/5]'}`} />
        </Link>
    );

    return (
        <StoreLayout>
            <Head title="">
                <link rel="preload" as="image" href={media('hero')} />
            </Head>

            {/* Hero: calm split */}
            <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pt-6 md:grid-cols-2 md:gap-16 md:pt-12">
                <div className="mn-fade bg-cream ring-border rounded-[14px] p-2 ring-1">
                    <img
                        src={media('hero')}
                        srcSet={`${media('hero')} 700w, ${media('hero', 1400)} 1400w`}
                        sizes="(min-width: 768px) 560px, 92vw"
                        alt={t('خمار سمو باللون الأسود')}
                        fetchPriority="high"
                        className="aspect-[4/5] w-full rounded-[10px] object-cover object-[50%_20%]"
                    />
                </div>
                <div className="mn-fade text-start">
                    <p className="text-gold-600 text-[12px] font-normal">{t('كوليكشن سُمو الجديد')}</p>
                    <h1 className="text-plum-900 mt-4 text-[38px] leading-[1.2] font-medium md:text-[54px]">{t('هُويةٌ تسمو بكِ')}</h1>
                    <p className="text-plum-600 mt-4 max-w-sm text-[15px] leading-loose font-light">{t('خمارات ونقابات وفساتين بخامات مريحة وقصّات راقية — تتطلب من الموبايل وتوصلك لحد البيت.')}</p>
                    <a href="#shop" className="mn-link text-plum-900 mt-8 inline-flex items-center gap-2 text-[15px] font-normal">
                        {t('تسوّقي الكوليكشن')} <ArrowLeft className="size-4 ltr:rotate-180" strokeWidth={1.5} />
                    </a>
                </div>
            </section>

            {/* Shop by category */}
            {categories.length > 0 && (
                <section className="mx-auto max-w-6xl pt-20">
                    <div className="px-5">
                        <SectionTitle title={t('تسوّقي حسب القسم')} />
                    </div>
                    <div className="no-scrollbar flex snap-x gap-4 overflow-x-auto px-5 pb-2 md:gap-6">
                        {categories.map((c) => (
                            <Link key={c.slug} href={route('category', c.slug)} className="group w-[38%] max-w-[210px] min-w-[132px] shrink-0 snap-start rounded-[10px] md:w-[22%]">
                                <span className="mn-zoom bg-cream block overflow-hidden rounded-[10px]">
                                    <img src={c.image ?? media(`cat-${c.slug}`)} alt="" loading="lazy" className="aspect-[3/4.4] w-full object-cover" />
                                </span>
                                <span className="text-plum-900 mt-3 block text-[14px] font-normal">{c.name}</span>
                                <span className="text-plum-500 block text-[11.5px] font-light">{t(':count موديل', { count: c.count })}</span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Products */}
            <section id="shop" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-20">
                <SectionTitle title={t('اختيارات سُمو')} hint={t('الأكثر طلبًا')} />
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-8 md:gap-y-14">
                    {products.map((p, i) => (
                        <ProductCard key={p.id} product={p} eager={i < 2} />
                    ))}
                </div>
            </section>

            {/* Colour palette */}
            {palette.length > 0 && (
                <section id="colors" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-24">
                    <SectionTitle title={t('كل لون له حكاية')} hint={t('لونك على ذوقك')} />
                    <p className="text-plum-600 -mt-4 mb-8 max-w-sm text-[13px] font-light">{t('اضغطي على اللون لتشوفي القطعة بيه.')}</p>
                    <ul className="grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 md:grid-cols-6">
                        {palette.map((c) => (
                            <li key={c.color}>
                                <Link href={route('product', { product: c.product, color: c.variant })} className="mn-zoom group flex flex-col items-center rounded-[10px] text-center">
                                    <span className="bg-cream ring-border block aspect-square w-full overflow-hidden rounded-full p-1 ring-1">
                                        <img src={c.image} alt={c.color} loading="lazy" className="h-full w-full rounded-full object-cover" />
                                    </span>
                                    <span className="text-plum-700 mt-2.5 flex items-center gap-1.5 text-[12.5px] font-light">
                                        <span className="ring-plum-300 size-2 rounded-full ring-1" style={{ backgroundColor: c.hex ?? '#ccc' }} aria-hidden />
                                        {c.color}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Quote / brand story */}
            <section className="bg-plum-100/60 mt-24 px-6 py-20 text-center">
                <div className="mx-auto max-w-md">
                    <span className="bg-gold-500 mx-auto block h-px w-10" aria-hidden />
                    <p className="font-display text-plum-900 mt-8 text-[28px] leading-snug font-normal md:text-[34px]">{store.tagline}</p>
                    <p className="text-plum-600 mt-5 text-[14px] leading-loose font-light">{t('بنختار خامات كثيفة ومريحة، ما بتشفّش ولا بتوبّر، علشان القطعة تعيش معاكي سنين وتفضل بنفس شكلها.')}</p>
                </div>
            </section>

            {/* Offers */}
            {offers.length > 0 && (
                <section className="mx-auto max-w-6xl px-5 pt-24">
                    <SectionTitle title={t('عروض وقطع خاصة')} hint={t('كميات محدودة')} href={route('offers')} linkText={t('عرض الكل')} />
                    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-8">
                        {offers.slice(0, 4).map((p) => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </section>
            )}

            {/* Lookbook: staggered 2-column */}
            <section className="mx-auto max-w-5xl px-5 pt-24">
                <SectionTitle title={t('سُمو في كل مشوار')} hint={t('إطلالات حقيقية')} />
                <div className="grid grid-cols-2 gap-3 md:gap-6">
                    <div className="flex flex-col gap-3 md:gap-6">{colA.map((l, i) => look(l, i % 2 === 0))}</div>
                    <div className="flex flex-col gap-3 pt-12 md:gap-6 md:pt-24">{colB.map((l, i) => look(l, i % 2 === 1))}</div>
                </div>
            </section>

            {/* Reviews */}
            <section className="pt-24">
                <div className="mx-auto max-w-6xl px-5">
                    <SectionTitle title={t('عميلات سُمو بيقولوا')} hint={t('من رسايلكم')} />
                </div>
                <div className="no-scrollbar mx-auto flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                        <div key={n} className="bg-card ring-border w-[76%] shrink-0 snap-center rounded-[12px] p-2 ring-1 sm:w-64">
                            <ReviewShot n={n} className="w-full" imgClassName="rounded-[8px]" />
                        </div>
                    ))}
                </div>
            </section>

            {/* How to order */}
            <section className="mx-auto max-w-3xl px-5 pt-24">
                <h2 className="text-plum-900 mb-10 text-center text-[24px] font-medium">{t('طلبك في 3 خطوات')}</h2>
                <ol className="grid grid-cols-3 gap-4 text-center">
                    {[
                        { title: 'اختاري الموديل واللون', d: 'وضيفي أكتر من لون في نفس الطلب.' },
                        { title: 'اكتبي العنوان', d: 'ومصاريف الشحن بتظهر لك فورًا.' },
                        { title: 'نأكد معاكي ونشحن', d: 'ونتابع معاكي على واتساب لحد ما يوصل.' },
                    ].map(({ title, d }, i) => (
                        <li key={title} className="flex flex-col items-center">
                            <span className="text-gold-600 ring-plum-300 grid size-9 place-items-center rounded-full text-[14px] font-light ring-1">{i + 1}</span>
                            <p className="text-plum-900 mt-4 text-[13px] leading-snug font-normal">{t(title)}</p>
                            <p className="text-plum-600 mt-1.5 text-[11.5px] leading-relaxed font-light">{t(d)}</p>
                        </li>
                    ))}
                </ol>
                <p className="text-plum-600 mt-10 text-center text-[12.5px] font-light">{t('الدفع عند الاستلام لكل محافظات مصر')}</p>
            </section>
        </StoreLayout>
    );
}
