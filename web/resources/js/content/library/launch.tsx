import { Highlight, imgAttrs, linkProps, plain, useTr } from '@/content/helpers';
import type { Bi, SectionDef } from '@/content/types';
import { bi } from '@/content/types';
import { media } from '@/themes/types';
import { ArrowLeft, Hourglass } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Eyebrow } from './shared';

interface P {
    image: string;
    eyebrow: Bi;
    title: Bi;
    body: Bi;
    date: string;
    cta: Bi;
    ctaHref: string;
}

/** Launch moment: midnight (Cairo) at the start of the chosen day. */
const launchAt = (date: string) => (date ? new Date(`${date}T00:00:00+02:00`).getTime() : NaN);

function Countdown({ left }: { left: number | null }) {
    const tr = useTr();
    const parts = [
        { label: 'يوم', v: left === null ? null : Math.floor(left / 86_400_000) },
        { label: 'ساعة', v: left === null ? null : Math.floor(left / 3_600_000) % 24 },
        { label: 'دقيقة', v: left === null ? null : Math.floor(left / 60_000) % 60 },
    ];
    return (
        <div className="mt-6 flex gap-3" role="timer" aria-live="off">
            {parts.map((x) => (
                <div key={x.label} className="bg-card min-w-[4.5rem] flex-1 rounded-2xl border px-2 py-3 text-center md:max-w-24 md:flex-none">
                    <div className="font-display text-gold-600 text-3xl font-bold tabular-nums" dir="ltr">
                        {x.v === null ? '--' : String(x.v).padStart(2, '0')}
                    </div>
                    <div className="text-muted-foreground mt-0.5 text-[12px]">{tr(bi(x.label))}</div>
                </div>
            ))}
        </div>
    );
}

export const launch: SectionDef<P> = {
    type: 'lib.launch',
    label: 'إطلاق كوليكشن',
    description: 'عدّاد تنازلي لحد تاريخ الإطلاق، وبعدها بيظهر زرار',
    icon: Hourglass,
    fields: [
        { kind: 'image', key: 'image', label: 'الصورة', aspect: '4/5' },
        { kind: 'text', key: 'eyebrow', label: 'العنوان الصغير' },
        { kind: 'text', key: 'title', label: 'العنوان', hint: 'حطي الكلمة الدهبي بين [ ]' },
        { kind: 'textarea', key: 'body', label: 'الكلام' },
        { kind: 'date', key: 'date', label: 'تاريخ الإطلاق' },
        { kind: 'text', key: 'cta', label: 'نص الزرار بعد الإطلاق' },
        { kind: 'link', key: 'ctaHref', label: 'رابط الزرار' },
    ],
    defaults: () => {
        const d = new Date(Date.now() + 14 * 86_400_000);
        return {
            image: media('cover', 1400),
            eyebrow: bi('قريبًا'),
            title: bi('الكوليكشن الجديد [على الأبواب]'),
            body: bi('ألوان وقصّات جديدة بنجهزها ليكي. خليكي معانا وكوني أول من يشوفها.'),
            date: d.toISOString().slice(0, 10),
            cta: bi('تسوّقي الكوليكشن'),
            ctaHref: '/#shop',
        };
    },
    Component: ({ props: p }) => {
        const tr = useTr();
        const [now, setNow] = useState<number | null>(null);
        useEffect(() => {
            setNow(Date.now());
            const id = setInterval(() => setNow(Date.now()), 30_000);
            return () => clearInterval(id);
        }, []);
        const target = launchAt(p.date);
        const hasDate = !Number.isNaN(target);
        // Until mounted (now === null) the countdown renders placeholders, so server and client HTML match.
        const launched = now !== null && hasDate && now >= target;
        if (!p.image && !tr(p.title)) return null;
        return (
            <section className="mx-auto mt-14 max-w-6xl px-5">
                <div className="bg-card grid overflow-hidden rounded-[28px] border md:grid-cols-2">
                    {p.image && <img {...imgAttrs(p.image, '(min-width: 768px) 50vw, 100vw')} alt={plain(tr(p.title))} loading="lazy" className="aspect-[4/3] h-full w-full object-cover md:aspect-auto md:min-h-[26rem]" />}
                    <div className={`flex flex-col justify-center p-6 md:p-12 ${p.image ? '' : 'md:col-span-2'}`}>
                        {tr(p.eyebrow) && <Eyebrow>{launched ? tr(bi('وصلت')) : tr(p.eyebrow)}</Eyebrow>}
                        {tr(p.title) && (
                            <h2 className="font-display mt-2 text-[30px] leading-tight font-bold text-plum-900 md:text-[40px]">
                                <Highlight text={tr(p.title)} />
                            </h2>
                        )}
                        {tr(p.body) && <p className="text-muted-foreground mt-3 leading-loose">{tr(p.body)}</p>}
                        {launched || !hasDate ? (
                            tr(p.cta) && (
                                <a
                                    {...linkProps(p.ctaHref || '#')}
                                    className="focus-visible:outline-gold-500 mt-6 inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-plum-900 px-7 text-[15px] font-bold text-gold-300 transition focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95"
                                >
                                    {tr(p.cta)} <ArrowLeft className="size-5 ltr:rotate-180" />
                                </a>
                            )
                        ) : (
                            <Countdown left={now === null ? null : target - now} />
                        )}
                    </div>
                </div>
            </section>
        );
    },
};
