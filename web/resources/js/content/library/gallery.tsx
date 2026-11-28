import { imgAttrs, linkProps, useTr } from '@/content/helpers';
import type { Bi, SectionDef } from '@/content/types';
import { bi } from '@/content/types';
import { Lightbox } from '@/components/store/lightbox';
import { useI18n } from '@/lib/i18n';
import { media } from '@/themes/types';
import { Images } from 'lucide-react';
import { useState } from 'react';
import { Head2, headFields } from './shared';

interface Item {
    image: string;
    caption: Bi;
    href: string;
}

interface P {
    eyebrow: Bi;
    title: Bi;
    layout: 'grid' | 'scroller';
    items: Item[];
}

export const gallery: SectionDef<P> = {
    type: 'lib.gallery',
    label: 'معرض صور',
    description: 'صور بتتكبّر بالضغط، شبكة أو شريط بيتحرك',
    icon: Images,
    fields: [
        ...headFields,
        {
            kind: 'select',
            key: 'layout',
            label: 'الشكل',
            options: [
                { value: 'grid', label: 'شبكة' },
                { value: 'scroller', label: 'شريط بيتحرك' },
            ],
        },
        {
            kind: 'list',
            key: 'items',
            label: 'الصور',
            itemLabel: 'صورة',
            max: 18,
            fields: [
                { kind: 'image', key: 'image', label: 'الصورة', aspect: '3/4' },
                { kind: 'text', key: 'caption', label: 'وصف قصير' },
                { kind: 'link', key: 'href', label: 'رابط (اختياري)', hint: 'لو فاضي الصورة بتتكبّر بالضغط' },
            ],
            newItem: () => ({ image: '', caption: bi(''), href: '' }),
        },
    ],
    defaults: () => ({
        eyebrow: bi('لقطات'),
        title: bi('من عالم سُمو'),
        layout: 'grid',
        items: [1, 2, 3, 4, 5, 6].map((n) => ({ image: media(`look-${n}`), caption: bi(''), href: '' })),
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const { t } = useI18n();
        const [open, setOpen] = useState<number | null>(null);
        const items = p.items.filter((x) => x.image);
        if (items.length === 0) return null;
        const lightbox = items.filter((x) => !x.href);
        const alt = (x: Item) => tr(x.caption) || tr(p.title) || t('صورة من سمو');
        const scroller = p.layout === 'scroller';
        const cell = (x: Item, i: number) => {
            const img = (
                <>
                    <img
                        {...imgAttrs(x.image, scroller ? '(min-width: 640px) 18rem, 70vw' : '(min-width: 768px) 33vw, 50vw')}
                        alt={alt(x)}
                        loading="lazy"
                        className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    {tr(x.caption) && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-3 pt-8 text-start text-[13px] font-semibold text-white">{tr(x.caption)}</span>}
                </>
            );
            const cls = `group focus-visible:outline-gold-500 relative block overflow-hidden rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-2 ${scroller ? 'w-[70%] shrink-0 snap-center sm:w-72' : ''}`;
            return x.href ? (
                <a key={i} {...linkProps(x.href)} className={cls}>
                    {img}
                </a>
            ) : (
                <button key={i} type="button" onClick={() => setOpen(lightbox.indexOf(x))} className={`${cls} cursor-zoom-in`} aria-label={`${t('تكبير الصورة')}: ${alt(x)}`}>
                    {img}
                </button>
            );
        };
        return (
            <section className="mt-14">
                <div className="mx-auto max-w-6xl px-5">
                    <Head2 eyebrow={tr(p.eyebrow)} title={tr(p.title)} />
                </div>
                {scroller ? (
                    <div className="no-scrollbar mx-auto flex max-w-6xl snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2">{items.map(cell)}</div>
                ) : (
                    <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-5 md:grid-cols-3">{items.map(cell)}</div>
                )}
                <Lightbox images={lightbox.map((x) => ({ url: x.image, alt: alt(x), caption: tr(x.caption) || undefined }))} index={open} onClose={() => setOpen(null)} />
            </section>
        );
    },
};
