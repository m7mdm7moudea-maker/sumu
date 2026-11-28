import { Field, nativeSelectClass } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { Link, useForm } from '@inertiajs/react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { FormEvent } from 'react';
import { Card, Check, emptyVariant, textareaClass, VariantFields, type VariantDraft } from './variant-fields';

interface Props {
    categories: { id: number; name: string }[];
    can_see_cost: boolean;
    code_mode: 'auto' | 'manual';
    code_suggestions: Record<string, string>;
}

export default function ProductCreate({ categories, can_see_cost, code_mode, code_suggestions }: Props) {
    const form = useForm({
        category_id: categories[0] ? String(categories[0].id) : '',
        name: '',
        name_en: '',
        code: '',
        description: '',
        material: '',
        price: '',
        compare_at_price: '',
        is_offer: false as boolean,
        is_active: false as boolean,
        variants: [emptyVariant()] as VariantDraft[],
    });

    const err = form.errors as Record<string, string>;
    const setVariant = (i: number, patch: Partial<VariantDraft>) =>
        form.setData(
            'variants',
            form.data.variants.map((v, idx) => (idx === i ? { ...v, ...patch } : v)),
        );

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.products.store'), { preserveScroll: true });
    };

    return (
        <AdminLayout
            title="منتج جديد"
            breadcrumbs={[
                { title: 'المنتجات', href: route('admin.products.index', {}, false) },
                { title: 'منتج جديد', href: '#' },
            ]}
        >
            <div>
                <Button asChild variant="ghost" size="sm" className="-ms-2">
                    <Link href={route('admin.products.index')}>
                        <ArrowRight /> المنتجات
                    </Link>
                </Button>
                <h1 className="text-xl font-bold">منتج جديد</h1>
            </div>

            <form onSubmit={submit} className="grid gap-4">
                <Card title="بيانات المنتج">
                    <div className="grid gap-3">
                        <Field label="القسم" error={err.category_id}>
                            <select value={form.data.category_id} onChange={(e) => form.setData('category_id', e.target.value)} className={`${nativeSelectClass} h-11`}>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="الاسم" error={err.name}>
                            <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className="h-11" />
                        </Field>
                        <Field label="الاسم بالإنجليزي (بيتحول لرابط المنتج)" error={err.name_en}>
                            <Input dir="ltr" value={form.data.name_en} onChange={(e) => form.setData('name_en', e.target.value)} className="h-11" />
                        </Field>
                        {code_mode === 'auto' ? (
                            <Field label="كود المنتج" error={err.code}>
                                <Input dir="ltr" value={code_suggestions[form.data.category_id] ?? ''} readOnly className="bg-muted h-11 font-mono" />
                                <p className="text-muted-foreground text-xs">بيتولّد تلقائي من بادئة القسم (ممكن تغيّري الطريقة من صفحة الأقسام).</p>
                            </Field>
                        ) : (
                            <Field label="كود المنتج (مطلوب، مثال KHM-R)" error={err.code}>
                                <Input
                                    dir="ltr"
                                    value={form.data.code}
                                    onChange={(e) => form.setData('code', e.target.value.toUpperCase())}
                                    maxLength={20}
                                    className="h-11 font-mono"
                                />
                                <p className="text-muted-foreground text-xs">حروف إنجليزية كبيرة وأرقام وشرطة (-)، ولازم يكون مش مستخدم قبل كده.</p>
                            </Field>
                        )}
                        <Field label="الوصف" error={err.description}>
                            <textarea value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} rows={4} className={textareaClass} />
                        </Field>
                        <Field label="الخامة" error={err.material}>
                            <Input value={form.data.material} onChange={(e) => form.setData('material', e.target.value)} className="h-11" />
                        </Field>
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="السعر (ج.م) — 0 = السعر عند الطلب" error={err.price}>
                                <Input type="number" inputMode="numeric" min={0} value={form.data.price} onChange={(e) => form.setData('price', e.target.value)} className="h-11" />
                            </Field>
                            <Field label="السعر قبل الخصم" error={err.compare_at_price}>
                                <Input
                                    type="number"
                                    inputMode="numeric"
                                    min={0}
                                    value={form.data.compare_at_price}
                                    onChange={(e) => form.setData('compare_at_price', e.target.value)}
                                    className="h-11"
                                />
                            </Field>
                        </div>
                        <div className="flex flex-wrap gap-x-6">
                            <Check label="ظاهر في المتجر" checked={form.data.is_active} onChange={(v) => form.setData('is_active', v)} />
                            <Check label="ضمن العروض" checked={form.data.is_offer} onChange={(v) => form.setData('is_offer', v)} />
                        </div>
                        {!form.data.is_active && <p className="text-muted-foreground text-xs">مخفي لحد ما تكمّلي البيانات.</p>}
                    </div>
                </Card>

                <Card title="الألوان">
                    <div className="grid gap-4">
                        {form.data.variants.map((v, i) => (
                            <div key={i} className="grid gap-3 rounded-lg border p-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground text-xs">لون {i + 1}</span>
                                    <div className="flex items-center gap-1">
                                        <Check label="متاح" checked={v.is_active} onChange={(c) => setVariant(i, { is_active: c })} />
                                        {form.data.variants.length > 1 && (
                                            <Button
                                                type="button"
                                                size="icon"
                                                variant="ghost"
                                                className="text-destructive"
                                                aria-label="إزالة اللون"
                                                onClick={() =>
                                                    form.setData(
                                                        'variants',
                                                        form.data.variants.filter((_, idx) => idx !== i),
                                                    )
                                                }
                                            >
                                                <Trash2 />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                                <VariantFields
                                    value={v}
                                    onChange={(patch) => setVariant(i, patch)}
                                    canSeeCost={can_see_cost}
                                    pricePlaceholder={form.data.price || undefined}
                                    errors={{
                                        color: err[`variants.${i}.color`],
                                        color_en: err[`variants.${i}.color_en`],
                                        color_hex: err[`variants.${i}.color_hex`],
                                        price: err[`variants.${i}.price`],
                                        cost: err[`variants.${i}.cost`],
                                        stock: err[`variants.${i}.stock`],
                                    }}
                                />
                            </div>
                        ))}
                        {err.variants && <p className="text-destructive text-xs">{err.variants}</p>}
                        <Button type="button" variant="outline" className="h-11" onClick={() => form.setData('variants', [...form.data.variants, emptyVariant()])}>
                            <Plus /> إضافة لون
                        </Button>
                    </div>
                    <p className="text-muted-foreground mt-2 text-xs">السعر الفاضي بياخد سعر المنتج. المخزون الفاضي = غير محدود. كود كل لون بيتولّد تلقائي.</p>
                </Card>

                <Button type="submit" disabled={form.processing} className="bg-plum-700 hover:bg-plum-800 h-12 text-base text-white">
                    {form.processing ? 'جاري الحفظ…' : 'حفظ ورفع الصور'}
                </Button>
            </form>
        </AdminLayout>
    );
}
