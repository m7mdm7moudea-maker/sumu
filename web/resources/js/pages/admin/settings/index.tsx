import { Field } from '@/components/admin/field';
import { formGrid, FormSection, SaveBar, SectionTabs, textareaClass, useHashTab } from '@/components/admin/form-kit';
import StoreIdentityTab, { type StoreIdentity } from '@/components/admin/store-identity-tab';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/utils';
import { THEMES } from '@/themes';
import type { ThemeName } from '@/themes/types';
import { router, useForm } from '@inertiajs/react';
import { Check, Eye, RotateCcw } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';

interface Info {
    whatsapp: string | null;
    phone: string | null;
    instapay: string | null;
    vodafone_cash: string | null;
    facebook: string | null;
    instagram: string | null;
    pixel_id: string | null;
}

interface Governorate {
    id: number;
    name: string;
    shipping_fee: number;
    is_active: boolean;
}

interface WhatsAppSettings {
    labels: Record<string, string>;
    templates: Record<string, string>;
    defaults: Record<string, string>;
    placeholders: Record<string, string>;
    allowed: Record<string, string[]>;
    samples: Record<string, string>;
}

interface Props {
    settings: { store_theme: ThemeName; theme_switcher: boolean; info: Info };
    themes: ThemeName[];
    governorates: Governorate[];
    whatsapp: WhatsAppSettings;
    identity: StoreIdentity;
}

const TABS = [
    { id: 'design', label: 'التصميم' },
    { id: 'info', label: 'التواصل والدفع' },
    { id: 'shipping', label: 'الشحن' },
    { id: 'whatsapp', label: 'رسائل واتساب' },
    { id: 'identity', label: 'الهوية والنصوص' },
] as const;

export default function SettingsIndex({ settings, themes, governorates, whatsapp, identity }: Props) {
    const [tab, setTab] = useHashTab(TABS.map((t) => t.id));

    return (
        <AdminLayout title="إعدادات المتجر">
            <SectionTabs tabs={[...TABS]} value={tab} onChange={setTab} />

            {tab === 'design' && <DesignTab active={settings.store_theme} switcher={settings.theme_switcher} themes={themes} />}
            {tab === 'info' && <InfoTab info={settings.info} />}
            {tab === 'shipping' && <ShippingTab governorates={governorates} />}
            {tab === 'whatsapp' && <WhatsAppTab data={whatsapp} />}
            {tab === 'identity' && <StoreIdentityTab identity={identity} />}
        </AdminLayout>
    );
}

function DesignTab({ active, switcher, themes }: { active: ThemeName; switcher: boolean; themes: ThemeName[] }) {
    const [busy, setBusy] = useState<string | null>(null);
    const put = (data: Record<string, unknown>, key: string) =>
        router.put(route('admin.settings.theme'), data as never, {
            preserveScroll: true,
            onStart: () => setBusy(key),
            onFinish: () => setBusy(null),
        });

    return (
        <div className="grid gap-4">
            <p className="text-muted-foreground text-sm">
                اختاري التصميم اللي يظهر لكل زوار المتجر. المعاينة بتفتح في تبويب جديد من غير ما تغيّر حاجة للزوار.
            </p>
            <ul className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
                {themes.map((name) => {
                    const theme = THEMES[name];
                    if (!theme) return null;
                    const isActive = name === active;
                    return (
                        <li key={name} className={cn('bg-card rounded-xl border p-4 shadow-xs', isActive && 'ring-plum-700 ring-2')}>
                            <div className="flex items-center gap-4">
                                <span className="flex shrink-0 overflow-hidden rounded-xl ring-1 ring-black/10">
                                    {theme.swatches.map((c) => (
                                        <span key={c} className="h-14 w-6" style={{ backgroundColor: c }} />
                                    ))}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-semibold">{theme.label}</p>
                                        {isActive && <Badge>التصميم الحالي</Badge>}
                                    </div>
                                    <p className="text-muted-foreground text-sm leading-relaxed">{theme.description}</p>
                                </div>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-2">
                                <Button asChild variant="outline" className="h-11">
                                    <a href={`/?theme=${name}&preview=1`} target="_blank" rel="noopener">
                                        <Eye /> معاينة
                                    </a>
                                </Button>
                                <Button
                                    type="button"
                                    disabled={isActive || busy !== null}
                                    onClick={() => put({ store_theme: name }, name)}
                                    className="bg-plum-700 hover:bg-plum-800 h-11 text-white"
                                >
                                    {isActive ? (
                                        <>
                                            <Check /> مفعّل
                                        </>
                                    ) : (
                                        'تفعيل'
                                    )}
                                </Button>
                            </div>
                        </li>
                    );
                })}
            </ul>
            <FormSection>
                <label className="flex items-start gap-3 text-sm">
                    <input
                        type="checkbox"
                        checked={switcher}
                        disabled={busy !== null}
                        onChange={(e) => put({ theme_switcher: e.target.checked }, 'switcher')}
                        className="accent-plum-700 mt-0.5 size-5 shrink-0"
                    />
                    <span>
                        <span className="block font-medium">إظهار زرار تبديل التصميم للزوار</span>
                        <span className="text-muted-foreground block text-xs leading-relaxed">
                            لو مقفول، كل الزوار بيشوفوا التصميم المفعّل بس. شغّليه لو عايزة العميلات تقارنوا بين التصميمات.
                        </span>
                    </span>
                </label>
            </FormSection>
        </div>
    );
}

function InfoTab({ info }: { info: Info }) {
    const form = useForm({
        whatsapp: info.whatsapp ?? '',
        phone: info.phone ?? '',
        instapay: info.instapay ?? '',
        vodafone_cash: info.vodafone_cash ?? '',
        facebook: info.facebook ?? '',
        instagram: info.instagram ?? '',
        pixel_id: info.pixel_id ?? '',
    });
    const err = form.errors as Record<string, string | undefined>;
    const bind = (k: keyof typeof form.data) => ({
        value: form.data[k],
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => form.setData(k, e.target.value),
        className: 'h-11',
        dir: 'ltr' as const,
    });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(route('admin.settings.info'), { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };

    return (
        <form onSubmit={submit} className={formGrid}>
            <FormSection title="التواصل" className="lg:row-span-2">
                <div className="grid grid-cols-2 gap-3">
                    <Field label="واتساب" error={err.whatsapp}>
                        <Input inputMode="tel" placeholder="01012345678" {...bind('whatsapp')} />
                    </Field>
                    <Field label="تليفون" error={err.phone}>
                        <Input inputMode="tel" placeholder="01012345678" {...bind('phone')} />
                    </Field>
                </div>
                <Field label="رابط فيسبوك" error={err.facebook}>
                    <Input inputMode="url" placeholder="https://www.facebook.com/..." {...bind('facebook')} />
                </Field>
                <Field label="رابط إنستجرام" error={err.instagram}>
                    <Input inputMode="url" placeholder="https://www.instagram.com/..." {...bind('instagram')} />
                </Field>
            </FormSection>
            <FormSection title="الدفع">
                <div className="grid grid-cols-2 gap-3">
                    <Field label="إنستاباي" error={err.instapay}>
                        <Input placeholder="name@instapay" {...bind('instapay')} />
                    </Field>
                    <Field label="فودافون كاش" error={err.vodafone_cash}>
                        <Input inputMode="tel" placeholder="01012345678" {...bind('vodafone_cash')} />
                    </Field>
                </div>
            </FormSection>
            <FormSection title="التتبع">
                <Field label="كود فيسبوك بيكسل" error={err.pixel_id}>
                    <Input inputMode="numeric" placeholder="123456789012345" {...bind('pixel_id')} />
                </Field>
            </FormSection>
            <SaveBar processing={form.processing} label="حفظ التواصل والدفع" dirty={form.isDirty} />
        </form>
    );
}

function ShippingTab({ governorates }: { governorates: Governorate[] }) {
    const form = useForm({
        governorates: governorates.map((g) => ({ id: g.id, shipping_fee: String(g.shipping_fee), is_active: g.is_active })),
    });
    const err = form.errors as Record<string, string | undefined>;
    const set = (i: number, patch: Partial<(typeof form.data.governorates)[number]>) =>
        form.setData(
            'governorates',
            form.data.governorates.map((g, idx) => (idx === i ? { ...g, ...patch } : g)),
        );
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(route('admin.settings.shipping'), { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };

    return (
        <form onSubmit={submit} className="grid gap-4">
            <FormSection description="سعر الشحن لكل محافظة. المحافظة المقفولة مبتظهرش في صفحة الطلب.">
                <ul className="grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
                    {form.data.governorates.map((g, i) => {
                        const error = err[`governorates.${i}.shipping_fee`];
                        return (
                            <li key={g.id} className="border-b py-2">
                                <div className="flex items-center gap-3">
                                    <span className={cn('min-w-0 flex-1 text-sm font-medium', !g.is_active && 'text-muted-foreground line-through')}>
                                        {governorates[i].name}
                                    </span>
                                    <Input
                                        type="number"
                                        inputMode="numeric"
                                        min={0}
                                        value={g.shipping_fee}
                                        onChange={(e) => set(i, { shipping_fee: e.target.value })}
                                        className="h-10 w-24"
                                        aria-label={`سعر شحن ${governorates[i].name}`}
                                    />
                                    <span className="text-muted-foreground text-xs">ج.م</span>
                                    <label className="flex items-center gap-1.5 text-xs">
                                        <input
                                            type="checkbox"
                                            checked={g.is_active}
                                            onChange={(e) => set(i, { is_active: e.target.checked })}
                                            className="accent-plum-700 size-5"
                                        />
                                        متاحة
                                    </label>
                                </div>
                                {error && <p className="text-destructive mt-1 text-xs">{error}</p>}
                            </li>
                        );
                    })}
                </ul>
            </FormSection>
            <SaveBar processing={form.processing} label="حفظ أسعار الشحن" dirty={form.isDirty} />
        </form>
    );
}

function WhatsAppTab({ data }: { data: WhatsAppSettings }) {
    const form = useForm({ templates: data.templates });
    const err = form.errors as Record<string, string | undefined>;
    const areas = useRef<Record<string, HTMLTextAreaElement | null>>({});
    const set = (key: string, text: string) => form.setData('templates', { ...form.data.templates, [key]: text });

    // insert {placeholder} where the cursor is, then put the cursor right after it
    const insert = (key: string, name: string) => {
        const el = areas.current[key];
        const text = form.data.templates[key] ?? '';
        const token = `{${name}}`;
        const start = el?.selectionStart ?? text.length;
        const end = el?.selectionEnd ?? text.length;
        set(key, text.slice(0, start) + token + text.slice(end));
        requestAnimationFrame(() => {
            el?.focus();
            el?.setSelectionRange(start + token.length, start + token.length);
        });
    };

    const preview = (text: string) =>
        text
            .replace(/\{(\w+)\}/g, (m, name: string) => data.samples[name] ?? m)
            .replace(/[ \t]+\n/g, '\n')
            .trim();

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(route('admin.settings.whatsapp'), { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };

    return (
        <form onSubmit={submit} className={formGrid}>
            <p className="text-muted-foreground col-span-full text-sm leading-relaxed">
                دي الرسائل الجاهزة اللي بتفتح على واتساب العميلة من صفحة الطلب. اضغطي على أي كلمة بين الأقواس عشان تتحط في مكان المؤشر، والبيانات
                بتتبدّل تلقائي لكل طلب.
            </p>
            {Object.entries(data.labels).map(([key, label]) => {
                const text = form.data.templates[key] ?? '';
                const changed = text !== data.defaults[key];
                return (
                    <FormSection key={key} title={label}>
                        <div className="grid gap-3">
                            <div className="flex flex-wrap gap-1.5" aria-label="الكلمات المتاحة">
                                {(data.allowed[key] ?? []).map((name) => (
                                    <button
                                        key={name}
                                        type="button"
                                        onClick={() => insert(key, name)}
                                        className="bg-plum-100 text-plum-900 hover:bg-plum-300/60 inline-flex h-8 items-center rounded-full px-3 text-xs font-medium"
                                    >
                                        {data.placeholders[name] ?? name}
                                    </button>
                                ))}
                            </div>
                            <textarea
                                ref={(el) => {
                                    areas.current[key] = el;
                                }}
                                value={text}
                                onChange={(e) => set(key, e.target.value)}
                                rows={5}
                                maxLength={1000}
                                aria-label={label}
                                className={`${textareaClass} leading-relaxed`}
                            />
                            {err[`templates.${key}`] && <p className="text-destructive text-xs">{err[`templates.${key}`]}</p>}
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-muted-foreground text-xs tabular-nums">
                                    {text.length.toLocaleString('ar-EG-u-nu-latn')} / ١٠٠٠
                                </span>
                                <Button type="button" variant="ghost" size="sm" disabled={!changed} onClick={() => set(key, data.defaults[key])}>
                                    <RotateCcw /> رجوع للنص الأصلي
                                </Button>
                            </div>
                            <div>
                                <p className="text-muted-foreground mb-1 text-xs">معاينة (بيانات تجريبية)</p>
                                <p className="rounded-2xl rounded-ss-sm bg-[#dcf8c6] p-3 text-sm leading-relaxed whitespace-pre-line text-neutral-900">
                                    {preview(text) || '—'}
                                </p>
                            </div>
                        </div>
                    </FormSection>
                );
            })}
            <SaveBar processing={form.processing} label="حفظ الرسائل" dirty={form.isDirty} />
        </form>
    );
}
