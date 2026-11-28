import { ActiveSwitch } from '@/components/admin/active-switch';
import { Field, nativeSelectClass } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowRight, Plus, Trash2, Upload } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Card, Check, emptyVariant, s, textareaClass, VariantFields } from './variant-fields';

interface Variant {
    id: number;
    sku: string;
    color: string;
    color_en: string | null;
    color_hex: string | null;
    price: number;
    cost: number | null;
    stock: number | null;
    is_active: boolean;
}

interface Image {
    id: number;
    url: string;
    sort: number;
    product_variant_id: number | null;
    is_active: boolean;
}

interface Props {
    product: {
        id: number;
        code: string;
        sku_rename_allowed: boolean;
        category_id: number;
        name: string;
        name_en: string | null;
        description: string | null;
        material: string | null;
        price: number;
        compare_at_price: number | null;
        is_offer: boolean;
        is_active: boolean;
        variants: Variant[];
        images: Image[];
    };
    can_see_cost: boolean;
    categories: { id: number; name: string }[];
}

export default function ProductEdit({ product, can_see_cost, categories }: Props) {
    const form = useForm({
        category_id: String(product.category_id),
        code: product.code,
        rename_skus: false as boolean,
        name: product.name,
        name_en: product.name_en ?? '',
        description: product.description ?? '',
        material: product.material ?? '',
        price: s(product.price),
        compare_at_price: s(product.compare_at_price),
        is_offer: product.is_offer,
        is_active: product.is_active,
        variants: product.variants.map((v) => ({
            id: v.id,
            color: v.color,
            color_en: v.color_en ?? '',
            color_hex: v.color_hex ?? '',
            price: s(v.price),
            cost: s(v.cost),
            stock: s(v.stock),
            is_active: v.is_active,
        })),
    });

    const err = form.errors as Record<string, string>;
    const setVariant = (i: number, patch: Partial<(typeof form.data.variants)[number]>) =>
        form.setData(
            'variants',
            form.data.variants.map((v, idx) => (idx === i ? { ...v, ...patch } : v)),
        );

    const [removeError, setRemoveError] = useState<string | null>(null);
    const removeVariant = (v: Variant) => {
        if (!confirm(`حذف اللون "${v.color}"؟ الصور المرتبطة بيه هتبقى صور عامة.`)) return;
        router.delete(route('admin.products.variants.destroy', v.id), {
            preserveScroll: true,
            onSuccess: () => setRemoveError(null),
            onError: (e) => setRemoveError(Object.values(e)[0] ?? null),
        });
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(route('admin.products.update', product.id), { preserveScroll: true });
    };

    return (
        <AdminLayout
            title={product.name}
            breadcrumbs={[
                { title: 'المنتجات', href: route('admin.products.index', {}, false) },
                { title: product.name, href: '#' },
            ]}
        >
            <div>
                <Button asChild variant="ghost" size="sm" className="-ms-2">
                    <Link href={route('admin.products.index')}>
                        <ArrowRight /> المنتجات
                    </Link>
                </Button>
                <h1 className="text-xl font-bold">{product.name}</h1>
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
                        <Field label="كود المنتج" error={err.code}>
                            <Input
                                dir="ltr"
                                value={form.data.code}
                                onChange={(e) => form.setData('code', e.target.value.toUpperCase())}
                                maxLength={20}
                                className="h-11 font-mono"
                            />
                        </Field>
                        {form.data.code.trim() !== product.code &&
                            (product.sku_rename_allowed ? (
                                <Check label="غيّري أكواد الألوان كمان" checked={form.data.rename_skus} onChange={(v) => form.setData('rename_skus', v)} />
                            ) : (
                                <p className="text-muted-foreground text-xs">أكواد الألوان هتفضل زي ما هي لأن فيه طلبات سابقة عليها.</p>
                            ))}
                        <Field label="الاسم" error={err.name}>
                            <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className="h-11" />
                        </Field>
                        <Field label="الاسم بالإنجليزي" error={err.name_en}>
                            <Input dir="ltr" value={form.data.name_en} onChange={(e) => form.setData('name_en', e.target.value)} className="h-11" />
                        </Field>
                        <Field label="الوصف" error={err.description}>
                            <textarea
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                                rows={4}
                                className={textareaClass}
                            />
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
                    </div>
                </Card>

                <Card title="الألوان">
                    <div className="grid gap-4">
                        {form.data.variants.map((v, i) => (
                            <div key={v.id} className="grid gap-3 rounded-lg border p-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground text-xs" dir="ltr">
                                        {product.variants[i].sku}
                                    </span>
                                    <div className="flex items-center gap-1">
                                        <Check label="متاح" checked={v.is_active} onChange={(c) => setVariant(i, { is_active: c })} />
                                        <Button type="button" size="icon" variant="ghost" className="text-destructive" aria-label="حذف اللون" onClick={() => removeVariant(product.variants[i])}>
                                            <Trash2 />
                                        </Button>
                                    </div>
                                </div>
                                <VariantFields
                                    value={v}
                                    onChange={(patch) => setVariant(i, patch)}
                                    canSeeCost={can_see_cost}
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
                    </div>
                    <p className="text-muted-foreground mt-2 text-xs">اترك المخزون فارغًا لو مش بتتابعيه.</p>
                </Card>

                {removeError && (
                    <p role="alert" className="text-destructive bg-destructive/10 rounded-lg px-3 py-2 text-sm">
                        {removeError}
                    </p>
                )}

                <Button type="submit" disabled={form.processing} className="bg-plum-700 hover:bg-plum-800 h-12 text-base text-white">
                    {form.processing ? 'جاري الحفظ…' : 'حفظ التعديلات'}
                </Button>
            </form>

            <AddVariantSection product={product} canSeeCost={can_see_cost} />

            <ImagesSection product={product} />
        </AdminLayout>
    );
}

function AddVariantSection({ product, canSeeCost }: { product: Props['product']; canSeeCost: boolean }) {
    const form = useForm(emptyVariant(s(product.price)));
    const err = form.errors as Record<string, string>;

    const add = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.products.variants.store', product.id), { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <form onSubmit={add}>
            <Card title="إضافة لون">
                <div className="grid gap-3">
                    <VariantFields value={form.data} onChange={(patch) => form.setData({ ...form.data, ...patch })} errors={err} canSeeCost={canSeeCost} pricePlaceholder={s(product.price)} />
                    <Check label="متاح" checked={form.data.is_active} onChange={(c) => form.setData('is_active', c)} />
                    <Button type="submit" variant="outline" disabled={form.processing} className="h-11">
                        <Plus /> {form.processing ? 'جاري الإضافة…' : 'إضافة اللون'}
                    </Button>
                </div>
            </Card>
        </form>
    );
}

function ImagesSection({ product }: { product: Props['product'] }) {
    const form = useForm<{ images: File[]; product_variant_id: string }>({ images: [], product_variant_id: '' });
    const err = form.errors as Record<string, string>;
    const firstError = err.images ?? err.product_variant_id ?? Object.entries(err).find(([k]) => k.startsWith('images.'))?.[1];

    const upload = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.products.images.store', product.id), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                (e.target as HTMLFormElement).reset();
            },
        });
    };

    return (
        <Card title="الصور">
            <form onSubmit={upload} className="grid gap-3 rounded-lg border border-dashed p-3">
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(e) => form.setData('images', Array.from(e.target.files ?? []))}
                    className="text-sm file:bg-muted file:me-3 file:rounded-md file:border-0 file:px-3 file:py-2"
                />
                <select value={form.data.product_variant_id} onChange={(e) => form.setData('product_variant_id', e.target.value)} className={nativeSelectClass}>
                    <option value="">صورة عامة (كل الألوان)</option>
                    {product.variants.map((v) => (
                        <option key={v.id} value={v.id}>
                            {v.color}
                        </option>
                    ))}
                </select>
                {firstError && <p className="text-destructive text-xs">{firstError}</p>}
                <Button type="submit" disabled={form.processing || form.data.images.length === 0} variant="outline" className="h-11">
                    <Upload /> {form.processing ? 'جاري الرفع…' : 'رفع الصور'}
                </Button>
            </form>

            <ul className="mt-4 grid gap-3">
                {product.images.map((img) => (
                    <ImageRow key={img.id} image={img} variants={product.variants} />
                ))}
                {product.images.length === 0 && <p className="text-muted-foreground text-sm">لا توجد صور بعد.</p>}
            </ul>
        </Card>
    );
}

function ImageRow({ image, variants }: { image: Image; variants: Variant[] }) {
    const [sort, setSort] = useState(String(image.sort));
    const [variant, setVariant] = useState(s(image.product_variant_id));
    const [error, setError] = useState<string | null>(null);
    const dirty = sort !== String(image.sort) || variant !== s(image.product_variant_id);

    const save = () =>
        router.patch(
            route('admin.products.images.update', image.id),
            { sort, product_variant_id: variant || null },
            { preserveScroll: true, onError: (e) => setError(Object.values(e)[0] ?? null), onSuccess: () => setError(null) },
        );

    const remove = () => {
        if (confirm('حذف الصورة؟')) router.delete(route('admin.products.images.destroy', image.id), { preserveScroll: true });
    };

    return (
        <li className={cn('flex gap-3 rounded-lg border p-2', !image.is_active && 'bg-muted/50')}>
            <img src={image.url} alt="" className={cn('size-20 shrink-0 rounded-md object-cover', !image.is_active && 'opacity-40 grayscale')} />
            <div className="grid min-w-0 flex-1 gap-2">
                <select value={variant} onChange={(e) => setVariant(e.target.value)} className={nativeSelectClass} aria-label="اللون">
                    <option value="">عامة</option>
                    {variants.map((v) => (
                        <option key={v.id} value={v.id}>
                            {v.color}
                        </option>
                    ))}
                </select>
                <div className="flex items-center gap-2">
                    <label className="text-muted-foreground text-xs">الترتيب</label>
                    <Input type="number" inputMode="numeric" min={0} value={sort} onChange={(e) => setSort(e.target.value)} className="h-10 w-20" />
                    {dirty && (
                        <Button type="button" size="sm" onClick={save} className="bg-plum-700 hover:bg-plum-800 text-white">
                            حفظ
                        </Button>
                    )}
                    <ActiveSwitch value={image.is_active} url={route('admin.products.images.active', image.id)} showLabel={false} name="الصورة" className="ms-auto" />
                    <Button type="button" size="icon" variant="ghost" onClick={remove} className="text-destructive" aria-label="حذف الصورة">
                        <Trash2 />
                    </Button>
                </div>
                {error && <p className="text-destructive text-xs">{error}</p>}
            </div>
        </li>
    );
}
