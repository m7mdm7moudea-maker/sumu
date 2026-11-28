import { useTr } from '@/content/helpers';
import type { Bi, SectionDef } from '@/content/types';
import { bi } from '@/content/types';
import { WhatsAppIcon } from '@/layouts/store-layout';
import type { StoreShared } from '@/types/store';
import { usePage } from '@inertiajs/react';
import { MessageCircle } from 'lucide-react';

interface P {
    title: Bi;
    body: Bi;
    cta: Bi;
    message: Bi;
    /** empty = the store WhatsApp number (Settings) */
    number: string;
}

/** Digits only, international format: Egyptian 01xxxxxxxxx → 201xxxxxxxxx. */
export function waNumber(raw: string): string {
    let d = raw.replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('0')) d = '20' + d.slice(1);
    return d;
}

export const whatsapp: SectionDef<P> = {
    type: 'lib.whatsapp',
    label: 'تواصل واتساب',
    description: 'دعوة للتواصل بزرار واتساب برسالة جاهزة',
    icon: MessageCircle,
    fields: [
        { kind: 'text', key: 'title', label: 'العنوان' },
        { kind: 'textarea', key: 'body', label: 'الكلام' },
        { kind: 'text', key: 'cta', label: 'نص الزرار' },
        { kind: 'text', key: 'message', label: 'الرسالة الجاهزة', hint: 'بتظهر مكتوبة جاهزة في واتساب' },
        { kind: 'plain', key: 'number', label: 'رقم واتساب مختلف (اختياري)', hint: 'فاضي = رقم المتجر من الإعدادات. مثال: 01012345678' },
    ],
    defaults: () => ({
        title: bi('محتارة في الاختيار؟'),
        body: bi('كلمينا على واتساب ونساعدك تختاري اللون والمقاس المناسب ليكي.'),
        cta: bi('تواصلي معانا على واتساب'),
        message: bi('السلام عليكم، عايزة أستفسر عن منتجات سُمو'),
        number: '',
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const { store } = usePage<{ store: StoreShared }>().props;
        const own = p.number ? waNumber(p.number) : '';
        const num = own.length >= 8 ? own : store?.whatsapp ? waNumber(store.whatsapp) : '';
        if (!num) return null;
        const href = `https://wa.me/${num}?text=${encodeURIComponent(tr(p.message))}`;
        return (
            <section className="mx-auto mt-14 max-w-6xl px-5">
                <div className="bg-plum-900 relative overflow-hidden rounded-[28px] px-6 py-10 text-center md:py-14">
                    <WhatsAppIcon className="text-gold-300/10 pointer-events-none absolute -end-6 -top-6 size-40" />
                    <div className="relative">
                        {tr(p.title) && <h2 className="font-display text-[28px] leading-tight font-bold text-gold-300 md:text-[36px]">{tr(p.title)}</h2>}
                        {tr(p.body) && <p className="mx-auto mt-3 max-w-md leading-loose text-ivory/80">{tr(p.body)}</p>}
                        {tr(p.cta) && (
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-gold-gradient mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-bold text-plum-950 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95"
                            >
                                <WhatsAppIcon className="size-5" /> {tr(p.cta)}
                            </a>
                        )}
                    </div>
                </div>
            </section>
        );
    },
};
