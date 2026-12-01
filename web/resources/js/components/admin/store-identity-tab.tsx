import { Field } from '@/components/admin/field';
import { formGrid, FormSection, SaveBar, textareaClass } from '@/components/admin/form-kit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { router, useForm, usePage } from '@inertiajs/react';
import { ImagePlus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';

type Bi = { ar: string; en: string };

export interface BrandSlot {
    url: string;
    custom: boolean;
    default: string;
}

export interface StoreIdentity {
    texts: Record<string, Bi>;
    limits: Record<string, number>;
    en_defaults: { texts: Record<string, string>; announcement: string[] };
    email: string | null;
    announcement: { enabled: boolean; items: Bi[] };
    deposit_amount: number;
    max_qty: number;
    brand: Record<string, BrandSlot>;
}

const MAX_MESSAGES = 6;

const Card = ({ title, hint, className, children }: { title: string; hint?: string; className?: string; children: React.ReactNode }) => (
    <FormSection title={title} description={hint} className={className}>
        {children}
    </FormSection>
);

const textareaCls = `${textareaClass} leading-relaxed`;

/** Arabic + English inputs, side by side from md up, stacked on phones. */
function BiField({
    label,
    value,
    onChange,
    error,
    errorEn,
    max,
    enPlaceholder,
    multiline,
    optional,
}: {
    label: string;
    value: Bi;
    onChange: (v: Bi) => void;
    error?: string;
    errorEn?: string;
    max?: number;
    enPlaceholder?: string;
    multiline?: boolean;
    optional?: boolean;
}) {
    const common = { maxLength: max };
    return (
        <div className="grid gap-1.5">
            <span className="text-sm leading-none font-medium">
                {label} {optional && <span className="text-muted-foreground text-xs font-normal">(اختياري، يظهر لما تكتبيه)</span>}
            </span>
            <div className="grid gap-2 md:grid-cols-2">
                <div className="grid gap-1">
                    {multiline ? (
                        <textarea
                            rows={3}
                            aria-label={`${label} (عربي)`}
                            value={value.ar}
                            onChange={(e) => onChange({ ...value, ar: e.target.value })}
                            className={textareaCls}
                            {...common}
                        />
                    ) : (
                        <Input
                            aria-label={`${label} (عربي)`}
                            value={value.ar}
                            onChange={(e) => onChange({ ...value, ar: e.target.value })}
                            className="h-11"
                            {...common}
                        />
                    )}
                    <span className="text-muted-foreground text-[11px]">عربي</span>
                    {error && <p className="text-destructive text-xs">{error}</p>}
                </div>
                <div className="grid gap-1">
                    {multiline ? (
                        <textarea
                            rows={3}
                            dir="ltr"
                            aria-label={`${label} (English)`}
                            value={value.en}
                            placeholder={enPlaceholder}
                            onChange={(e) => onChange({ ...value, en: e.target.value })}
                            className={textareaCls}
                            {...common}
                        />
                    ) : (
                        <Input
                            dir="ltr"
                            aria-label={`${label} (English)`}
                            value={value.en}
                            placeholder={enPlaceholder}
                            onChange={(e) => onChange({ ...value, en: e.target.value })}
                            className="h-11"
                            {...common}
                        />
                    )}
                    <span className="text-muted-foreground text-[11px]">English (اختياري)</span>
                    {errorEn && <p className="text-destructive text-xs">{errorEn}</p>}
                </div>
            </div>
        </div>
    );
}

export default function StoreIdentityTab({ identity }: { identity: StoreIdentity }) {
    const form = useForm({
        texts: identity.texts,
        announcement: identity.announcement,
        email: identity.email ?? '',
        deposit_amount: String(identity.deposit_amount || ''),
        max_qty: String(identity.max_qty),
    });
    const err = form.errors as Record<string, string | undefined>;
    const { texts, announcement } = form.data;

    const setText = (key: string, v: Bi) => form.setData('texts', { ...texts, [key]: v });
    const text = (key: string, label: string, opts: { multiline?: boolean; optional?: boolean } = {}) => (
        <BiField
            label={label}
            value={texts[key]}
            onChange={(v) => setText(key, v)}
            error={err[`texts.${key}.ar`]}
            errorEn={err[`texts.${key}.en`]}
            max={identity.limits[key]}
            enPlaceholder={identity.en_defaults.texts[key] || undefined}
            {...opts}
        />
    );

    const setItems = (items: Bi[]) => form.setData('announcement', { ...announcement, items });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(route('admin.settings.identity'), { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };

    return (
        <div className="grid gap-4">
            <p className="text-muted-foreground text-sm leading-relaxed">
                كل النصوص دي بتظهر للزوار في المتجر. الحقول معبّاة بالنص الحالي، فمفيش حاجة هتتغير غير لما تعدّليها. الإنجليزي اختياري، ولو سبتيه فاضي
                بيظهر الترجمة الجاهزة.
            </p>

            <form onSubmit={submit} className={formGrid}>
                <Card title="الاسم والشعار">
                    {text('name', 'اسم المتجر')}
                    {text('tagline', 'الشعار النصي (تحت اللوجو)')}
                </Card>

                <Card className="lg:row-span-3" title="شريط الإعلانات" hint="الشريط المتحرك أعلى الصفحة. لو قفلتيه بيختفي خالص.">
                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={announcement.enabled}
                            onChange={(e) => form.setData('announcement', { ...announcement, enabled: e.target.checked })}
                            className="accent-plum-700 size-5 shrink-0"
                        />
                        <span className="font-medium">إظهار شريط الإعلانات</span>
                    </label>
                    {announcement.enabled && (
                        <div className="grid gap-4">
                            {announcement.items.map((item, i) => (
                                <div key={i} className="flex items-start gap-2">
                                    <div className="min-w-0 flex-1">
                                        <BiField
                                            label={`الرسالة ${i + 1}`}
                                            value={item}
                                            onChange={(v) => setItems(announcement.items.map((x, idx) => (idx === i ? v : x)))}
                                            error={err[`announcement.items.${i}.ar`]}
                                            errorEn={err[`announcement.items.${i}.en`]}
                                            max={80}
                                            enPlaceholder={identity.en_defaults.announcement[i]}
                                        />
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="mt-6 size-11 shrink-0"
                                        aria-label={`حذف الرسالة ${i + 1}`}
                                        disabled={announcement.items.length <= 1}
                                        onClick={() => setItems(announcement.items.filter((_, idx) => idx !== i))}
                                    >
                                        <Trash2 />
                                    </Button>
                                </div>
                            ))}
                            {err['announcement.items'] && <p className="text-destructive text-xs">{err['announcement.items']}</p>}
                            <Button
                                type="button"
                                variant="outline"
                                className="h-11"
                                disabled={announcement.items.length >= MAX_MESSAGES}
                                onClick={() => setItems([...announcement.items, { ar: '', en: '' }])}
                            >
                                <Plus /> إضافة رسالة ({announcement.items.length}/{MAX_MESSAGES})
                            </Button>
                        </div>
                    )}
                </Card>

                <Card title="الفوتر والتواصل">
                    {text('footer_blurb', 'نبذة عن المتجر', { multiline: true })}
                    {text('footer_address', 'العنوان', { optional: true })}
                    {text('footer_hours', 'مواعيد العمل', { optional: true })}
                    <Field label="البريد الإلكتروني (اختياري)" error={err.email}>
                        <Input
                            type="email"
                            inputMode="email"
                            dir="ltr"
                            placeholder="hello@example.com"
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            className="h-11"
                        />
                    </Field>
                    {text('copyright', 'نص الحقوق (السنة واسم SUMU بيتضافوا تلقائي)')}
                </Card>

                <Card title="صفحة المنتج والطلب">
                    {text('badge_cod', 'شارة صفحة المنتج (١)')}
                    {text('badge_shipping', 'شارة صفحة المنتج (٢)')}
                    {text('deposit_option', 'وصف خيار دفع العربون')}
                    {text('deposit_note', 'تعليمات تحويل العربون')}
                    <Field label="مبلغ العربون بالجنيه (للعرض فقط، 0 = بدون مبلغ)" error={err.deposit_amount}>
                        <Input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            value={form.data.deposit_amount}
                            onChange={(e) => form.setData('deposit_amount', e.target.value)}
                            className="h-11 sm:max-w-48"
                        />
                    </Field>
                    <Field label="أقصى كمية من القطعة الواحدة في الطلب (1 – 50)" error={err.max_qty}>
                        <Input
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={50}
                            value={form.data.max_qty}
                            onChange={(e) => form.setData('max_qty', e.target.value)}
                            className="h-11 sm:max-w-48"
                        />
                    </Field>
                    {text('thanks_message', 'رسالة صفحة الشكر بعد الطلب', { multiline: true })}
                    {text('price_on_request', 'بدل السعر لما السعر عند الطلب (سعر 0)')}
                    {text('ask_price_cta', 'زرار السؤال عن السعر (واتساب)')}
                    {text('ask_price_message', 'رسالة واتساب للسؤال عن السعر (:product الاسم، :color اللون، :link رابط المنتج)', { multiline: true })}
                    {text('badge_offer', 'شارة العرض على صورة المنتج')}
                    {text('badge_sold_out', 'شارة نفاد الكمية على صورة المنتج')}
                </Card>

                <Card title="جوجل" hint="الوصف اللي بيظهر في نتايج البحث ولما حد يشارك رابط المتجر.">
                    {text('seo_description', 'وصف المتجر الافتراضي', { multiline: true })}
                </Card>

                <SaveBar processing={form.processing} label="حفظ النصوص" dirty={form.isDirty} />
            </form>

            <Card
                title="الصور"
                hint="الصور بتتحفظ أول ما تختاريها (من غير زرار حفظ). PNG أو WebP أو JPG، أقل من 1 ميجا. لو معملتيش رفع بتفضل الصورة الأصلية."
            >
                <BrandImage slot="logo" label="لوجو الهيدر (ذهبي)" hint="بيظهر على الخلفيات الفاتحة" brand={identity.brand} />
                <BrandImage slot="logo_white" label="لوجو الهيدر (أبيض)" hint="بيظهر فوق الصور والخلفيات الغامقة" brand={identity.brand} dark />
                <BrandImage
                    slot="lockup"
                    label="لوجو الفوتر والقائمة (ذهبي)"
                    hint="النسخة الرأسية، على الخلفية الغامقة للفوتر"
                    brand={identity.brand}
                    dark
                />
                <BrandImage slot="lockup_white" label="لوجو الفوتر والقائمة (أبيض)" hint="النسخة الرأسية البيضاء" brand={identity.brand} dark />
                <BrandImage slot="favicon" label="أيقونة المتصفح" hint="PNG مربعة (مثلًا 64×64 أو أكبر)" brand={identity.brand} />
                <BrandImage
                    slot="og"
                    label="صورة المشاركة الافتراضية"
                    hint="بتظهر لما حد يبعت رابط المتجر على واتساب أو فيسبوك (يفضل 1200×630)"
                    brand={identity.brand}
                />
            </Card>
        </div>
    );
}

function BrandImage({
    slot,
    label,
    hint,
    brand,
    dark,
}: {
    slot: string;
    label: string;
    hint: string;
    brand: Record<string, BrandSlot>;
    dark?: boolean;
}) {
    const input = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const errors = usePage().props.errors as Record<string, string | undefined>;
    const [failed, setFailed] = useState(false);
    const item = brand[slot];

    const upload = (file: File | undefined) => {
        if (!file) return;
        setFailed(false);
        router.post(
            route('admin.settings.brand.upload', slot),
            { file },
            {
                forceFormData: true,
                preserveScroll: true,
                onStart: () => setBusy(true),
                onError: () => setFailed(true),
                onFinish: () => {
                    setBusy(false);
                    if (input.current) input.current.value = '';
                },
            },
        );
    };
    const reset = () => {
        if (!window.confirm('الرجوع للصورة الأصلية؟ الصورة المرفوعة هتتمسح.')) return;
        router.delete(route('admin.settings.brand.reset', slot), {
            preserveScroll: true,
            onStart: () => setBusy(true),
            onFinish: () => setBusy(false),
        });
    };

    return (
        <div className="flex items-center gap-3">
            <span
                className={cn('grid h-20 w-24 shrink-0 place-items-center overflow-hidden rounded-lg border p-1', dark ? 'bg-plum-950' : 'bg-ivory')}
            >
                <img src={item.url} alt={label} className="max-h-full max-w-full object-contain" />
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{label}</p>
                <p className="text-muted-foreground text-xs leading-relaxed">{hint}</p>
                {failed && errors.file && <p className="text-destructive mt-1 text-xs">{errors.file}</p>}
                <div className="mt-2 flex flex-wrap gap-2">
                    <input
                        ref={input}
                        type="file"
                        accept={slot === 'favicon' ? 'image/png' : 'image/png,image/webp,image/jpeg'}
                        className="hidden"
                        aria-label={label}
                        onChange={(e) => upload(e.target.files?.[0])}
                    />
                    <Button type="button" variant="outline" size="sm" className="h-10" disabled={busy} onClick={() => input.current?.click()}>
                        <ImagePlus /> {item.custom ? 'تغيير' : 'رفع صورة'}
                    </Button>
                    {item.custom && (
                        <Button type="button" variant="ghost" size="sm" className="h-10" disabled={busy} onClick={reset}>
                            <RotateCcw /> رجوع للأصلي
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
