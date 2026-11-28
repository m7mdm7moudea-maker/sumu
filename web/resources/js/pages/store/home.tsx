import { ProductCard } from '@/components/store/product-card';
import { ProductVisual } from '@/components/store/product-visual';
import StoreLayout from '@/layouts/store-layout';
import type { ProductCardData } from '@/types/store';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ClipboardList, PackageCheck, Sparkles } from 'lucide-react';

interface Props {
    categories: { slug: string; name: string; image: string | null; count: number }[];
    offers: ProductCardData[];
    products: ProductCardData[];
}

const categoryTint: Record<string, { hex: string; kind: 'khimar' | 'dress' }> = {
    khimar: { hex: '#4A1F52', kind: 'khimar' },
    niqab: { hex: '#111111', kind: 'khimar' },
    dresses: { hex: '#8B6B4E', kind: 'dress' },
    skirts: { hex: '#1F5560', kind: 'dress' },
};

function SectionTitle({ title, href, sub }: { title: string; href?: string; sub?: string }) {
    return (
        <div className="mb-4 flex items-end justify-between gap-4">
            <div>
                <h2 className="text-2xl font-bold text-plum-900">{title}</h2>
                {sub && <p className="text-muted-foreground mt-1 text-sm">{sub}</p>}
            </div>
            {href && (
                <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-plum-600">
                    عرض الكل <ArrowLeft className="size-4" />
                </Link>
            )}
        </div>
    );
}

export default function Home({ categories, offers, products }: Props) {
    const hero = products[0];
    const heroColors = hero?.colors.slice(0, 5) ?? [];

    return (
        <StoreLayout>
            <Head title="" />

            {/* Hero */}
            <section className="bg-plum-800 bg-pattern relative overflow-hidden text-white">
                <div className="from-plum-950/70 absolute inset-0 bg-gradient-to-t to-transparent" />
                <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-5 pt-10 pb-8 md:grid-cols-2 md:py-20">
                    <div className="text-center md:text-start">
                        <span className="text-gold-300 inline-flex items-center gap-1.5 rounded-full border border-gold-300/40 px-3 py-1 text-xs">
                            <Sparkles className="size-3.5" /> كوليكشن الموسم
                        </span>
                        <h1 className="mt-4 text-[40px] leading-[1.2] font-bold md:text-6xl">
                            هُويةٌ <span className="text-gold-300">تسمو</span> بكِ
                        </h1>
                        <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-white/75 md:mx-0">
                            خمارات ونقابات وفساتين بخامات مريحة وتصميمات راقية، توصلك لحد باب البيت.
                        </p>
                        <div className="mt-6 flex justify-center gap-3 md:justify-start">
                            <a href="#shop" className="bg-gold-500 rounded-full px-7 py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-black/20 active:scale-95">
                                تسوّقي الآن
                            </a>
                            {offers.length > 0 && (
                                <Link href={route('offers')} className="rounded-full border border-white/30 px-6 py-3.5 text-[15px] font-semibold active:scale-95">
                                    العروض
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* color fan */}
                    {hero && (
                        <div className="relative mx-auto flex h-60 w-full max-w-sm items-end justify-center md:h-96">
                            {heroColors.map((c, i) => {
                                const mid = (heroColors.length - 1) / 2;
                                const off = i - mid;
                                return (
                                    <div
                                        key={c.name}
                                        className="absolute bottom-0 h-full w-[46%] overflow-hidden rounded-t-[999px] rounded-b-3xl ring-4 ring-plum-800 shadow-2xl"
                                        style={{
                                            transform: `translateX(${off * 34}%) rotate(${off * 6}deg)`,
                                            zIndex: 10 - Math.abs(Math.round(off)),
                                            transformOrigin: 'bottom center',
                                        }}
                                    >
                                        <ProductVisual hex={c.hex} alt={`${hero.name} ${c.name}`} eager />
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Categories */}
            <section className="mx-auto max-w-6xl px-4 pt-8">
                <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
                    {categories.map((c) => {
                        const tint = categoryTint[c.slug] ?? categoryTint.khimar;
                        return (
                            <Link key={c.slug} href={route('category', c.slug)} className="w-[38%] shrink-0 snap-start sm:w-40">
                                <div className="aspect-square overflow-hidden rounded-full ring-2 ring-gold-300/60 ring-offset-2 ring-offset-background">
                                    <ProductVisual image={c.image} hex={tint.hex} kind={tint.kind} alt={c.name} />
                                </div>
                                <p className="mt-2 text-center text-[15px] font-semibold text-plum-900">{c.name}</p>
                                <p className="text-muted-foreground text-center text-xs">{c.count > 0 ? `${c.count} موديل` : 'قريبًا'}</p>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Offers */}
            {offers.length > 0 && (
                <section className="mx-auto max-w-6xl px-4 pt-12">
                    <SectionTitle title="عروض وقطع خاصة" sub="كميات محدودة" href={route('offers')} />
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        {offers.slice(0, 4).map((p) => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </section>
            )}

            {/* All products */}
            <section id="shop" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-12">
                <SectionTitle title="كل المنتجات" sub="اختاري الموديل واللون اللي يناسبك" />
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
                    {products.map((p, i) => (
                        <ProductCard key={p.id} product={p} eager={i < 2} />
                    ))}
                </div>
            </section>

            {/* How to order */}
            <section className="mx-auto max-w-6xl px-4 pt-14">
                <div className="bg-gold-100/60 rounded-3xl p-6">
                    <h2 className="text-center text-2xl font-bold text-plum-900">اطلبي في 3 خطوات</h2>
                    <ol className="mt-6 grid gap-5 sm:grid-cols-3">
                        {[
                            { icon: Sparkles, t: 'اختاري الموديل واللون', d: 'وضيفيه للشنطة، وتقدري تختاري أكتر من لون.' },
                            { icon: ClipboardList, t: 'اكتبي بياناتك', d: 'الاسم والموبايل والعنوان، ومصاريف الشحن بتظهر على طول.' },
                            { icon: PackageCheck, t: 'هنكلمك نأكد', d: 'وبعدها نشحن، والدفع عند الاستلام.' },
                        ].map(({ icon: Icon, t, d }, i) => (
                            <li key={t} className="flex items-start gap-4">
                                <span className="bg-plum-700 grid size-11 shrink-0 place-items-center rounded-full text-white">
                                    <Icon className="size-5" />
                                </span>
                                <div>
                                    <p className="font-semibold text-plum-900">
                                        {i + 1}. {t}
                                    </p>
                                    <p className="text-muted-foreground mt-0.5 text-sm leading-relaxed">{d}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>
        </StoreLayout>
    );
}
