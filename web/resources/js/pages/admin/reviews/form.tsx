import { Field, nativeSelectClass } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { uploadImage } from '@/content/editor/image-upload';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/utils';
import { Link, useForm } from '@inertiajs/react';
import { ArrowRight, ImagePlus, Loader2, MessageSquareQuote, Smartphone, Trash2 } from 'lucide-react';
import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { textareaClass } from '../products/variant-fields';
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

    const title = review ? 'تعديل الرأي' : 'رأي جديد';

    return (
        <AdminLayout
            title={title}
            breadcrumbs={[
                { title: 'آراء العميلات', href: route('admin.reviews.index', {}, false) },
                { title, href: '#' },
            ]}
        >
            <div>
                <Button asChild variant="ghost" size="sm" className="-ms-2">
                    <Link href={route('admin.reviews.index')}>
                        <ArrowRight /> آراء العميلات
                    </Link>
                </Button>
                <h1 className="text-xl font-bold">{title}</h1>
            </div>

            <form onSubmit={submit} className="grid gap-4">
                <section className="bg-card grid gap-3 rounded-xl border p-3 shadow-xs">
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
                </section>

                {!text && (
                    <section className="bg-card grid gap-3 rounded-xl border p-3 shadow-xs">
                        <ImageInput wide label="صورة الرسالة" value={form.data.image} onChange={(v) => form.setData('image', v)} error={err.image} />
                    </section>
                )}

                {text && (
                    <>
                        <section className="bg-card grid gap-3 rounded-xl border p-3 shadow-xs">
                            <Field label="الاسم" error={err.name}>
                                <Input
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    placeholder="منى أحمد"
                                    maxLength={120}
                                    className="h-11"
                                />
                            </Field>
                            <Field label="المحافظة" error={err.city}>
                                <Input
                                    value={form.data.city}
                                    onChange={(e) => form.setData('city', e.target.value)}
                                    placeholder="القاهرة"
                                    maxLength={80}
                                    className="h-11"
                                />
                            </Field>
                            <Field label="الرأي (عربي)" error={err.body}>
                                <textarea
                                    rows={4}
                                    value={form.data.body}
                                    onChange={(e) => form.setData('body', e.target.value)}
                                    maxLength={600}
                                    className={textareaClass}
                                />
                            </Field>
                            <Field label="التقييم" error={err.rating}>
                                <RatingPicker value={form.data.rating} onChange={(v) => form.setData('rating', v)} />
                            </Field>
                            <ImageInput
                                label="صورة العميلة (اختياري)"
                                value={form.data.image}
                                onChange={(v) => form.setData('image', v)}
                                error={err.image}
                            />
                        </section>

                        <section className="bg-card grid gap-3 rounded-xl border p-3 shadow-xs">
                            <h2 className="text-sm font-semibold">النسخة الإنجليزية (اختياري)</h2>
                            <Field label="Name" error={err.name_en}>
                                <Input
                                    dir="ltr"
                                    value={form.data.name_en}
                                    onChange={(e) => form.setData('name_en', e.target.value)}
                                    maxLength={120}
                                    className="h-11"
                                />
                            </Field>
                            <Field label="City" error={err.city_en}>
                                <Input
                                    dir="ltr"
                                    value={form.data.city_en}
                                    onChange={(e) => form.setData('city_en', e.target.value)}
                                    maxLength={80}
                                    className="h-11"
                                />
                            </Field>
                            <Field label="Review" error={err.body_en}>
                                <textarea
                                    dir="ltr"
                                    rows={4}
                                    value={form.data.body_en}
                                    onChange={(e) => form.setData('body_en', e.target.value)}
                                    maxLength={600}
                                    className={textareaClass}
                                />
                            </Field>
                            <p className="text-muted-foreground text-xs">لو سبتيها فاضية، النسخة العربية هي اللي بتظهر.</p>
                        </section>
                    </>
                )}

                <section className="bg-card grid gap-3 rounded-xl border p-3 shadow-xs">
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
                        <p className="text-muted-foreground text-xs">لو اخترتي منتج، الرأي بيظهر كمان في صفحة المنتج ده.</p>
                    </Field>
                    <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
                        <input
                            type="checkbox"
                            checked={form.data.is_published}
                            onChange={(e) => form.setData('is_published', e.target.checked)}
                            className="size-5"
                        />
                        منشور (ظاهر للعميلات)
                    </label>
                    <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
                        <input
                            type="checkbox"
                            checked={form.data.is_featured}
                            onChange={(e) => form.setData('is_featured', e.target.checked)}
                            className="size-5"
                        />
                        يظهر في الصفحة الرئيسية
                    </label>
                </section>

                <Button type="submit" disabled={form.processing} className="bg-plum-700 hover:bg-plum-800 h-12 text-white">
                    {form.processing ? 'جاري الحفظ…' : 'حفظ'}
                </Button>
            </form>
        </AdminLayout>
    );
}
