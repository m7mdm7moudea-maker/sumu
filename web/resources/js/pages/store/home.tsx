import { ProductCard } from '@/components/store/product-card';
import StoreLayout from '@/layouts/store-layout';
import type { ProductCardData } from '@/types/store';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Banknote, MessageCircleHeart, Sparkles, Truck } from 'lucide-react';

interface Props {
    categories: { slug: string; name: string; image: string | null; count: number }[];
    offers: ProductCardData[];
    products: ProductCardData[];
    palette: { color: string; hex: string | null; image: string; product: string; variant: number }[];
}

const media = (name: string, w: 700 | 1400 | 800 = 700) => `/media/${name}-${w}.webp`;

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

function SectionHead({ eyebrow, title, href, linkText = 'عرض الكل' }: { eyebrow: string; title: string; href?: string; linkText?: string }) {
    return (
        <div className="mb-6 flex items-end justify-between gap-4">
            <div>
                <Eyebrow>{eyebrow}</Eyebrow>
                <h2 className="font-display mt-2 text-[28px] leading-tight font-bold text-plum-900">{title}</h2>
            </div>
            {href && (
                <Link href={href} className="inline-flex shrink-0 items-center gap-1 pb-1 text-sm font-semibold text-plum-700">
                    {linkText} <ArrowLeft className="size-4" />
                </Link>
            )}
        </div>
    );
}

export default function Home({ categories, offers, products, palette }: Props) {
    return (
        <StoreLayout overlayHeader>
            <Head title="">
                <link rel="preload" as="image" href={media('hero')} />
            </Head>

            {/* ───────── Hero ───────── */}
            <section className="bg-plum-950 relative isolate flex min-h-[100svh] items-end overflow-hidden text-white">
                <picture>
                    <source media="(min-width: 768px)" srcSet={media('hero', 1400)} />
                    <img src={media('hero')} alt="خمار سمو باللون الأسود" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full scale-105 object-cover object-[50%_20%]" />
                </picture>
                <div className="from-plum-950 via-plum-950/55 absolute inset-0 -z-10 bg-gradient-to-t to-transparent" />
                <div className="from-plum-950/50 absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b to-transparent" />

                <div className="mx-auto w-full max-w-6xl px-6 pt-40 pb-14 md:pb-24">
                    <div className="animate-rise max-w-lg">
                        <Eyebrow light>كوليكشن سُمو الجديد</Eyebrow>
                        <h1 className="font-ruqaa mt-4 text-[56px] leading-[1.05] md:text-[88px]">
                            هُويةٌ <span className="text-gold-gradient">تسمو</span> بكِ
                        </h1>
                        <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-white/80">خمارات ونقابات وفساتين بخامات مريحة وقصّات راقية — تتطلب من الموبايل وتوصلك لحد البيت.</p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <a
                                href="#shop"
                                className="bg-gold-gradient inline-flex h-14 items-center gap-2 rounded-full px-8 text-[16px] font-bold text-plum-950 shadow-[0_12px_32px_-10px_rgba(201,164,92,.7)] transition active:scale-95"
                            >
                                تسوّقي الكوليكشن <ArrowLeft className="size-5" />
                            </a>
                            <a href="#colors" className="inline-flex h-14 items-center rounded-full border border-white/30 px-7 text-[15px] font-semibold backdrop-blur-sm transition active:scale-95">
                                اختاري لونك
                            </a>
                        </div>
                    </div>

                    <dl className="mt-12 grid grid-cols-3 gap-2 border-t border-white/15 pt-6 text-center">
                        {[
                            { k: `+${products.reduce((s, p) => s + p.colors.length, 0)}`, v: 'لون متاح' },
                            { k: '27', v: 'محافظة نوصلها' },
                            { k: '1.4K', v: 'متابعة على فيسبوك' },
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
                        <span className="mt-2 text-[14px] font-semibold text-plum-900">العروض</span>
                    </Link>
                </div>
            </section>

            {/* ───────── Best sellers ───────── */}
            <section id="shop" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-12">
                <SectionHead eyebrow="الأكثر طلبًا" title="اختيارات سُمو" />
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
                        <SectionHead eyebrow="لونك على ذوقك" title="كل لون له حكاية" />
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
                    <img src={media('fabric')} alt="خامة شيفون سمو" loading="lazy" className="h-72 w-full object-cover md:h-full" />
                    <div className="relative p-7 md:p-12">
                        <img src="/media/logo-gold.png" alt="" className="absolute -top-6 left-4 h-32 opacity-10" />
                        <Eyebrow light>ليه سُمو؟</Eyebrow>
                        <h2 className="font-ruqaa mt-3 text-[40px] leading-tight">
                            السر في <span className="text-gold-gradient">الخامة</span>
                        </h2>
                        <p className="mt-3 leading-relaxed text-white/75">بنختار خامات كثيفة ومريحة، ما بتشفّش ولا بتوبّر، علشان القطعة تعيش معاكي سنين وتفضل بنفس شكلها.</p>
                        <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">
                            {['خامة كثيفة مش شفافة', 'مقاومة للوبر', 'ألوان ثابتة مع الغسيل', 'قصّات بطبقات أنيقة'].map((t) => (
                                <li key={t} className="flex items-center gap-2">
                                    <span className="bg-gold-400 size-1.5 rounded-full" />
                                    {t}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* ───────── Offers ───────── */}
            {offers.length > 0 && (
                <section className="mx-auto max-w-6xl px-5 pt-16">
                    <SectionHead eyebrow="كميات محدودة" title="عروض وقطع خاصة" href={route('offers')} />
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4">
                        {offers.slice(0, 4).map((p) => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </section>
            )}

            {/* ───────── Lookbook ───────── */}
            <section className="mx-auto max-w-6xl px-5 pt-16">
                <SectionHead eyebrow="إطلالات حقيقية" title="سُمو في كل مشوار" />
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {['look-1', 'look-2', 'look-3', 'look-4', 'look-5', 'look-6'].map((l, i) => (
                        <img
                            key={l}
                            src={media(l)}
                            alt="إطلالة من سمو"
                            loading="lazy"
                            className={`w-full rounded-[20px] object-cover ${i % 3 === 0 ? 'row-span-2 h-full min-h-72' : 'aspect-square'}`}
                        />
                    ))}
                </div>
            </section>

            {/* ───────── Reviews ───────── */}
            <section className="bg-cream mt-16 py-14">
                <div className="mx-auto max-w-6xl px-5">
                    <SectionHead eyebrow="من رسايلكم" title="عميلات سُمو بيقولوا" />
                </div>
                <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                        <img
                            key={n}
                            src={`/media/review-${n}-800.webp`}
                            alt="رأي عميلة من سمو"
                            loading="lazy"
                            className="w-[72%] shrink-0 snap-center rounded-[22px] shadow-[0_20px_40px_-24px_rgba(42,14,49,.5)] sm:w-72"
                        />
                    ))}
                </div>
            </section>

            {/* ───────── How it works ───────── */}
            <section className="mx-auto max-w-6xl px-5 pt-16">
                <div className="text-center">
                    <Eyebrow>بكل سهولة</Eyebrow>
                    <h2 className="font-display mt-2 text-[28px] font-bold text-plum-900">طلبك في 3 خطوات</h2>
                </div>
                <ol className="mt-8 grid gap-4 sm:grid-cols-3">
                    {[
                        { icon: Sparkles, t: 'اختاري الموديل واللون', d: 'وضيفي أكتر من لون في نفس الطلب.' },
                        { icon: Truck, t: 'اكتبي العنوان', d: 'ومصاريف الشحن بتظهر لك فورًا.' },
                        { icon: MessageCircleHeart, t: 'نأكد معاكي ونشحن', d: 'ونتابع معاكي على واتساب لحد ما يوصل.' },
                    ].map(({ icon: Icon, t, d }, i) => (
                        <li key={t} className="bg-card relative flex items-start gap-4 rounded-[22px] p-5 ring-1 ring-black/5">
                            <span className="font-ruqaa text-gold-500/25 absolute top-1 left-4 text-6xl">{i + 1}</span>
                            <span className="bg-plum-900 text-gold-300 grid size-12 shrink-0 place-items-center rounded-2xl">
                                <Icon className="size-5" />
                            </span>
                            <div>
                                <p className="font-semibold text-plum-900">{t}</p>
                                <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{d}</p>
                            </div>
                        </li>
                    ))}
                </ol>
                <div className="bg-gold-100/70 mt-4 flex items-center justify-center gap-2 rounded-2xl p-4 text-sm font-semibold text-plum-900">
                    <Banknote className="text-gold-600 size-5" /> الدفع عند الاستلام لكل محافظات مصر
                </div>
            </section>
        </StoreLayout>
    );
}
