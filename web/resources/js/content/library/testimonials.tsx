import { useTr } from '@/content/helpers';
import type { Bi, SectionDef } from '@/content/types';
import { bi } from '@/content/types';
import { reviewSourceField } from '../reviews';
import { pickReviews, type ReviewSource } from '@/components/store/review-cards';
import { MessageSquareQuote, Star } from 'lucide-react';
import { Head2, headFields } from './shared';

interface Item {
    name: string;
    city: Bi;
    quote: Bi;
    rating: number;
}

interface P {
    eyebrow: Bi;
    title: Bi;
    source: ReviewSource;
    items: Item[];
}

export const testimonials: SectionDef<P> = {
    type: 'lib.testimonials',
    label: 'آراء العميلات',
    description: 'كروت آراء مكتوبة بنجوم التقييم',
    icon: MessageSquareQuote,
    fields: [
        ...headFields,
        { ...reviewSourceField, hint: '«من صفحة آراء العميلات» بتعرض الآراء المكتوبة المميّزة (⭐) من الداشبورد.' },
        {
            kind: 'list',
            showIf: { key: 'source', value: 'manual' },
            key: 'items',
            label: 'الآراء',
            itemLabel: 'رأي',
            max: 12,
            fields: [
                { kind: 'plain', key: 'name', label: 'الاسم' },
                { kind: 'text', key: 'city', label: 'المحافظة' },
                { kind: 'textarea', key: 'quote', label: 'الرأي' },
                { kind: 'number', key: 'rating', label: 'التقييم (1 – 5)', min: 1, max: 5 },
            ],
            newItem: () => ({ name: '', city: bi(''), quote: bi(''), rating: 5 }),
        },
    ],
    defaults: () => ({
        eyebrow: bi('من قلوبهم'),
        title: bi('عميلاتنا بيحكوا'),
        // manual keeps working for sections saved before reviews had a dashboard page
        source: 'manual',
        items: [
            { name: 'منى أحمد', city: bi('القاهرة'), quote: bi('الخامة ناعمة ومريحة جدًا، واللون زي الصورة بالظبط. أكيد هطلب تاني.'), rating: 5 },
            { name: 'سارة محمود', city: bi('الإسكندرية'), quote: bi('التغليف شيك والشحن جه بسرعة، والخمار ثابت مش بيتحرك طول اليوم.'), rating: 5 },
            { name: 'هدى علي', city: bi('المنصورة'), quote: bi('أحلى حاجة إنه كثيف مش شفاف، ومناسب للشغل والخروج.'), rating: 5 },
        ],
    }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const fromDashboard: Item[] = pickReviews('dashboard', [], data.reviews)
            .filter((r) => r.kind === 'text' && r.body)
            .map((r) => ({ name: r.name ?? '', city: bi(r.city ?? ''), quote: bi(r.body ?? ''), rating: r.rating ?? 5 }));
        const items = (p.source === 'dashboard' ? fromDashboard : p.items).filter((x) => tr(x.quote));
        if (items.length === 0) return null;
        return (
            <section className="mt-14">
                <div className="mx-auto max-w-6xl px-5">
                    <Head2 eyebrow={tr(p.eyebrow)} title={tr(p.title)} />
                </div>
                <ul className="no-scrollbar mx-auto flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:grid md:grid-cols-3 md:overflow-visible">
                    {items.map((x, i) => {
                        const r = Math.min(5, Math.max(1, Math.round(Number(x.rating) || 5)));
                        return (
                            <li key={i} className="bg-card flex w-[82%] shrink-0 snap-center flex-col rounded-[22px] border p-5 sm:w-80 md:w-auto">
                                <div className="flex gap-0.5" role="img" aria-label={`${r} / 5`}>
                                    {[1, 2, 3, 4, 5].map((n) => (
                                        <Star key={n} className={`size-4 ${n <= r ? 'fill-gold-400 text-gold-400' : 'text-gold-300/40'}`} />
                                    ))}
                                </div>
                                <blockquote className="mt-3 flex-1 leading-loose text-plum-900">“{tr(x.quote)}”</blockquote>
                                <footer className="mt-4 flex items-center gap-3">
                                    <span className="bg-plum-900 text-gold-300 font-display grid size-10 shrink-0 place-items-center rounded-full text-lg">{x.name.trim().charAt(0)}</span>
                                    <span className="text-sm">
                                        <span className="block font-semibold text-plum-900">{x.name}</span>
                                        {tr(x.city) && <span className="text-muted-foreground text-[12px]">{tr(x.city)}</span>}
                                    </span>
                                </footer>
                            </li>
                        );
                    })}
                </ul>
            </section>
        );
    },
};
