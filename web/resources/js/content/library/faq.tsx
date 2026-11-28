import { useTr } from '@/content/helpers';
import type { Bi, SectionDef } from '@/content/types';
import { bi } from '@/content/types';
import { Head } from '@inertiajs/react';
import { ChevronDown, CircleHelp } from 'lucide-react';
import { Head2, headFields } from './shared';

interface P {
    eyebrow: Bi;
    title: Bi;
    items: { q: Bi; a: Bi }[];
}

export const faq: SectionDef<P> = {
    type: 'lib.faq',
    label: 'أسئلة وإجابات',
    description: 'أسئلة شائعة بتفتح وتقفل، ومفهومة لمحركات البحث',
    icon: CircleHelp,
    fields: [
        ...headFields,
        {
            kind: 'list',
            key: 'items',
            label: 'الأسئلة',
            itemLabel: 'سؤال',
            max: 20,
            fields: [
                { kind: 'text', key: 'q', label: 'السؤال' },
                { kind: 'textarea', key: 'a', label: 'الإجابة' },
            ],
            newItem: () => ({ q: bi(''), a: bi('') }),
        },
    ],
    defaults: () => ({
        eyebrow: bi('محتاجة تعرفي أكتر؟'),
        title: bi('أسئلة بتتسأل كتير'),
        items: [
            { q: bi('الدفع بيتم إزاي؟'), a: bi('الدفع عند الاستلام لكل محافظات مصر، تفحصي طلبك وتدفعي للمندوب.') },
            { q: bi('الشحن بياخد قد إيه؟'), a: bi('عادةً من يومين لخمسة أيام عمل حسب المحافظة، ومصاريف الشحن بتظهر لك قبل تأكيد الطلب.') },
            { q: bi('ينفع أستبدل أو أرجّع؟'), a: bi('أكيد، لو في أي مشكلة كلمينا على واتساب وهنساعدك في الاستبدال.') },
            { q: bi('إزاي أختار الألوان؟'), a: bi('كل منتج ليه صور لألوانه المتاحة، وتقدري تضيفي أكتر من لون في نفس الطلب.') },
        ],
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const items = p.items.filter((x) => tr(x.q) && tr(x.a));
        if (items.length === 0) return null;
        const ld = {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: items.map((x) => ({ '@type': 'Question', name: tr(x.q), acceptedAnswer: { '@type': 'Answer', text: tr(x.a) } })),
        };
        return (
            <section className="mx-auto mt-14 max-w-3xl px-5">
                <Head>
                    <script type="application/ld+json" key="faq-ld">
                        {JSON.stringify(ld).replace(/</g, '\\u003c')}
                    </script>
                </Head>
                <Head2 eyebrow={tr(p.eyebrow)} title={tr(p.title)} center />
                <div className="space-y-3">
                    {items.map((x, i) => (
                        <details key={i} className="group bg-card open:border-gold-400 rounded-2xl border transition-colors">
                            <summary className="focus-visible:outline-gold-500 flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 font-semibold text-plum-900 focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
                                {tr(x.q)}
                                <ChevronDown className="text-gold-600 size-5 shrink-0 transition-transform group-open:rotate-180" />
                            </summary>
                            <p className="text-muted-foreground px-5 pb-5 leading-loose whitespace-pre-line">{tr(x.a)}</p>
                        </details>
                    ))}
                </div>
            </section>
        );
    },
};
