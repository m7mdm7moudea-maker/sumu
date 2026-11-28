import { Highlight, imgAttrs, linkProps, plain, useTr } from '@/content/helpers';
import type { Bi, SectionDef } from '@/content/types';
import { bi } from '@/content/types';
import { media } from '@/themes/types';
import { ArrowLeft, PanelTop } from 'lucide-react';
import { Eyebrow } from './shared';

interface P {
    image: string;
    imageAlt: Bi;
    eyebrow: Bi;
    title: Bi;
    subtitle: Bi;
    cta: Bi;
    ctaHref: string;
    layout: 'full' | 'card';
    align: 'start' | 'center';
}

export const banner: SectionDef<P> = {
    type: 'lib.banner',
    label: 'بانر صورة',
    description: 'صورة كبيرة بعنوان وزرار، ملء الشاشة أو في كارت',
    icon: PanelTop,
    fields: [
        { kind: 'image', key: 'image', label: 'الصورة', aspect: '16/9' },
        { kind: 'text', key: 'imageAlt', label: 'وصف الصورة (لمحركات البحث)', hint: 'لو فاضي بيستخدم العنوان' },
        { kind: 'text', key: 'eyebrow', label: 'العنوان الصغير' },
        { kind: 'text', key: 'title', label: 'العنوان', hint: 'حطي الكلمة الدهبي بين [ ]' },
        { kind: 'textarea', key: 'subtitle', label: 'الوصف' },
        { kind: 'text', key: 'cta', label: 'نص الزرار' },
        { kind: 'link', key: 'ctaHref', label: 'رابط الزرار' },
        {
            kind: 'select',
            key: 'layout',
            label: 'الشكل',
            options: [
                { value: 'full', label: 'صورة كاملة بنص فوقها' },
                { value: 'card', label: 'كارت بحواف مدوّرة' },
            ],
        },
        {
            kind: 'select',
            key: 'align',
            label: 'مكان النص',
            options: [
                { value: 'start', label: 'ناحية البداية' },
                { value: 'center', label: 'في النص' },
            ],
        },
    ],
    defaults: () => ({
        imageAlt: bi(''),
        image: media('collection', 1400),
        eyebrow: bi('جديدنا'),
        title: bi('أناقة [هادية] تناسب كل يوم'),
        subtitle: bi('قطع مختارة بعناية من خامات مريحة، تكمّل إطلالتك بكل ثقة.'),
        cta: bi('تسوّقي دلوقتي'),
        ctaHref: '/#shop',
        layout: 'card',
        align: 'start',
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const full = p.layout === 'full';
        const center = p.align === 'center';
        if (!p.image && !tr(p.title)) return null;
        const inner = (
            <div className={`bg-plum-950 relative isolate min-h-[26rem] overflow-hidden md:min-h-[32rem] ${full ? '' : 'rounded-[28px]'}`}>
                {p.image && <img {...imgAttrs(p.image, '100vw')} alt={tr(p.imageAlt) || plain(tr(p.title))} loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover" />}
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
                <div className={`relative z-10 flex min-h-[inherit] flex-col justify-end p-6 md:p-12 ${center ? 'items-center text-center' : 'items-start text-start'}`}>
                    {tr(p.eyebrow) && <Eyebrow light>{tr(p.eyebrow)}</Eyebrow>}
                    {tr(p.title) && (
                        <h2 className="font-ruqaa mt-3 max-w-xl text-[40px] leading-tight text-white md:text-[60px]">
                            <Highlight text={tr(p.title)} />
                        </h2>
                    )}
                    {tr(p.subtitle) && <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/85 md:text-[16px]">{tr(p.subtitle)}</p>}
                    {tr(p.cta) && (
                        <a
                            {...linkProps(p.ctaHref || '#')}
                            className="bg-gold-gradient mt-6 inline-flex min-h-12 items-center gap-2 rounded-full px-7 text-[15px] font-bold text-plum-950 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95"
                        >
                            {tr(p.cta)} <ArrowLeft className="size-5 ltr:rotate-180" />
                        </a>
                    )}
                </div>
            </div>
        );
        return full ? <section className="mt-12">{inner}</section> : <section className="mx-auto mt-12 max-w-6xl px-5">{inner}</section>;
    },
};
