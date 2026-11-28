import { Highlight, imgAttrs, linkProps, plain, useTr } from '@/content/helpers';
import type { Bi, SectionDef } from '@/content/types';
import { bi } from '@/content/types';
import { ArrowLeft, Columns2 } from 'lucide-react';
import { btnPrimary, Eyebrow } from './shared';

interface P {
    image: string;
    imageAlt: Bi;
    eyebrow: Bi;
    title: Bi;
    body: Bi;
    cta: Bi;
    ctaHref: string;
    side: 'start' | 'end';
}

export const textImage: SectionDef<P> = {
    type: 'lib.text_image',
    label: 'نص بجانب صورة',
    description: 'كلام وزرار جنب صورة، وبيتحطوا فوق بعض على الموبايل',
    icon: Columns2,
    fields: [
        { kind: 'image', key: 'image', label: 'الصورة', aspect: '4/5' },
        { kind: 'text', key: 'imageAlt', label: 'وصف الصورة (لمحركات البحث)' },
        { kind: 'text', key: 'eyebrow', label: 'العنوان الصغير' },
        { kind: 'text', key: 'title', label: 'العنوان', hint: 'حطي الكلمة الدهبي بين [ ]' },
        { kind: 'textarea', key: 'body', label: 'الكلام' },
        { kind: 'text', key: 'cta', label: 'نص الزرار (اختياري)' },
        { kind: 'link', key: 'ctaHref', label: 'رابط الزرار' },
        {
            kind: 'select',
            key: 'side',
            label: 'مكان الصورة',
            options: [
                { value: 'start', label: 'ناحية البداية' },
                { value: 'end', label: 'ناحية النهاية' },
            ],
        },
    ],
    defaults: () => ({
        image: '/media/atelier/sewing.webp',
        imageAlt: bi('تفصيل قطعة من سُمو'),
        eyebrow: bi('حكايتنا'),
        title: bi('تفاصيل [صغيرة] بتفرق'),
        body: bi('من اختيار القماش لحد آخر غرزة، كل قطعة بتتعمل باهتمام علشان تحسّي بالراحة والأناقة من أول لبسة.'),
        cta: bi('اعرفي أكتر'),
        ctaHref: '/#shop',
        side: 'start',
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        if (!p.image && !tr(p.title) && !tr(p.body)) return null;
        return (
            <section className="mx-auto mt-14 max-w-6xl px-5">
                <div className="grid items-center gap-6 md:grid-cols-2 md:gap-12">
                    {p.image && (
                        <img
                            {...imgAttrs(p.image, '(min-width: 768px) 50vw, 100vw')}
                            alt={tr(p.imageAlt) || plain(tr(p.title))}
                            loading="lazy"
                            className={`aspect-[4/3] w-full rounded-[28px] object-cover md:aspect-[4/5] ${p.side === 'end' ? 'md:order-2' : ''}`}
                        />
                    )}
                    <div className={p.image ? '' : 'md:col-span-2'}>
                        {tr(p.eyebrow) && <Eyebrow>{tr(p.eyebrow)}</Eyebrow>}
                        {tr(p.title) && (
                            <h2 className="font-display mt-2 text-[30px] leading-tight font-bold text-plum-900 md:text-[40px]">
                                <Highlight text={tr(p.title)} />
                            </h2>
                        )}
                        {tr(p.body) && <p className="text-muted-foreground mt-4 text-[16px] leading-loose whitespace-pre-line">{tr(p.body)}</p>}
                        {tr(p.cta) && (
                            <a {...linkProps(p.ctaHref || '#')} className={`${btnPrimary} mt-6`}>
                                {tr(p.cta)} <ArrowLeft className="size-5 ltr:rotate-180" />
                            </a>
                        )}
                    </div>
                </div>
            </section>
        );
    },
};
