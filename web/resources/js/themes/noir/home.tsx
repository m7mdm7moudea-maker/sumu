import { ReviewShot } from '@/components/store/review-shot';
import { ProductCard } from '@/components/store/product-card';
import StoreLayout from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { LOOKS, media, type HomeProps } from '../types';

const MARQUEE = ['الدفع عند الاستلام', 'شحن لكل محافظات مصر', 'خامات مختارة بعناية', 'تأكيد الطلب على واتساب'];

/** "before [highlight] after" with the bracketed word in the gold gradient. */
function Highlight({ text }: { text: string }) {
    const [pre, word = '', post = ''] = text.split(/\[|\]/);
    return (
        <>
            {pre}
            <span className="text-gold-gradient px-1">{word}</span>
            {post}
        </>
    );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
    return (
        <span className="noir-caps inline-flex items-center gap-3 text-[12px] font-semibold text-[#C9A45C]">
            <span className="h-px w-8 bg-[#C9A45C]/70" />
            {children}
        </span>
    );
}

function SectionHead({ eyebrow, title, href, center }: { eyebrow: string; title: string; href?: string; center?: boolean }) {
    const { t } = useI18n();
    return (
        <div className={`mb-8 flex items-end justify-between gap-4 ${center ? 'flex-col items-center text-center' : ''}`}>
            <div className={center ? 'flex flex-col items-center' : ''}>
                <Eyebrow>{eyebrow}</Eyebrow>
                <h2 className="font-display mt-3 text-[34px] leading-[1.1] font-bold text-[#F5F1E8] md:text-[52px]">{title}</h2>
            </div>
            {href && (
                <Link href={href} className="noir-link inline-flex shrink-0 items-center gap-1.5 pb-1 text-sm font-semibold text-[#E8D3A6]">
                    {t('عرض الكل')} <ArrowLeft className="size-4 ltr:rotate-180" />
                </Link>
            )}
        </div>
    );
}

export default function NoirHome({ categories, offers, products, palette }: HomeProps) {
    const { t, isRtl } = useI18n();
    const marquee = MARQUEE.map((m) => t(m));
    const features = ['خامة كثيفة مش شفافة', 'مقاومة للوبر', 'ألوان ثابتة مع الغسيل', 'قصّات بطبقات أنيقة'];
    const steps = [
        { title: 'اختاري الموديل واللون', d: 'وضيفي أكتر من لون في نفس الطلب.' },
        { title: 'اكتبي العنوان', d: 'ومصاريف الشحن بتظهر لك فورًا.' },
        { title: 'نأكد معاكي ونشحن', d: 'ونتابع معاكي على واتساب لحد ما يوصل.' },
    ];

    return (
        <StoreLayout overlayHeader>
            <Head title="">
                <link rel="preload" as="image" href={media('hero')} />
            </Head>

            {/* ───────── Hero ───────── */}
            <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-black text-[#F5F1E8]">
                <img
                    src={media('hero')}
                    srcSet={`${media('hero')} 700w, ${media('hero', 1400)} 1400w`}
                    sizes="100vw"
                    alt={t('خمار سمو باللون الأسود')}
                    fetchPriority="high"
                    className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_20%] brightness-[0.62] contrast-[1.05]"
                />
                <div className="noir-vignette absolute inset-0 -z-10" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/45 to-black/40" />

                <div className="mx-auto w-full max-w-6xl px-6 pt-40 pb-44 text-center md:pb-36 md:text-start">
                    <div className="animate-rise">
                        <Eyebrow>{t('كوليكشن سُمو الجديد')}</Eyebrow>
                        <h1 className={`font-ruqaa mt-5 leading-[1.02] text-[#F5F1E8] ${isRtl ? "text-[76px] sm:text-[104px] md:text-[150px] lg:text-[180px]" : "text-[58px] leading-[0.95] sm:text-[88px] md:text-[120px] lg:text-[150px]"}`}>
                            <Highlight text={t('هُويةٌ [تسمو] بكِ')} />
                        </h1>
                        <p className="mx-auto mt-5 max-w-md text-[16px] leading-relaxed text-[#D6D1C6] md:mx-0">
                            {t('خمارات ونقابات وفساتين بخامات مريحة وقصّات راقية — تتطلب من الموبايل وتوصلك لحد البيت.')}
                        </p>
                        <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
                            <a
                                href="#shop"
                                className="bg-gold-gradient inline-flex h-14 items-center gap-2 rounded-[4px] px-8 text-[16px] font-bold text-[#0B0B0C] transition active:scale-95"
                            >
                                {t('تسوّقي الكوليكشن')} <ArrowLeft className="size-5 ltr:rotate-180" />
                            </a>
                            <a
                                href="#colors"
                                className="inline-flex h-14 items-center rounded-[4px] border border-[#C9A45C]/60 px-7 text-[15px] font-semibold text-[#E8D3A6] backdrop-blur-sm transition active:scale-95"
                            >
                                {t('اختاري لونك')}
                            </a>
                        </div>
                    </div>
                </div>

                <a href="#marquee" aria-label={t('مرّري للأسفل')} className="absolute bottom-20 start-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[#C9A45C] rtl:translate-x-1/2">
                    <span className="noir-caps text-[10px] font-semibold">{t('مرّري للأسفل')}</span>
                    <span className="noir-cue relative block h-12 w-px bg-gradient-to-b from-[#C9A45C] to-transparent" />
                </a>
            </section>

            {/* ───────── Marquee band ───────── */}
            <div id="marquee" className="noir-marquee overflow-hidden border-y border-[rgb(201_164_92/0.35)] bg-black py-3.5" aria-label={marquee.join(' · ')}>
                <div className="animate-marquee flex w-max gap-10 whitespace-nowrap ltr:[animation-direction:reverse]" aria-hidden>
                    {[...marquee, ...marquee, ...marquee, ...marquee].map((m, i) => (
                        <span key={i} className="font-display flex items-center gap-10 text-[15px] font-semibold text-[#C9A45C]">
                            {m}
                            <span className="text-[10px] text-[#E8D3A6]">✦</span>
                        </span>
                    ))}
                </div>
            </div>

            {/* ───────── The collection ───────── */}
            <section id="shop" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-20">
                <SectionHead eyebrow={t('الأكثر طلبًا')} title={t('الكوليكشن')} />
                <div className="mb-8 -mt-3 flex flex-wrap gap-x-6 gap-y-2">
                    {categories.map((c) => (
                        <Link key={c.slug} href={route('category', c.slug)} className="noir-link text-[14px] font-semibold text-[#E8D3A6]">
                            {c.name}
                        </Link>
                    ))}
                    <Link href={route('offers')} className="noir-link text-[14px] font-semibold text-[#E8D3A6]">
                        {t('العروض')}
                    </Link>
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-4 md:gap-x-6">
                    {products.map((p, i) => (
                        <ProductCard key={p.id} product={p} eager={i < 2} />
                    ))}
                </div>
            </section>

            {/* ───────── Palette (cinematic horizontal scroll) ───────── */}
            {palette.length > 0 && (
                <section id="colors" className="scroll-mt-20 pt-24">
                    <div className="mx-auto max-w-6xl px-5">
                        <SectionHead eyebrow={t('لونك على ذوقك')} title={t('كل لون له حكاية')} />
                    </div>
                    <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:gap-4">
                        {palette.map((c) => (
                            <Link
                                key={c.color}
                                href={route('product', { product: c.product, color: c.variant })}
                                className="group relative aspect-[3/4.4] w-[72%] shrink-0 snap-center overflow-hidden rounded-[4px] ring-1 ring-[rgb(201_164_92/0.2)] transition hover:ring-[#C9A45C] focus-visible:ring-2 focus-visible:ring-[#C9A45C] sm:w-72"
                            >
                                <img src={c.image} alt={c.color} loading="lazy" className="h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
                                <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                                    <span className="font-display text-[26px] leading-none font-bold text-[#F5F1E8]">{c.color}</span>
                                    <span className="mb-0.5 size-5 shrink-0 rounded-full ring-1 ring-[#E8D3A6]/80 ring-offset-2 ring-offset-black" style={{ backgroundColor: c.hex ?? '#ccc' }} />
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* ───────── Craftsmanship / fabric ───────── */}
            <section className="mx-auto max-w-6xl px-5 pt-24">
                <div className="grid overflow-hidden rounded-[4px] border border-[rgb(201_164_92/0.3)] bg-[#141416] md:grid-cols-2">
                    <img src={media('fabric')} alt={t('خامة شيفون سمو')} loading="lazy" className="h-80 w-full object-cover md:h-full md:min-h-[520px]" />
                    <div className="noir-grain relative p-7 md:p-12">
                        <Eyebrow>{t('ليه سُمو؟')}</Eyebrow>
                        <h2 className="font-ruqaa mt-4 text-[48px] leading-tight text-[#F5F1E8] md:text-[64px]">
                            <Highlight text={t('السر في [الخامة]')} />
                        </h2>
                        <p className="mt-4 leading-relaxed text-[#C9C4BA]">{t('بنختار خامات كثيفة ومريحة، ما بتشفّش ولا بتوبّر، علشان القطعة تعيش معاكي سنين وتفضل بنفس شكلها.')}</p>
                        <ol className="mt-8 divide-y divide-[rgb(201_164_92/0.2)] border-t border-[rgb(201_164_92/0.2)]">
                            {features.map((f, i) => (
                                <li key={f} className="flex items-center gap-5 py-4">
                                    <span className="noir-num text-gold-gradient w-10 shrink-0 text-[28px] leading-none font-semibold">{String(i + 1).padStart(2, '0')}</span>
                                    <span className="text-[16px] text-[#F5F1E8]">{t(f)}</span>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            </section>

            {/* ───────── Offers ───────── */}
            {offers.length > 0 && (
                <section className="mx-auto max-w-6xl px-5 pt-24">
                    <SectionHead eyebrow={t('كميات محدودة')} title={t('عروض وقطع خاصة')} href={route('offers')} />
                    <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-4 md:gap-x-6">
                        {offers.slice(0, 4).map((p) => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </section>
            )}

            {/* ───────── Lookbook (full-width snap carousel) ───────── */}
            <section className="pt-24">
                <div className="mx-auto max-w-6xl px-5">
                    <SectionHead eyebrow={t('إطلالات حقيقية')} title={t('سُمو في كل مشوار')} />
                </div>
                <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto px-5 pb-2">
                    {LOOKS.map((l) => (
                        <Link
                            key={l.image}
                            href={route('product', { product: l.product, c: l.color })}
                            className="group relative aspect-[2/3] w-[80%] shrink-0 snap-center overflow-hidden rounded-[4px] ring-1 ring-[rgb(201_164_92/0.2)] focus-visible:ring-2 focus-visible:ring-[#C9A45C] sm:w-[44%] lg:w-[30%]"
                        >
                            <img src={media(l.image)} srcSet={`${media(l.image)} 700w, ${media(l.image, 1400)} 1400w`} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 44vw, 80vw" alt={t('إطلالة من سمو')} loading="lazy" className="h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                            <span className="noir-link absolute bottom-4 start-4 text-[13px] font-semibold text-[#E8D3A6]">{t('شوفي المنتج')}</span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* ───────── Reviews ───────── */}
            <section className="noir-grain mt-24 border-y border-[rgb(201_164_92/0.2)] bg-[#0F0F10] py-16">
                <div className="mx-auto max-w-6xl px-5">
                    <SectionHead eyebrow={t('من رسايلكم')} title={t('عميلات سُمو بيقولوا')} />
                </div>
                <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                        <div key={n} className="w-[72%] shrink-0 snap-center rounded-[4px] border border-[#C9A45C]/50 p-1.5 sm:w-72">
                            <ReviewShot n={n} className="w-full" imgClassName="rounded-[2px]" />
                        </div>
                    ))}
                </div>
            </section>

            {/* ───────── Order in 3 steps ───────── */}
            <section className="mx-auto max-w-6xl px-5 pt-24">
                <SectionHead center eyebrow={t('بكل سهولة')} title={t('طلبك في 3 خطوات')} />
                <ol className="grid gap-px overflow-hidden rounded-[4px] border border-[rgb(201_164_92/0.3)] bg-[rgb(201_164_92/0.3)] md:grid-cols-3">
                    {steps.map((s, i) => (
                        <li key={s.title} className="flex items-center gap-5 bg-[#0B0B0C] p-6 md:flex-col md:items-start md:gap-4 md:p-8">
                            <span className="noir-num text-gold-gradient text-[64px] leading-none font-semibold md:text-[88px]">{i + 1}</span>
                            <div>
                                <p className="font-display text-[20px] font-semibold text-[#F5F1E8]">{t(s.title)}</p>
                                <p className="mt-1 text-sm leading-relaxed text-[#A7A29A]">{t(s.d)}</p>
                            </div>
                        </li>
                    ))}
                </ol>
                <p className="mt-6 text-center text-sm font-semibold text-[#E8D3A6]">✦ {t('الدفع عند الاستلام لكل محافظات مصر')} ✦</p>
            </section>
        </StoreLayout>
    );
}
