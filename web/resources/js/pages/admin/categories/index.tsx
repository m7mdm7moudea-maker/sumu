import { ActiveSwitch } from '@/components/admin/active-switch';
import { Field } from '@/components/admin/field';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import AdminLayout from '@/layouts/admin-layout';
import { useCan } from '@/lib/permissions';
import { router, useForm, usePage } from '@inertiajs/react';
import { ImageOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface Category {
    id: number;
    name: string;
    name_en: string | null;
    slug: string;
    code_prefix: string | null;
    image_url: string | null;
    sort: number;
    is_active: boolean;
    products_count: number;
}

const n = (v: number) => v.toLocaleString('ar-EG-u-nu-latn');

const CODE_MODES = [
    { value: 'auto', label: 'تلقائي', hint: 'الكود بيتولّد من بادئة القسم + رقم متسلسل (مثال KHM-012).' },
    { value: 'manual', label: 'يدوي', hint: 'بتكتبي كود كل منتج بنفسك، ولازم يكون مش متكرر.' },
] as const;

function CodeModeCard({ mode, canManage }: { mode: 'auto' | 'manual'; canManage: boolean }) {
    const set = (value: string) => {
        if (value !== mode) router.patch(route('admin.products.code-mode'), { mode: value }, { preserveScroll: true });
    };

    return (
        <section className="bg-card grid gap-2 rounded-xl border p-3 shadow-xs">
            <h2 className="text-sm font-semibold">طريقة التكويد</h2>
            <div role="radiogroup" aria-label="طريقة التكويد" className="grid grid-cols-2 gap-2">
                {CODE_MODES.map((m) => (
                    <button
                        key={m.value}
                        type="button"
                        role="radio"
                        aria-checked={mode === m.value}
                        disabled={!canManage}
                        onClick={() => set(m.value)}
                        className={`min-h-11 rounded-lg border px-3 text-sm font-medium transition-colors ${
                            mode === m.value ? 'bg-plum-700 border-plum-700 text-white' : 'bg-background hover:bg-muted'
                        } disabled:opacity-60`}
                    >
                        {m.label}
                    </button>
                ))}
            </div>
            <p className="text-muted-foreground text-xs">{CODE_MODES.find((m) => m.value === mode)?.hint}</p>
        </section>
    );
}

export default function CategoriesIndex({ categories, code_mode }: { categories: Category[]; code_mode: 'auto' | 'manual' }) {
    const { can } = useCan();
    const canManage = can('products.manage');
    const { errors } = usePage().props as { errors: Record<string, string> };
    const [editing, setEditing] = useState<Category | 'new' | null>(null);

    const remove = (c: Category) => {
        if (confirm(`حذف قسم "${c.name}"؟`)) router.delete(route('admin.categories.destroy', c.id), { preserveScroll: true });
    };

    return (
        <AdminLayout title="الأقسام">
            <div className="flex items-center justify-between gap-3">
                <h1 className="text-xl font-bold">الأقسام</h1>
                {canManage && (
                    <Button onClick={() => setEditing('new')} className="bg-plum-700 hover:bg-plum-800 text-white">
                        <Plus /> قسم جديد
                    </Button>
                )}
            </div>

            {errors.category && (
                <p role="alert" className="text-destructive bg-destructive/10 rounded-lg px-3 py-2 text-sm">
                    {errors.category}
                </p>
            )}

            <CodeModeCard mode={code_mode} canManage={canManage} />

            <ul className="grid gap-3">
                {categories.map((c) => (
                    <li key={c.id} className="bg-card flex items-center gap-3 rounded-xl border p-3 shadow-xs">
                        {c.image_url ? (
                            <img src={c.image_url} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
                        ) : (
                            <div className="bg-muted text-muted-foreground flex size-16 shrink-0 items-center justify-center rounded-lg">
                                <ImageOff className="size-5" />
                            </div>
                        )}
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold">{c.name}</span>
                                {!c.is_active && <Badge variant="secondary">مخفي</Badge>}
                            </div>
                            <p className="text-muted-foreground text-xs" dir="ltr">
                                {c.slug}
                                {c.code_prefix && ` · ${c.code_prefix}`}
                            </p>
                            <p className="text-muted-foreground text-xs">
                                {n(c.products_count)} منتج · الترتيب {n(c.sort)}
                            </p>
                        </div>
                        {canManage && (
                            <div className="flex shrink-0 items-center">
                                <ActiveSwitch value={c.is_active} url={route('admin.categories.active', c.id)} name={`قسم ${c.name}`} showLabel={false} />
                                <Button type="button" size="icon" variant="ghost" onClick={() => setEditing(c)} aria-label="تعديل القسم">
                                    <Pencil />
                                </Button>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    className="text-destructive"
                                    onClick={() => remove(c)}
                                    aria-label="حذف القسم"
                                >
                                    <Trash2 />
                                </Button>
                            </div>
                        )}
                    </li>
                ))}
                {categories.length === 0 && <p className="text-muted-foreground text-sm">لا توجد أقسام بعد.</p>}
            </ul>

            <Sheet open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
                <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto">
                    {editing !== null && <CategoryForm key={editing === 'new' ? 'new' : editing.id} category={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />}
                </SheetContent>
            </Sheet>
        </AdminLayout>
    );
}

function CategoryForm({ category, onDone }: { category: Category | null; onDone: () => void }) {
    const form = useForm({
        _method: category ? 'put' : 'post',
        name: category?.name ?? '',
        name_en: category?.name_en ?? '',
        slug: category?.slug ?? '',
        code_prefix: category?.code_prefix ?? '',
        sort: category ? String(category.sort) : '',
        is_active: category?.is_active ?? true,
        image: null as File | null,
        remove_image: false as boolean,
    });
    const err = form.errors as Record<string, string>;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(category ? route('admin.categories.update', category.id) : route('admin.categories.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: onDone,
        });
    };

    return (
        <form onSubmit={submit} className="grid gap-3 p-4">
            <SheetHeader className="p-0">
                <SheetTitle>{category ? 'تعديل القسم' : 'قسم جديد'}</SheetTitle>
                <SheetDescription className="sr-only">بيانات القسم</SheetDescription>
            </SheetHeader>
            <Field label="الاسم" error={err.name}>
                <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className="h-11" />
            </Field>
            <Field label="الاسم بالإنجليزي" error={err.name_en}>
                <Input dir="ltr" value={form.data.name_en} onChange={(e) => form.setData('name_en', e.target.value)} className="h-11" />
            </Field>
            <Field label="الرابط (سيبيه فاضي للتوليد التلقائي)" error={err.slug}>
                <Input dir="ltr" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} placeholder="hijab-cotton" className="h-11" />
            </Field>
            <Field label="بادئة الكود (حتى 6 حروف/أرقام إنجليزي، مثال KHM)" error={err.code_prefix}>
                <Input
                    dir="ltr"
                    value={form.data.code_prefix}
                    onChange={(e) => form.setData('code_prefix', e.target.value.toUpperCase())}
                    maxLength={6}
                    placeholder="KHM"
                    className="h-11 font-mono"
                />
            </Field>
            <Field label="الترتيب" error={err.sort}>
                <Input type="number" inputMode="numeric" min={0} value={form.data.sort} onChange={(e) => form.setData('sort', e.target.value)} className="h-11" />
            </Field>
            <Field label="الصورة" error={err.image}>
                {category?.image_url && !form.data.remove_image && <img src={category.image_url} alt="" className="size-20 rounded-lg object-cover" />}
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => form.setData('image', e.target.files?.[0] ?? null)}
                    className="text-sm file:bg-muted file:me-3 file:rounded-md file:border-0 file:px-3 file:py-2"
                />
                {category?.image_url && (
                    <label className="flex min-h-10 items-center gap-2 text-sm">
                        <input type="checkbox" checked={form.data.remove_image} onChange={(e) => form.setData('remove_image', e.target.checked)} className="accent-plum-700 size-5" />
                        إزالة الصورة
                    </label>
                )}
            </Field>
            <label className="flex min-h-10 items-center gap-2 text-sm">
                <input type="checkbox" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} className="accent-plum-700 size-5" />
                ظاهر في المتجر
            </label>
            <Button type="submit" disabled={form.processing} className="bg-plum-700 hover:bg-plum-800 h-12 text-base text-white">
                {form.processing ? 'جاري الحفظ…' : 'حفظ'}
            </Button>
        </form>
    );
}
