import { gridDefaults, productSourceFields, resolveProducts, useAllLink, type GridSource } from '@/content/grid';
import { useTr } from '@/content/helpers';
import type { Bi, SectionDef } from '@/content/types';
import { bi } from '@/content/types';
import { ProductCard } from '@/components/store/product-card';
import { ShoppingBag } from 'lucide-react';
import { Head2, headFields } from './shared';

interface P extends GridSource {
    eyebrow: Bi;
    title: Bi;
}

export const products: SectionDef<P> = {
    type: 'lib.products',
    label: 'منتجات',
    description: 'شبكة منتجات: الكل أو العروض أو قسم معيّن أو منتجات تختاريها',
    icon: ShoppingBag,
    fields: [...headFields, ...productSourceFields()],
    defaults: () => ({ eyebrow: bi('اختاري براحتك'), title: bi('قطع نحبها'), source: 'all', category: '', limit: 4, ...gridDefaults() }),
    Component: ({ props: p, data }) => {
        const tr = useTr();
        const list = resolveProducts(p, data);
        const all = useAllLink(p);
        if (list.length === 0) return null;
        return (
            <section className="mx-auto mt-14 max-w-6xl px-5">
                <Head2 eyebrow={tr(p.eyebrow)} title={tr(p.title)} href={all?.href} linkText={all?.text} />
                <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4 md:gap-x-6">
                    {list.map((x, i) => (
                        <ProductCard key={x.id} product={x} eager={i < 2} />
                    ))}
                </div>
            </section>
        );
    },
};
