import { REVIEW_NUMBERS } from '@/components/store/review-shot';
import { useTr } from '@/content/helpers';
import type { Bi, Field, SectionDef, SectionInstance } from '@/content/types';
import { bi } from '@/content/types';
import StoreLayout, { WhatsAppIcon } from '@/layouts/store-layout';
import { waLink } from '@/lib/store';
import type { StoreShared } from '@/types/store';
import { Head, usePage } from '@inertiajs/react';
import { ArrowLeft, Flag, Layers as LayersIcon, Package, Palette, Scissors, Shirt, Truck } from 'lucide-react';
import type { ReactNode } from 'react';
import { LOOKS, media } from '../types';
import { type BoxProps, StoryBox } from './cover';
import { ChapterNav } from './nav';
import {
    Categories,
    Chapter,
    type ChapterProps,
    Collection,
    type ColourExtra,
    type CutExtra,
    type DoorExtra,
    DoorSteps,
    DyeDoor,
    DyePots,
    type KhimarExtra,
    Layers,
    Looks,
} from './stations';
import { ArchDefs, ATELIER, Khatam, Lnk, Reveal, StoryProvider } from './story';

/* ───────────────────────── the shell ───────────────────────── */

/** StoreLayout with the header over the box, the shared arch clip-path, the story state and the chapter navigation. */
export function AtelierShell({ children }: { children: ReactNode }) {
    return (
        <StoreLayout overlayHeader>
            <Head title="" />
            <ArchDefs />
            <StoryProvider>
                {children}
                <ChapterNav />
            </StoryProvider>
        </StoreLayout>
    );
}

/* ───────────────────────── start: the box ───────────────────────── */

const box: SectionDef<BoxProps> = {
    type: 'atelier.box',
    label: 'العلبة (البداية)',
    description: 'علبة بغطاء بتتفتح بالسكرول وتكشف لوحة المحطات',
    icon: Package,
    fields: [
        { kind: 'plain', key: 'brand', label: 'الاسم الصغير فوق الغطاء' },
        { kind: 'image', key: 'logoImage', label: 'اللوجو على الغطاء' },
        { kind: 'plain', key: 'logoAlt', label: 'وصف اللوجو' },
        { kind: 'text', key: 'lidTitle', label: 'عنوان الغطاء' },
        { kind: 'text', key: 'lidSub', label: 'سطر تحت العنوان' },
        { kind: 'text', key: 'lidLabel', label: 'وصف زرار فتح العلبة (لقارئ الشاشة)' },
        { kind: 'text', key: 'startLabel', label: 'اسم مربع البداية' },
        { kind: 'text', key: 'endLabel', label: 'اسم مربع النهاية' },
        { kind: 'text', key: 'hintA', label: 'الجملة قبل فتح العلبة' },
        { kind: 'text', key: 'hintB', label: 'الجملة بعد فتح العلبة' },
        { kind: 'text', key: 'startBtn', label: 'الزرار الأول' },
        { kind: 'link', key: 'startHref', label: 'رابط الزرار الأول' },
        { kind: 'text', key: 'shopBtn', label: 'الزرار التاني' },
        { kind: 'link', key: 'shopHref', label: 'رابط الزرار التاني' },
    ],
    defaults: () => ({
        brand: 'SUMU · ATELIER',
        logoImage: '/media/logo-lockup-gold.png',
        logoAlt: 'SUMU',
        lidTitle: bi('من الخيط للخمار'),
        lidSub: bi('حكاية في 6 محطات'),
        lidLabel: bi('افتحي العلبة'),
        startLabel: bi('البداية'),
        endLabel: bi('النهاية'),
        hintA: bi('مرّري لتحت علشان تفتحي العلبة'),
        hintB: bi('اضغطي أي مربع… أو ابدئي من الأول'),
        startBtn: bi('ابدئي الحكاية'),
        startHref: '#at-ch-1',
        shopBtn: bi('تسوّقي على طول'),
        shopHref: '/c/khimar',
    }),
    Component: ({ props }) => <StoryBox p={props} />,
};

/* ───────────────────────── the six chapters ───────────────────────── */

const chapterFields = (extra: Field[] = []): Field[] => [
    { kind: 'image', key: 'doorImage', label: 'صورة الباب', aspect: '3/4' },
    { kind: 'text', key: 'doorAlt', label: 'وصف صورة الباب' },
    { kind: 'text', key: 'doorLabel', label: 'الاسم تحت الباب' },
    { kind: 'text', key: 'kicker', label: 'السطر الصغير جنب الرقم' },
    { kind: 'text', key: 'titleStart', label: 'العنوان (الكلمة الأولى)' },
    { kind: 'text', key: 'titleEm', label: 'العنوان (الكلمة المزخرفة)' },
    { kind: 'text', key: 'headline', label: 'عنوان الميزة' },
    { kind: 'textarea', key: 'text', label: 'وصف الميزة' },
    { kind: 'image', key: 'detailImage', label: 'صورة التفصيلة', aspect: '3/4' },
    { kind: 'text', key: 'detailAlt', label: 'وصف صورة التفصيلة' },
    ...extra,
];

const thread: SectionDef<ChapterProps> = {
    type: 'atelier.thread',
    label: 'المحطة 1 · الخيط',
    description: 'باب مقوّس بصورة وعنوان وميزة',
    icon: Package,
    fields: chapterFields(),
    defaults: () => ({
        doorImage: ATELIER.thread,
        doorAlt: bi('بكر خيوط'),
        doorLabel: bi('الخيط'),
        kicker: bi('كل حكاية بتبدأ بخيط'),
        titleStart: bi('خيط'),
        titleEm: bi('مختار بعناية'),
        headline: bi('ما بتوبّرش'),
        text: bi('شكلها يفضل جديد غسلة ورا غسلة.'),
        detailImage: ATELIER.rolls,
        detailAlt: bi('توبات قماش'),
    }),
    Component: ({ props }) => <Chapter n={1} p={props} />,
};

const weave: SectionDef<ChapterProps> = {
    type: 'atelier.weave',
    label: 'المحطة 2 · النسيج',
    description: 'باب مقوّس بصورة وعنوان وميزة',
    icon: LayersIcon,
    fields: chapterFields(),
    defaults: () => ({
        doorImage: ATELIER.loom,
        doorAlt: bi('نول نسيج'),
        doorLabel: bi('النسيج'),
        kicker: bi('الخيوط بتتشد جنب بعض'),
        titleStart: bi('نسيج'),
        titleEm: bi('بيستر'),
        headline: bi('كثيفة ومش شفافة'),
        text: bi('خيوط متقاربة بتستر من غير ما تتقل.'),
        detailImage: media('studio-navy', 700),
        detailAlt: bi('خامة سمو الكثيفة'),
    }),
    Component: ({ props }) => <Chapter n={2} tone="linen" p={props} />,
};

interface ColourProps extends ChapterProps, ColourExtra {}

const colour: SectionDef<ColourProps> = {
    type: 'atelier.colour',
    label: 'المحطة 3 · اللون',
    description: 'باب مقوّس + اختيار اللون من ألوان المتجر',
    icon: Palette,
    fields: chapterFields([
        { kind: 'toggle', key: 'showPots', label: 'إظهار اختيار الألوان' },
        { kind: 'text', key: 'potsTitle', label: 'عنوان اختيار اللون' },
        { kind: 'text', key: 'potsCount', label: 'عدد الألوان', hint: 'اكتبي :count مكان العدد' },
        { kind: 'textarea', key: 'potsHint', label: 'جملة تحت العنوان' },
        { kind: 'text', key: 'zoomHint', label: 'كلمة التكبير' },
    ]),
    defaults: () => ({
        doorImage: ATELIER.dye,
        doorAlt: bi('كروت خيوط مصبوغة'),
        doorLabel: bi('اللون'),
        kicker: bi('الصبغة اللي بتعيش'),
        titleStart: bi('لون'),
        titleEm: bi('ما بيبهتش'),
        headline: bi('ألوان ثابتة'),
        text: bi('صبغة ثابتة مع الغسيل والشمس.'),
        detailImage: media('look-4', 700),
        detailAlt: bi('إطلالة من سمو'),
        showPots: true,
        potsTitle: bi('اختاري لونك'),
        potsCount: bi(':count لون'),
        potsHint: bi('كل لون هنا موجود فعلًا… اضغطي وشوفيه على الخمار.'),
        zoomHint: bi('اضغطي للتكبير'),
    }),
    Component: ({ props, data }) => {
        const tr = useTr();
        return (
            <Chapter n={3} p={props} door={<DyeDoor palette={data.palette} image={props.doorImage} alt={tr(props.doorAlt)} />}>
                {props.showPots && data.palette.length > 0 && <DyePots palette={data.palette} p={props} />}
            </Chapter>
        );
    },
};

interface CutProps extends ChapterProps, CutExtra {}

const cut: SectionDef<CutProps> = {
    type: 'atelier.cut',
    label: 'المحطة 4 · القصّة',
    description: 'باب مقوّس + صور بتتفرد كطبقات بالسكرول',
    icon: Scissors,
    fields: chapterFields([
        {
            kind: 'list',
            key: 'layers',
            label: 'صور الطبقات',
            itemLabel: 'صورة',
            max: 3,
            hint: 'الأفضل 3 صور',
            fields: [{ kind: 'image', key: 'image', label: 'الصورة', aspect: '3/4' }],
            newItem: () => ({ image: media('look-5', 700) }),
        },
        { kind: 'text', key: 'layersAlt', label: 'وصف صور الطبقات' },
        { kind: 'text', key: 'layersHint', label: 'الجملة تحت الصور' },
    ]),
    defaults: () => ({
        doorImage: ATELIER.cutting,
        doorAlt: bi('ماكينة الخياطة'),
        doorLabel: bi('القصّة'),
        kicker: bi('المقص والإبرة'),
        titleStart: bi('طبقات'),
        titleEm: bi('بتنسدل'),
        headline: bi('قصّات بطبقات'),
        text: bi('بتتحرك معاكي بنعومة، وبتشطيب متقن.'),
        detailImage: ATELIER.sewing,
        detailAlt: bi('إبرة وخيط'),
        layers: [{ image: media('look-5', 700) }, { image: media('look-1', 700) }, { image: media('look-3', 700) }],
        layersAlt: bi('إطلالة من سمو'),
        layersHint: bi('مرّري… والطبقات تتفرد'),
    }),
    Component: ({ props }) => (
        <Chapter n={4} tone="linen" p={props}>
            {props.layers.length > 0 && <Layers p={props} />}
        </Chapter>
    ),
};

interface KhimarProps extends ChapterProps, KhimarExtra {}

const khimar: SectionDef<KhimarProps> = {
    type: 'atelier.khimar',
    label: 'المحطة 5 · الخمار',
    description: 'الكوليكشن والإطلالات والأقسام من المتجر',
    icon: Shirt,
    fields: chapterFields([
        { kind: 'toggle', key: 'showCollection', label: 'إظهار القطع' },
        { kind: 'text', key: 'collectionTitle', label: 'عنوان القطع' },
        { kind: 'number', key: 'limit', label: 'عدد القطع', min: 0, max: 60, hint: '0 = كل القطع' },
        { kind: 'toggle', key: 'showLooks', label: 'إظهار الإطلالات' },
        { kind: 'text', key: 'looksTitleStart', label: 'عنوان الإطلالات (الكلمة الأولى)' },
        { kind: 'text', key: 'looksTitleEm', label: 'عنوان الإطلالات (الكلمة المزخرفة)' },
        { kind: 'text', key: 'looksHint', label: 'جملة تحت عنوان الإطلالات' },
        { kind: 'text', key: 'looksAlt', label: 'وصف صور الإطلالات' },
        {
            kind: 'list',
            key: 'looks',
            label: 'الإطلالات',
            itemLabel: 'إطلالة',
            max: 12,
            fields: [
                { kind: 'image', key: 'image', label: 'الصورة', aspect: '3/4' },
                { kind: 'plain', key: 'product', label: 'المنتج (الاسم في الرابط)' },
                { kind: 'plain', key: 'color', label: 'اللون' },
            ],
            newItem: () => ({ image: media('look-1', 700), product: 'khimar-round', color: '' }),
        },
        { kind: 'toggle', key: 'showCategories', label: 'إظهار الأقسام' },
        { kind: 'text', key: 'categoriesTitle', label: 'عنوان الأقسام' },
    ]),
    defaults: () => ({
        doorImage: media('look-3', 700),
        doorAlt: bi('خمار من سمو'),
        doorLabel: bi('الخمار'),
        kicker: bi('القطعة خرجت من الأتيليه'),
        titleStart: bi('القطعة'),
        titleEm: bi('جاهزة'),
        headline: bi('خمارات ونقابات'),
        text: bi('وكل ما يخص الزي الشرعي، بخامات مريحة وتصميمات راقية.'),
        detailImage: media('cat-niqab', 700),
        detailAlt: bi('نقاب'),
        showCollection: true,
        collectionTitle: bi('القطع اللي خرجت من الأتيليه'),
        limit: 0,
        showLooks: true,
        looksTitleStart: bi('اتلبس'),
        looksTitleEm: bi('في كل مشوار'),
        looksHint: bi('اسحبي… واضغطي على أي صورة تشوفيها كاملة'),
        looksAlt: bi('إطلالة من سمو'),
        looks: LOOKS.map((l) => ({ image: media(l.image, 700), product: l.product, color: l.color })),
        showCategories: true,
        categoriesTitle: bi('أقسام الأتيليه'),
    }),
    Component: ({ props, data }) => {
        const tr = useTr();
        const products = props.limit > 0 ? data.products.slice(0, props.limit) : data.products;
        return (
            <Chapter n={5} tone="night" light p={props}>
                {props.showCollection && <Collection products={products} title={tr(props.collectionTitle)} />}
                {props.showLooks && props.looks.length > 0 && <Looks products={data.products} p={props} />}
                {props.showCategories && <Categories categories={data.categories} title={tr(props.categoriesTitle)} />}
            </Chapter>
        );
    },
};

interface DoorProps extends ChapterProps, DoorExtra {}

const door: SectionDef<DoorProps> = {
    type: 'atelier.door',
    label: 'المحطة 6 · لحد بابك',
    description: 'الدفع عند الاستلام وخطوات الطلب وآراء العميلات',
    icon: Truck,
    fields: chapterFields([
        {
            kind: 'list',
            key: 'steps',
            label: 'خطوات الطلب',
            itemLabel: 'خطوة',
            max: 6,
            fields: [
                { kind: 'text', key: 'title', label: 'العنوان' },
                { kind: 'text', key: 'text', label: 'الوصف' },
            ],
            newItem: () => ({ title: bi(''), text: bi('') }),
        },
        { kind: 'toggle', key: 'showReviews', label: 'إظهار آراء العميلات' },
        { kind: 'text', key: 'reviewsTitleStart', label: 'عنوان الآراء (الكلمة الأولى)' },
        { kind: 'text', key: 'reviewsTitleEm', label: 'عنوان الآراء (الكلمة المزخرفة)' },
        { kind: 'text', key: 'reviewsHint', label: 'جملة تحت عنوان الآراء' },
    ]),
    defaults: () => ({
        doorImage: media('look-6', 700),
        doorAlt: bi('إطلالة من سمو'),
        doorLabel: bi('لحد بابك'),
        kicker: bi('من الأتيليه لإيدك'),
        titleStart: bi('لحد'),
        titleEm: bi('بابك'),
        headline: bi('الدفع عند الاستلام'),
        text: bi('لكل محافظات مصر، وبنأكد طلبك معاكي على واتساب قبل الشحن.'),
        detailImage: media('hero-alt', 700),
        detailAlt: bi('إطلالة من سمو'),
        steps: [
            { title: bi('اختاري الموديل واللون'), text: bi('وضيفي أكتر من لون في نفس الطلب.') },
            { title: bi('نأكد معاكي على واتساب'), text: bi('رسالة تأكيد قبل الشحن.') },
            { title: bi('ادفعي لما يوصلك'), text: bi('الدفع عند الاستلام لكل محافظات مصر.') },
        ],
        showReviews: true,
        reviewsTitleStart: bi('من'),
        reviewsTitleEm: bi('رسايلكم'),
        reviewsHint: bi('اضغطي على أي رسالة تقريها كاملة'),
    }),
    Component: ({ props }) => (
        <Chapter n={6} p={props}>
            <DoorSteps p={props} reviewNumbers={REVIEW_NUMBERS} />
        </Chapter>
    ),
};

/* ───────────────────────── the end ───────────────────────── */

interface EndProps {
    tag: Bi;
    title: Bi;
    text: Bi;
    cta: Bi;
    ctaHref: string;
    waLabel: Bi;
    waMessage: Bi;
    note: Bi;
}

const end: SectionDef<EndProps> = {
    type: 'atelier.end',
    label: 'النهاية · دعوة للتسوّق',
    description: 'ختام الحكاية بزرار الكوليكشن وواتساب',
    icon: Flag,
    fields: [
        { kind: 'text', key: 'tag', label: 'الكلمة في المربع' },
        { kind: 'text', key: 'title', label: 'العنوان' },
        { kind: 'textarea', key: 'text', label: 'الوصف' },
        { kind: 'text', key: 'cta', label: 'نص الزرار الأساسي' },
        { kind: 'link', key: 'ctaHref', label: 'رابط الزرار الأساسي' },
        { kind: 'text', key: 'waLabel', label: 'نص زرار واتساب', hint: 'بيظهر لو رقم واتساب متسجل في الإعدادات' },
        { kind: 'text', key: 'waMessage', label: 'رسالة واتساب الجاهزة' },
        { kind: 'text', key: 'note', label: 'الجملة الصغيرة تحت' },
    ],
    defaults: () => ({
        tag: bi('النهاية'),
        title: bi('دورك تختاري'),
        text: bi('من الخيط لحد بابك… اختاري لونك وموديلك، والباقي علينا.'),
        cta: bi('اكتشفي الكوليكشن'),
        ctaHref: '/c/khimar',
        waLabel: bi('اسألينا على واتساب'),
        waMessage: bi('السلام عليكم، عندي استفسار'),
        note: bi('الدفع عند الاستلام لكل محافظات مصر'),
    }),
    Component: ({ props: p }) => {
        const tr = useTr();
        const { store } = usePage<{ store: StoreShared }>().props;
        return (
            <section id="at-end" data-station={7} className="at-tone-night at-end relative scroll-mt-16 overflow-hidden">
                <div className="mx-auto flex max-w-3xl flex-col items-center px-6 pt-24 pb-24 text-center md:pt-32">
                    <Reveal className="flex flex-col items-center">
                        <span className="at-space at-space-night font-ruqaa inline-grid h-12 place-items-center rounded-md px-5 text-2xl">{tr(p.tag)}</span>
                        <h2 className="font-ruqaa text-gold-gradient mt-6 text-[52px] leading-tight md:text-[76px]">{tr(p.title)}</h2>
                        <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-white/70">{tr(p.text)}</p>
                    </Reveal>
                    <Reveal delay={0.15} className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
                        <Lnk href={p.ctaHref} className="at-btn at-btn-gold">
                            {tr(p.cta)} <ArrowLeft className="size-4 ltr:rotate-180" />
                        </Lnk>
                        {store.whatsapp && (
                            <a href={waLink(store.whatsapp, tr(p.waMessage))} target="_blank" rel="noopener" className="at-btn at-btn-ghost">
                                <WhatsAppIcon className="size-5" /> {tr(p.waLabel)}
                            </a>
                        )}
                    </Reveal>
                    <p className="mt-8 text-sm text-white/50">{tr(p.note)}</p>
                    <div className="mt-16 flex flex-col items-center gap-4" aria-hidden>
                        <span className="h-12 w-px bg-gradient-to-b from-transparent to-[var(--at-gold)]/70" />
                        <Khatam className="size-6 text-[var(--at-gold)]" />
                    </div>
                </div>
            </section>
        );
    },
};

/* ───────────────────────── registry ───────────────────────── */

export const atelierSections: SectionDef[] = [box, thread, weave, colour, cut, khimar, door, end];

export const atelierDefaultLayout = (): SectionInstance[] =>
    ['box', 'thread', 'weave', 'colour', 'cut', 'khimar', 'door', 'end'].map((name) => ({ id: `atelier-${name}`, type: `atelier.${name}`, props: {} }));
