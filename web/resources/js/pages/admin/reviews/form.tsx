import { Field, nativeSelectClass } from '@/components/admin/field';
import { Check, formGrid, FormSection, LangSwitch, SaveBar, textareaClass } from '@/components/admin/form-kit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { uploadImage } from '@/content/editor/image-upload';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { ImagePlus, Loader2, MessageSquareQuote, Smartphone, Trash2 } from 'lucide-react';
import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { RatingPicker } from './rating-stars';

interface ReviewData {
    id: number;
    kind: 'screenshot' | 'text';
    image: string | null;
    name: string | null;
    name_en: string | null;
    city: string | null;
    city_en: string | null;
    body: string | null;
    body_en: string | null;
    rating: number | null;
    product_id: number | null;
    is_published: boolean;
    is_featured: boolean;
}

interface Props {
    review: ReviewData | null;
    products: { id: number; name: string }[];
}

const KINDS = [
    { value: 'screenshot', label: 'صورة رسالة', hint: 'سكرين شوت من واتساب أو ماسنجر', icon: Smartphone },
    { value: 'text', label: 'رأي مكتوب', hint: 'اسم + نص + نجوم', icon: MessageSquareQuote },
] as const;

/** Picks a photo, resizes it on the device and uploads it (same pipeline as the content editor). */
function ImageInput({
    value,
    onChange,
    label,
    error,
    wide,
}: {
    value: string;
    onChange: (v: string) => void;
    label: string;
    error?: string;
    wide?: boolean;
}) {
    const input = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState('');
    const [problem, setProblem] = useState('');

    const pick = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        setProblem('');
        try {
            onChange(await uploadImage(file, setBusy));
        } catch (err) {
            setProblem(err instanceof Error ? err.message : 'الرفع ما نجحش، جرّبي تاني.');
        } finally {
            setBusy('');
        }
    };

    return (
        <Field label={label} error={problem || error}>
            <input ref={input} type="file" accept="image/*" className="sr-only" onChange={pick} tabIndex={-1} />
            {value ? (
                <div className="flex items-center gap-3">
                    <img
                        src={value}
                        alt=""
                        className={cn('bg-muted rounded-xl object-cover object-top', wide ? 'h-40 w-24' : 'size-20 rounded-full')}
                    />
                    <div className="grid gap-2">
                        <Button type="button" variant="outline" disabled={!!busy} onClick={() => input.current?.click()}>
                            {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />} {busy || 'تغيير الصورة'}
                        </Button>
                        <Button type="button" variant="ghost" size="sm" className="text-destructive" disabled={!!busy} onClick={() => onChange('')}>
                            <Trash2 /> شيل الصورة
                        </Button>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => input.current?.click()}
                    className="text-muted-foreground hover:border-plum-700 hover:text-plum-700 flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed text-sm transition"
                >
                    {busy ? <Loader2 className="size-6 animate-spin" /> : <ImagePlus className="size-6" />}
                    {busy || 'اضغطي لاختيار صورة'}
                </button>
            )}
        </Field>
    );
}

export default function ReviewForm({ review, products }: Props) {
    const form = useForm({
        kind: review?.kind ?? ('screenshot' as 'screenshot' | 'text'),
        image: review?.image ?? '',
        name: review?.name ?? '',
        name_en: review?.name_en ?? '',
        city: review?.city ?? '',
        city_en: review?.city_en ?? '',
        body: review?.body ?? '',
        body_en: review?.body_en ?? '',
        rating: (review?.rating ?? (review ? null : 5)) as number | null,
        product_id: (review?.product_id ?? '') as number | '',
        is_published: review?.is_published ?? true,
        is_featured: review?.is_featured ?? false,
    });
    const err = form.errors as Record<string, string | undefined>;
    const text = form.data.kind === 'text';

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (review) form.put(route('admin.reviews.update', review.id), { preserveScroll: true });
        else form.post(route('admin.reviews.store'), { preserveScroll: true });
    };

    const [lang, setLang] = useState<'ar' | 'en'>('ar');
    const en = lang === 'en';

    return (
        <AdminLayout
            title={review ? 'تعديل الرأي' : 'رأي جديد'}
            parents={[{ title: 'آراء العميلات', href: route('admin.reviews.index', {}, false) }]}
        >
            <form onSubmit={submit} className={formGrid}>
                <FormSection title="النوع">
                    <div role="radiogroup" aria-label="نوع الرأي" className="grid grid-cols-2 gap-2">
                        {KINDS.map((k) => {
                            const on = form.data.kind === k.value;
                            return (
                                <button
                                    key={k.value}
                                    type="button"
                                    role="radio"
                                    aria-checked={on}
                                    onClick={() => form.setData('kind', k.value)}
                                    className={cn(
                                        'flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border-2 p-3 text-center transition',
                                        on ? 'border-plum-700 bg-plum-50 text-plum-800' : 'text-muted-foreground hover:border-plum-300',
                                    )}
                                >
                                    <k.icon className="size-6" />
                                    <span className="text-sm font-semibold">{k.label}</span>
                                    <span className="text-[11px] leading-tight opacity-80">{k.hint}</span>
                                </button>
                            );
                        })}
                    </div>
                    {err.kind && <p className="text-destructive text-xs">{err.kind}</p>}
                </FormSection>

                {!text && (
                    <FormSection title="الصورة" full>
                        <ImageInput wide label="صورة الرسالة" value={form.data.image} onChange={(v) => form.setData('image', v)} error={err.image} />
                    </FormSection>
                )}

                {text && (
                    <FormSection
                        full
                        title="الرأي"
                        description={en ? 'اختياري. لو فاضي، العربي هو اللي بيظهر.' : undefined}
                        actions={
                            <LangSwitch
                                value={lang}
                                onChange={setLang}
                                errors={{ ar: !!(err.name || err.city || err.body), en: !!(err.name_en || err.city_en || err.body_en) }}
                            />
                        }
                    >
                        <div className="grid grid-cols-2 gap-3">
                            <Field label={en ? 'Name' : 'الاسم'} error={en ? err.name_en : err.name}>
                                <Input
                                    key={lang}
                                    dir={en ? 'ltr' : 'rtl'}
                                    value={en ? form.data.name_en : form.data.name}
                                    onChange={(e) => form.setData(en ? 'name_en' : 'name', e.target.value)}
                                    placeholder={en ? 'Mona Ahmed' : 'منى أحمد'}
                                    maxLength={120}
                                    className="h-11"
                                />
                            </Field>
                            <Field label={en ? 'City' : 'المحافظة'} error={en ? err.city_en : err.city}>
                                <Input
                                    dir={en ? 'ltr' : 'rtl'}
                                    value={en ? form.data.city_en : form.data.city}
                                    onChange={(e) => form.setData(en ? 'city_en' : 'city', e.target.value)}
                                    placeholder={en ? 'Cairo' : 'القاهرة'}
                                    maxLength={80}
                                    className="h-11"
                                />
                            </Field>
                        </div>
                        <Field label={en ? 'Review' : 'نص الرأي'} error={en ? err.body_en : err.body}>
                            <textarea
                                dir={en ? 'ltr' : 'rtl'}
                                rows={4}
                                value={en ? form.data.body_en : form.data.body}
                                onChange={(e) => form.setData(en ? 'body_en' : 'body', e.target.value)}
                                maxLength={600}
                                className={textareaClass}
                            />
                        </Field>
                        {!en && (
                            <div className="grid gap-3 sm:grid-cols-2">
                                <Field label="التقييم" error={err.rating}>
                                    <RatingPicker value={form.data.rating} onChange={(v) => form.setData('rating', v)} />
                                </Field>
                                <ImageInput
                                    label="صورة العميلة (اختياري)"
                                    value={form.data.image}
                                    onChange={(v) => form.setData('image', v)}
                                    error={err.image}
                                />
                            </div>
                        )}
                    </FormSection>
                )}

                <FormSection title="النشر" className="lg:col-start-2 lg:row-start-1">
                    <Field label="المنتج (اختياري)" error={err.product_id}>
                        <select
                            className={cn(nativeSelectClass, 'h-11')}
                            value={form.data.product_id}
                            onChange={(e) => form.setData('product_id', e.target.value ? Number(e.target.value) : '')}
                        >
                            <option value="">من غير ربط بمنتج</option>
                            {products.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </select>
                        <p className="text-muted-foreground text-xs">لو اخترتي منتج، الرأي بيظهر كمان في صفحته.</p>
                    </Field>
                    <div className="grid gap-x-4 sm:grid-cols-2">
                        <Check label="منشور (ظاهر للعميلات)" checked={form.data.is_published} onChange={(v) => form.setData('is_published', v)} />
                        <Check label="يظهر في الصفحة الرئيسية" checked={form.data.is_featured} onChange={(v) => form.setData('is_featured', v)} />
                    </div>
                </FormSection>

                <SaveBar processing={form.processing} label={review ? 'حفظ الرأي' : 'إضافة الرأي'} dirty={form.isDirty} />
            </form>
        </AdminLayout>
    );
}
