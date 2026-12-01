import { ActiveSwitch } from '@/components/admin/active-switch';
import { Field, nativeSelectClass } from '@/components/admin/field';
import { Check, FormAlert, formGrid, FormSection, hasErrorIn, SaveBar, SectionTabs, textareaClass, useHashTab } from '@/components/admin/form-kit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { money } from '@/lib/admin';
import { cn } from '@/lib/utils';
import { router, useForm } from '@inertiajs/react';
import { ChevronDown, ChevronUp, ExternalLink, ImagePlus, Images, Plus, RefreshCw, RotateCw, Star, Trash2, Undo2, Upload, X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { photosLabel } from './photo-picker';
import { photoUploads, usePhotoUploads, type UploadJob } from './photo-uploads';
import { emptyVariant, s, VariantFields, type VariantDraft } from './variant-fields';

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
    full_url: string;
    sort: number;
    product_variant_id: number | null;
    is_active: boolean;
}

interface Props {
    product: {
        id: number;
        slug?: string;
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

const TABS = ['details', 'colors', 'photos'];
const DETAIL_FIELDS = ['category_id', 'code', 'rename_skus', 'name', 'name_en', 'description', 'material', 'price', 'compare_at_price'];

/**
 * Product edit (docs/ADMIN-PATTERNS.md → "صفحة تعديل بتبويبات"): البيانات | الألوان | الصور.
 * Details and colours are one form with one sticky save bar; photos save on their own as you act.
 */
const toDrafts = (variants: Variant[]) =>
    variants.map((v) => ({
        id: v.id,
        color: v.color,
        color_en: v.color_en ?? '',
        color_hex: v.color_hex ?? '',
        price: s(v.price),
        cost: s(v.cost),
        stock: s(v.stock),
        is_active: v.is_active,
    }));

export default function ProductEdit({ product, can_see_cost, categories }: Props) {
    const [tab, setTab] = useHashTab(TABS);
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
        variants: toDrafts(product.variants),
    });

    // a colour added or deleted (those save on their own) → take the fresh list, keeping unsaved edits on the others
    const variantIds = product.variants.map((v) => v.id).join();
    const firstRender = useRef(true);
    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        const fresh = toDrafts(product.variants);
        const edited = new Map(form.data.variants.map((v) => [v.id, v]));
        form.setDefaults('variants', fresh);
        form.setData(
            'variants',
            fresh.map((v) => edited.get(v.id) ?? v),
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [variantIds]);

    const err = form.errors as Record<string, string>;
    const setVariant = (i: number, patch: Partial<(typeof form.data.variants)[number]>) =>
        form.setData(
            'variants',
            form.data.variants.map((v, idx) => (idx === i ? { ...v, ...patch } : v)),
        );

    const [removeError, setRemoveError] = useState<string | null>(null);
    const removeVariant = (v: Variant) => {
        if (!confirm(`حذف اللون "${v.color}"؟ صوره هتتنقل للصور العامة.`)) return;
        router.delete(route('admin.products.variants.destroy', v.id), {
            preserveScroll: true,
            onSuccess: () => setRemoveError(null),
            onError: (e) => setRemoveError(Object.values(e)[0] ?? null),
        });
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(route('admin.products.update', product.id), {
            preserveScroll: true,
            // what was just saved is the new baseline, so the save bar leaves
            onSuccess: () => form.setDefaults(),
            // open the tab that holds the first failed field
            onError: (errors) => setTab(hasErrorIn(errors, DETAIL_FIELDS) ? 'details' : 'colors'),
        });
    };

    const uploads = usePhotoUploads(product.id);

    return (
        <AdminLayout
            title={product.name}
            parents={[{ title: 'المنتجات', href: route('admin.products.index', {}, false) }]}
            description={
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span dir="ltr" className="font-mono">
                        {product.code}
                    </span>
                    <span>·</span>
                    <span className={product.is_active ? 'text-emerald-700' : 'text-amber-700'}>{product.is_active ? 'ظاهر في المتجر' : 'مخفي'}</span>
                </span>
            }
            actions={
                product.is_active &&
                product.slug && (
                    <Button asChild variant="outline" className="h-10">
                        <a href={`/p/${product.slug}`} target="_blank" rel="noopener">
                            <ExternalLink /> في المتجر
                        </a>
                    </Button>
                )
            }
        >
            <SectionTabs
                value={tab}
                onChange={setTab}
                tabs={[
                    { id: 'details', label: 'البيانات', error: hasErrorIn(err, DETAIL_FIELDS) },
                    { id: 'colors', label: 'الألوان', count: product.variants.length, error: hasErrorIn(err, ['variants']) },
                    { id: 'photos', label: 'الصور', count: product.images.length + uploads.filter((j) => !j.replaceId).length },
                ]}
            />

            <form onSubmit={submit} className={cn('grid gap-4', tab === 'photos' && !form.isDirty && 'hidden')}>
                <FormAlert errors={err} />

                <div className={cn(formGrid, tab !== 'details' && 'hidden')}>
                    <FormSection title="الأساسيات">
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="القسم" error={err.category_id}>
                                <select
                                    value={form.data.category_id}
                                    onChange={(e) => form.setData('category_id', e.target.value)}
                                    className={cn(nativeSelectClass, 'h-11')}
                                >
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field label="الكود" error={err.code}>
                                <Input
                                    dir="ltr"
                                    value={form.data.code}
                                    onChange={(e) => form.setData('code', e.target.value.toUpperCase())}
                                    maxLength={20}
                                    className="h-11 font-mono"
                                />
                            </Field>
                        </div>
                        {form.data.code.trim() !== product.code &&
                            (product.sku_rename_allowed ? (
                                <Check
                                    label="غيّري أكواد الألوان كمان"
                                    checked={form.data.rename_skus}
                                    onChange={(v) => form.setData('rename_skus', v)}
                                />
                            ) : (
                                <p className="text-muted-foreground text-xs">أكواد الألوان هتفضل زي ما هي لأن فيه طلبات سابقة عليها.</p>
                            ))}
                        <div className="grid gap-3 sm:grid-cols-2">
                            <Field label="الاسم" error={err.name}>
                                <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className="h-11" />
                            </Field>
                            <Field label="بالإنجليزي" error={err.name_en}>
                                <Input
                                    dir="ltr"
                                    value={form.data.name_en}
                                    onChange={(e) => form.setData('name_en', e.target.value)}
                                    className="h-11"
                                />
                            </Field>
                        </div>
                    </FormSection>

                    <FormSection title="السعر والظهور">
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="السعر (ج.م)" error={err.price}>
                                <Input
                                    type="number"
                                    inputMode="numeric"
                                    min={0}
                                    value={form.data.price}
                                    onChange={(e) => form.setData('price', e.target.value)}
                                    className="h-11"
                                />
                            </Field>
                            <Field label="قبل الخصم" error={err.compare_at_price}>
                                <Input
                                    type="number"
                                    inputMode="numeric"
                                    min={0}
                                    value={form.data.compare_at_price}
                                    onChange={(e) => form.setData('compare_at_price', e.target.value)}
                                    placeholder="—"
                                    className="h-11"
                                />
                            </Field>
                        </div>
                        <p className="text-muted-foreground -mt-1 text-xs">السعر 0 = «السعر عند الطلب».</p>
                        <div className="flex flex-wrap gap-x-6">
                            <Check label="ظاهر في المتجر" checked={form.data.is_active} onChange={(v) => form.setData('is_active', v)} />
                            <Check label="ضمن العروض" checked={form.data.is_offer} onChange={(v) => form.setData('is_offer', v)} />
                        </div>
                    </FormSection>

                    <FormSection title="الوصف" full>
                        <Field label="الخامة" error={err.material}>
                            <Input value={form.data.material} onChange={(e) => form.setData('material', e.target.value)} className="h-11" />
                        </Field>
                        <Field label="الوصف" error={err.description}>
                            <textarea
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                                rows={4}
                                className={textareaClass}
                            />
                        </Field>
                    </FormSection>
                </div>

                <div className={cn('grid items-start gap-3 lg:grid-cols-2 xl:grid-cols-3', tab !== 'colors' && 'hidden')}>
                    <p className="text-muted-foreground col-span-full text-xs">
                        اضغطي على أي لون عشان تعدّلي سعره أو مخزونه. المخزون الفاضي = مش متابَع.
                    </p>
                    {form.data.variants.map((v, i) => (
                        <ColourRow
                            key={v.id}
                            value={v}
                            sku={product.variants.find((pv) => pv.id === v.id)?.sku ?? ''}
                            basePrice={form.data.price}
                            canSeeCost={can_see_cost}
                            errors={Object.fromEntries(
                                Object.entries(err)
                                    .filter(([k]) => k.startsWith(`variants.${i}.`))
                                    .map(([k, m]) => [k.split('.')[2], m]),
                            )}
                            onChange={(patch) => setVariant(i, patch)}
                            onRemove={() => {
                                const saved = product.variants.find((pv) => pv.id === v.id);
                                if (saved) removeVariant(saved);
                            }}
                        />
                    ))}
                    {removeError && (
                        <p role="alert" className="text-destructive bg-destructive/10 col-span-full rounded-lg px-3 py-2 text-sm">
                            {removeError}
                        </p>
                    )}
                    <AddColour product={product} canSeeCost={can_see_cost} basePrice={form.data.price} />
                </div>

                <SaveBar processing={form.processing} label="حفظ التعديلات" dirty={form.isDirty} />
            </form>

            {tab === 'photos' && <ImagesSection product={product} />}
        </AdminLayout>
    );
}

/** One colour, collapsed to a single line (swatch, name, price, stock); tap to edit. Opens by itself when it has an error. */
function ColourRow({
    value,
    sku,
    basePrice,
    canSeeCost,
    errors,
    onChange,
    onRemove,
}: {
    value: VariantDraft;
    sku: string;
    basePrice: string;
    canSeeCost: boolean;
    errors: Record<string, string>;
    onChange: (patch: Partial<VariantDraft>) => void;
    onRemove: () => void;
}) {
    const failed = Object.keys(errors).length > 0;
    const [open, setOpen] = useState(failed);
    useEffect(() => {
        if (failed) setOpen(true);
    }, [failed]);
    const price = value.price === '' ? basePrice : value.price;

    return (
        <div className={cn('bg-card rounded-xl border shadow-xs', failed && 'border-destructive', !value.is_active && 'bg-muted/40')}>
            <div className="flex min-h-14 items-center gap-2 ps-3 pe-1">
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    className="flex min-w-0 flex-1 items-center gap-2.5 py-2 text-start"
                >
                    <span className="size-6 shrink-0 rounded-full border" style={{ backgroundColor: value.color_hex || '#ccc' }} />
                    <span className="min-w-0 flex-1">
                        <span className={cn('block truncate text-sm font-semibold', !value.is_active && 'text-muted-foreground line-through')}>
                            {value.color || 'لون بدون اسم'}
                        </span>
                        <span className="text-muted-foreground block truncate text-xs">
                            <span dir="ltr">{sku}</span> · {price ? money(Number(price)) : 'السعر عند الطلب'} ·{' '}
                            {value.stock === '' ? 'مخزون مفتوح' : `مخزون ${value.stock}`}
                        </span>
                    </span>
                    <ChevronDown className={cn('text-muted-foreground size-5 shrink-0 transition-transform', open && 'rotate-180')} />
                </button>
            </div>
            {open && (
                <div className="grid gap-3 border-t p-3">
                    <VariantFields value={value} onChange={onChange} canSeeCost={canSeeCost} pricePlaceholder={basePrice} errors={errors} />
                    <div className="flex items-center justify-between">
                        <Check label="متاح للطلب" checked={value.is_active} onChange={(c) => onChange({ is_active: c })} />
                        <Button type="button" variant="ghost" className="text-destructive h-10" onClick={onRemove}>
                            <Trash2 /> حذف اللون
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

/** "＋ لون جديد" opens a blank colour card in place; it saves on its own (it isn't part of the page's form). */
function AddColour({ product, canSeeCost, basePrice }: { product: Props['product']; canSeeCost: boolean; basePrice: string }) {
    const [open, setOpen] = useState(false);
    const form = useForm(emptyVariant(basePrice));
    const err = form.errors as Record<string, string>;

    const add = () =>
        form.post(route('admin.products.variants.store', product.id), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setOpen(false);
            },
        });

    if (!open)
        return (
            <Button type="button" variant="outline" className="h-12 border-dashed" onClick={() => setOpen(true)}>
                <Plus /> لون جديد
            </Button>
        );

    return (
        <div className="bg-card ring-plum-300 grid gap-3 rounded-xl border p-3 shadow-xs ring-2">
            <div className="flex items-center justify-between">
                <h3 className="font-semibold">لون جديد</h3>
                <Button type="button" variant="ghost" size="icon" className="size-9" onClick={() => setOpen(false)} aria-label="إلغاء">
                    <X />
                </Button>
            </div>
            <VariantFields
                value={form.data}
                onChange={(patch) => form.setData({ ...form.data, ...patch })}
                errors={err}
                canSeeCost={canSeeCost}
                pricePlaceholder={basePrice}
            />
            <Check label="متاح للطلب" checked={form.data.is_active} onChange={(c) => form.setData('is_active', c)} />
            <Button type="button" disabled={form.processing} onClick={add} className="bg-plum-700 hover:bg-plum-800 h-11 text-white">
                {form.processing ? 'جاري الإضافة…' : 'إضافة اللون'}
            </Button>
        </div>
    );
}

/** What a row can do to the shared photo order (one list for the whole product; first visible = main). */
interface OrderActions {
    mainId: number | null;
    busy: boolean;
    makeMain: (id: number) => void;
    move: (id: number, dir: -1 | 1) => void;
    remove: (image: Image) => void;
}

const UNDO_MS = 8000;

/** Photos grouped the way the storefront uses them: each colour's own photos, then the general ones shown with every colour. */
function ImagesSection({ product }: { product: Props['product'] }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [undo, setUndo] = useState<{ id: number; wasMain: boolean } | null>(null);
    const uploads = usePhotoUploads(product.id);
    const ordered = product.images; // already sorted by `sort` on the server
    const groupOf = (img: Image) => img.product_variant_id ?? null;
    const mainId = ordered.find((img) => img.is_active)?.id ?? null;

    useEffect(() => {
        if (!undo) return;
        const t = setTimeout(() => setUndo(null), UNDO_MS);
        return () => clearTimeout(t);
    }, [undo]);

    const visit = { preserveScroll: true, onStart: () => (setBusy(true), setError(null)), onFinish: () => setBusy(false) };

    const save = (ids: number[]) =>
        router.patch(
            route('admin.products.images.order', product.id),
            { ids },
            { ...visit, onError: (e) => setError(Object.values(e)[0] ?? 'مقدرناش نحفظ الترتيب.') },
        );

    const actions: OrderActions = {
        mainId,
        busy,
        makeMain: (id) => save([id, ...ordered.filter((img) => img.id !== id).map((img) => img.id)]),
        // swap with the nearest photo of the same group, so arrows only reorder within what you see
        move: (id, dir) => {
            const ids = ordered.map((img) => img.id);
            const from = ids.indexOf(id);
            const group = groupOf(ordered[from]);
            let to = from + dir;
            while (to >= 0 && to < ordered.length && groupOf(ordered[to]) !== group) to += dir;
            if (to < 0 || to >= ordered.length) return;
            [ids[from], ids[to]] = [ids[to], ids[from]];
            save(ids);
        },
        // no "are you sure?": the photo goes at once and the bar below offers تراجع (the server keeps it for a day)
        remove: (image) =>
            router.delete(route('admin.products.images.destroy', image.id), {
                ...visit,
                onSuccess: () => setUndo({ id: image.id, wasMain: image.id === mainId }),
                onError: () => setError('مقدرناش نحذف الصورة.'),
            }),
    };

    const restore = () => {
        if (!undo) return;
        router.patch(
            route('admin.products.images.restore', undo.id),
            {},
            { ...visit, onSuccess: () => setUndo(null), onError: () => setError('مقدرناش نرجّع الصورة.') },
        );
    };

    const groups: { key: string; variantId: number | null; title: string; hex: string | null; hint?: string }[] = [
        ...product.variants.map((v) => ({ key: `v${v.id}`, variantId: v.id, title: v.color, hex: v.color_hex })),
        { key: 'general', variantId: null, title: 'صور عامة', hex: null, hint: 'بتظهر مع كل الألوان' },
    ];

    return (
        <FormSection>
            <ul className="text-muted-foreground grid gap-1 text-xs">
                <li>صور اللون بتظهر لما العميلة تختاره.</li>
                <li>
                    <Star className="fill-gold-400 text-gold-500 inline size-3.5 align-[-2px]" /> الرئيسية هي اللي بتظهر في قايمة المنتجات وأول ما
                    المنتج يتفتح.
                </li>
                <li>السويتش المقفول = الصورة محفوظة بس مش ظاهرة في المتجر.</li>
            </ul>
            {error && (
                <p role="alert" className="text-destructive text-xs">
                    {error}
                </p>
            )}
            <div className="grid gap-4">
                {groups.map((g) => (
                    <ImageGroup
                        key={g.key}
                        productId={product.id}
                        variantId={g.variantId}
                        title={g.title}
                        hex={g.hex}
                        hint={g.hint}
                        images={ordered.filter((img) => groupOf(img) === g.variantId)}
                        pending={uploads.filter((j) => !j.replaceId && j.variantId === g.variantId)}
                        replacing={uploads.filter((j) => j.replaceId)}
                        variants={product.variants}
                        actions={actions}
                    />
                ))}
            </div>

            {undo && (
                <div
                    role="status"
                    className="bg-plum-900 fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-xl py-2 ps-4 pe-2 text-sm text-white shadow-lg"
                >
                    <span className="min-w-0 flex-1">{undo.wasMain ? 'اتحذفت الصورة الرئيسية.' : 'اتحذفت الصورة.'}</span>
                    <Button
                        type="button"
                        variant="ghost"
                        disabled={busy}
                        onClick={restore}
                        className="text-gold-300 hover:text-gold-300 h-10 shrink-0 font-semibold hover:bg-white/10"
                    >
                        <Undo2 /> تراجع
                    </Button>
                </div>
            )}
        </FormSection>
    );
}

function ImageGroup({
    productId,
    variantId,
    title,
    hex,
    hint,
    images,
    pending,
    replacing,
    variants,
    actions,
}: {
    productId: number;
    variantId: number | null;
    title: string;
    hex: string | null;
    hint?: string;
    images: Image[];
    pending: UploadJob[];
    replacing: UploadJob[];
    variants: Variant[];
    actions: OrderActions;
}) {
    const input = useRef<HTMLInputElement>(null);

    const pick = (files: FileList | null) => {
        if (files?.length)
            photoUploads.add(
                productId,
                Array.from(files, (file) => ({ file, variantId })),
            );
        if (input.current) input.current.value = '';
    };

    const empty = images.length === 0 && pending.length === 0;

    return (
        <section className="min-w-0 rounded-lg border p-2.5">
            <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                    {hex ? (
                        <span className="size-5 shrink-0 rounded-full border" style={{ backgroundColor: hex }} />
                    ) : (
                        <Images className="text-muted-foreground size-5 shrink-0" />
                    )}
                    <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold">{title}</h3>
                        <p className="text-muted-foreground text-xs">
                            {images.length ? photosLabel(images.length) : 'مفيش صور'}
                            {hint && ` · ${hint}`}
                        </p>
                    </div>
                </div>
                <Button type="button" variant="outline" size="sm" className="h-9 shrink-0" onClick={() => input.current?.click()}>
                    <Upload /> رفع
                </Button>
                <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => pick(e.target.files)} />
            </div>
            {empty ? (
                <button
                    type="button"
                    onClick={() => input.current?.click()}
                    className="text-muted-foreground hover:bg-muted mt-3 flex h-16 w-full items-center justify-center gap-2 rounded-md border border-dashed text-xs"
                >
                    <ImagePlus className="size-5" /> {variantId ? 'مفيش صور للون ده — اضغطي للرفع' : 'مفيش صور عامة'}
                </button>
            ) : (
                <ul className="mt-3 grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {images.map((img, i) => (
                        <ImageRow
                            key={img.id}
                            image={img}
                            productId={productId}
                            variants={variants}
                            actions={actions}
                            job={replacing.find((j) => j.replaceId === img.id)}
                            first={i === 0}
                            last={i === images.length - 1}
                        />
                    ))}
                    {pending.map((job) => (
                        <PendingRow key={job.key} job={job} />
                    ))}
                </ul>
            )}
        </section>
    );
}

/** Upload progress over a thumbnail ("بنجهّز" while resizing on the device, then the % sent). */
function JobOverlay({ job }: { job: UploadJob }) {
    if (job.status === 'failed')
        return (
            <span className="bg-destructive/70 absolute inset-0 grid place-items-center rounded-md text-[10px] font-semibold text-white">فشل</span>
        );
    return (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-md bg-black/45 text-[10px] font-semibold text-white">
            {job.status === 'uploading' ? `${job.progress}%` : job.status === 'preparing' ? 'بنجهّز…' : 'مستنية'}
            <span className="h-1 w-10 overflow-hidden rounded-full bg-white/30">
                <span
                    className="bg-gold-300 block h-full transition-[width]"
                    style={{ width: `${job.status === 'uploading' ? job.progress : 0}%` }}
                />
            </span>
        </span>
    );
}

function JobError({ job }: { job: UploadJob }) {
    return (
        <div className="grid gap-1.5">
            <p className="text-destructive text-xs">{job.error}</p>
            <div className="flex gap-2">
                <Button type="button" size="sm" variant="outline" className="h-9" onClick={() => photoUploads.retry(job.key)}>
                    <RotateCw /> إعادة
                </Button>
                <Button type="button" size="sm" variant="ghost" className="text-muted-foreground h-9" onClick={() => photoUploads.cancel(job.key)}>
                    إلغاء
                </Button>
            </div>
        </div>
    );
}

/** A picked photo still on its way up: shown in place right away, with its own progress and retry. */
function PendingRow({ job }: { job: UploadJob }) {
    return (
        <li className="flex min-w-0 gap-2.5 rounded-lg border border-dashed p-2">
            <div className="relative shrink-0">
                <img src={job.preview} alt="" className="size-[4.5rem] rounded-md object-cover" />
                <JobOverlay job={job} />
            </div>
            <div className="grid min-w-0 flex-1 content-center gap-1">
                {job.status === 'failed' ? (
                    <JobError job={job} />
                ) : (
                    <p className="text-muted-foreground text-xs">{job.status === 'waiting' ? 'مستنية دورها…' : 'بترفع…'}</p>
                )}
            </div>
        </li>
    );
}

function ImageRow({
    image,
    productId,
    variants,
    actions,
    job,
    first,
    last,
}: {
    image: Image;
    productId: number;
    variants: Variant[];
    actions: OrderActions;
    job?: UploadJob;
    first: boolean;
    last: boolean;
}) {
    const [error, setError] = useState<string | null>(null);
    const input = useRef<HTMLInputElement>(null);
    const isMain = actions.mainId === image.id;

    // moving to another colour saves right away (no separate save button)
    const changeColour = (value: string) =>
        router.patch(
            route('admin.products.images.update', image.id),
            { product_variant_id: value || null },
            { preserveScroll: true, onError: (e) => setError(Object.values(e)[0] ?? null), onSuccess: () => setError(null) },
        );

    const replace = (files: FileList | null) => {
        const file = files?.[0];
        if (file) photoUploads.replace(productId, image.id, image.product_variant_id, file);
        if (input.current) input.current.value = '';
    };

    const iconBtn = 'size-9 shrink-0';

    return (
        <li
            className={cn(
                'flex min-w-0 gap-2.5 rounded-lg border p-2',
                isMain && 'border-gold-400 bg-gold-100/40',
                !image.is_active && 'bg-muted/50',
            )}
        >
            <div className="relative shrink-0">
                <img
                    src={job?.preview ?? image.url}
                    alt=""
                    className={cn('size-[4.5rem] rounded-md object-cover', !image.is_active && 'opacity-40 grayscale')}
                />
                {job && <JobOverlay job={job} />}
                {isMain ? (
                    <span className="bg-plum-800/90 text-gold-300 absolute inset-x-0 bottom-0 flex items-center justify-center gap-0.5 rounded-b-md py-0.5 text-[10px] font-semibold">
                        <Star className="fill-gold-300 size-2.5" /> الرئيسية
                    </span>
                ) : (
                    image.is_active && (
                        <button
                            type="button"
                            disabled={actions.busy}
                            onClick={() => actions.makeMain(image.id)}
                            title="اجعليها الرئيسية"
                            aria-label="اجعليها الصورة الرئيسية"
                            className="text-gold-600 hover:text-gold-700 absolute -end-1.5 -top-1.5 grid size-8 place-items-center rounded-full border bg-white/95 shadow-sm disabled:opacity-50"
                        >
                            <Star className="size-4" />
                        </button>
                    )
                )}
            </div>
            <div className="grid min-w-0 flex-1 gap-1.5">
                <div className="flex min-w-0 items-center gap-1">
                    <select
                        value={s(image.product_variant_id)}
                        onChange={(e) => changeColour(e.target.value)}
                        className={cn(nativeSelectClass, 'min-w-0 flex-1')}
                        aria-label="لون الصورة"
                    >
                        <option value="">عامة (كل الألوان)</option>
                        {variants.map((v) => (
                            <option key={v.id} value={v.id}>
                                {v.color}
                            </option>
                        ))}
                    </select>
                    <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className={iconBtn}
                        disabled={!!job && job.status !== 'failed'}
                        onClick={() => input.current?.click()}
                        title="استبدال الصورة"
                        aria-label="استبدال الصورة (نفس المكان واللون)"
                    >
                        <RefreshCw />
                    </Button>
                    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => replace(e.target.files)} />
                </div>
                <div className="flex items-center gap-1">
                    <ActiveSwitch value={image.is_active} url={route('admin.products.images.active', image.id)} showLabel={false} name="الصورة" />
                    <div className="ms-auto flex items-center">
                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className={iconBtn}
                            disabled={first || actions.busy}
                            onClick={() => actions.move(image.id, -1)}
                            aria-label="لفوق"
                        >
                            <ChevronUp />
                        </Button>
                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className={iconBtn}
                            disabled={last || actions.busy}
                            onClick={() => actions.move(image.id, 1)}
                            aria-label="لتحت"
                        >
                            <ChevronDown />
                        </Button>
                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            disabled={actions.busy}
                            onClick={() => actions.remove(image)}
                            className={cn(iconBtn, 'text-destructive')}
                            aria-label="حذف الصورة"
                        >
                            <Trash2 />
                        </Button>
                    </div>
                </div>
                {job?.status === 'failed' && <JobError job={job} />}
                {error && <p className="text-destructive text-xs">{error}</p>}
            </div>
        </li>
    );
}
