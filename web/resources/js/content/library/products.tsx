import { useTr } from '@/content/helpers';
import type { Bi, SectionDef } from '@/content/types';
import { bi } from '@/content/types';
import { ProductCard } from '@/components/store/product-card';
import { ShoppingBag } from 'lucide-react';
import { Head2, headFields } from './shared';

interface P {
    eyebrow: Bi;
    title: Bi;
    source: 'all' | 'offers' | 'category';
    category: string;
    limit: number;
}

export const products: SectionDef<P> = {
    type: 'lib.products',
    label: 'منتجات',
    description: 'شبكة منتجات: الكل أو العروض أو قسم معيّن',
    icon: ShoppingBag,
    fields: [
        ...headFields,
        {
            kind: 'select',
            key: 'source',
            label: 'المنتجات',
            options: [
                { value: 'all', label: 'كل المنتجات' },
                { value: 'offers', label: 'العروض بس' },
                { value: 'category', label: 'قسم معيّن' },
            ],
        },
        { kind: 'category', key: 'category', label: 'القسم', hint: 'لو اخترتي "قسم معيّن"' },
        { kind: 'number', key: 'limit', label: 'أقصى عدد (0 = الكل)', min: 0, max: 48 },
    ],
    defaults: () => ({ eyebrow: bi('اختاري براحتك'), title: bi('قطع نحبها'), source: 'all', category: '', limit: 4 }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const byCat = p.source === 'category' && !!p.category;
        let list = p.source === 'offers' ? data.offers : byCat ? data.products.filter((x) => x.category_slug === p.category) : data.products;
        if (p.limit > 0) list = list.slice(0, p.limit);
        if (list.length === 0) return null;
        const href = p.source === 'offers' ? route('offers') : byCat ? route('category', p.category) : undefined;
        return (
            <section className="mx-auto mt-14 max-w-6xl px-5">
                <Head2 eyebrow={tr(p.eyebrow)} title={tr(p.title)} href={href} />
                <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4 md:gap-x-6">
                    {list.map((x, i) => (
                        <ProductCard key={x.id} product={x} eager={i < 2} />
                    ))}
                </div>
            </section>
        );
    },
};
