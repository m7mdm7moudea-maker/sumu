import { Field, nativeSelectClass } from '@/components/admin/field';
import { Check, FormAlert, formGrid, FormSection, hasErrorIn, SaveBar, SectionTabs, textareaClass, useHashTab } from '@/components/admin/form-kit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { Images, Plus, Trash2 } from 'lucide-react';
import { FormEvent } from 'react';
import { PhotoPicker, photosLabel } from './photo-picker';
import { photoUploads } from './photo-uploads';
import { emptyVariant, VariantFields, type VariantDraft } from './variant-fields';

type DraftWithPhotos = VariantDraft & { images: File[] };
const newVariant = (): DraftWithPhotos => ({ ...emptyVariant(), images: [] });

interface Props {
    categories: { id: number; name: string }[];
    can_see_cost: boolean;
    code_mode: 'auto' | 'manual';
    code_suggestions: Record<string, string>;
}

const TABS = ['details', 'colors', 'photos'];
const DETAIL_FIELDS = ['category_id', 'code', 'name', 'name_en', 'description', 'material', 'price', 'compare_at_price'];

/**
 * New product: the same three tabs as the edit page (البيانات | الألوان | الصور) and one save bar for all of them.
 * Photos are picked here per colour; after the save they upload one by one on the edit page this opens.
 */
export default function ProductCreate({ categories, can_see_cost, code_mode, code_suggestions }: Props) {
    const [tab, setTab] = useHashTab(TABS);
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
        images: [] as File[],
        variants: [newVariant()] as DraftWithPhotos[],
    });

    const err = form.errors as Record<string, string>;
    const setVariant = (i: number, patch: Partial<DraftWithPhotos>) =>
        form.setData(
            'variants',
            form.data.variants.map((v, idx) => (idx === i ? { ...v, ...patch } : v)),
        );
    const photoCount = form.data.images.length + form.data.variants.reduce((n, v) => n + v.images.length, 0);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        // the product is saved without photos; they then go up one by one (resized on the device) on the edit page this redirects to
        form.transform((data) => ({
            ...data,
            images: [],
            variants: data.variants.map((v) => ({ ...v, images: [] })),
        }));
        form.post(route('admin.products.store'), {
            preserveScroll: true,
            onError: (errors) => setTab(hasErrorIn(errors, DETAIL_FIELDS) ? 'details' : 'colors'),
            onSuccess: (page) => {
                const product = (page.props as { product?: { id: number; variants: { id: number }[] } }).product;
                if (!product || photoCount === 0) return;
                const ids = [...product.variants].map((v) => v.id).sort((a, b) => a - b); // created in form order
                photoUploads.add(product.id, [
                    ...form.data.images.map((file) => ({ file, variantId: null })),
                    ...form.data.variants.flatMap((v, i) => v.images.map((file) => ({ file, variantId: ids[i] ?? null }))),
                ]);
                window.location.hash = 'photos'; // the edit page opens on its photos tab to show the uploads
            },
        });
    };

    return (
        <AdminLayout title="منتج جديد" parents={[{ title: 'المنتجات', href: route('admin.products.index', {}, false) }]}>
            <SectionTabs
                value={tab}
                onChange={setTab}
                tabs={[
                    { id: 'details', label: 'البيانات', error: hasErrorIn(err, DETAIL_FIELDS) },
                    { id: 'colors', label: 'الألوان', count: form.data.variants.length, error: hasErrorIn(err, ['variants']) },
                    { id: 'photos', label: 'الصور', count: photoCount },
                ]}
            />

            <form onSubmit={submit} className="grid gap-4">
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
                            {code_mode === 'auto' ? (
                                <Field label="الكود (تلقائي)" error={err.code}>
                                    <Input
                                        dir="ltr"
                                        value={code_suggestions[form.data.category_id] ?? ''}
                                        readOnly
                                        className="bg-muted h-11 font-mono"
                                    />
                                </Field>
                            ) : (
                                <Field label="الكود" error={err.code}>
                                    <Input
                                        dir="ltr"
                                        value={form.data.code}
                                        onChange={(e) => form.setData('code', e.target.value.toUpperCase())}
                                        maxLength={20}
                                        placeholder="KHM-R"
                                        className="h-11 font-mono"
                                    />
                                </Field>
                            )}
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <Field label="الاسم" error={err.name}>
                                <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className="h-11" autoFocus />
                            </Field>
                            <Field label="بالإنجليزي (بيتحوّل لرابط المنتج)" error={err.name_en}>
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
                        <p className="text-muted-foreground -mt-1 text-xs">السعر 0 = «السعر عند الطلب». المنتج بيفضل مخفي لحد ما تعلّمي «ظاهر».</p>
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

                <div className={cn('grid items-start gap-3 lg:grid-cols-2', tab !== 'colors' && 'hidden')}>
                    <p className="text-muted-foreground col-span-full text-xs">
                        السعر الفاضي بياخد سعر المنتج، والمخزون الفاضي = مفتوح. كود كل لون بيتولّد تلقائي.
                    </p>
                    {form.data.variants.map((v, i) => (
                        <FormSection
                            key={i}
                            title={v.color || `لون ${i + 1}`}
                            actions={
                                form.data.variants.length > 1 && (
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        className="text-destructive size-9"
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
                                )
                            }
                        >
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
                            <Check label="متاح للطلب" checked={v.is_active} onChange={(c) => setVariant(i, { is_active: c })} />
                        </FormSection>
                    ))}
                    {err.variants && <p className="text-destructive col-span-full text-xs">{err.variants}</p>}
                    <Button
                        type="button"
                        variant="outline"
                        className="h-12 border-dashed"
                        onClick={() => form.setData('variants', [...form.data.variants, newVariant()])}
                    >
                        <Plus /> لون تاني
                    </Button>
                </div>

                <div className={cn('grid items-start gap-3 lg:grid-cols-2', tab !== 'photos' && 'hidden')}>
                    <p className="text-muted-foreground col-span-full text-xs">
                        صور اللون بتظهر لما العميلة تختاره، والعامة مع كل الألوان. أول صورة هي الرئيسية (تقدري تغيّريها بعدين بـ ⭐). الصور بتتصغّر
                        على الموبايل قبل الرفع، فمتقلقيش من حجمها.
                    </p>
                    {form.data.variants.map((v, i) => (
                        <FormSection
                            key={i}
                            title={v.color || `لون ${i + 1}`}
                            actions={<span className="size-5 rounded-full border" style={{ backgroundColor: v.color_hex || '#ccc' }} />}
                        >
                            <PhotoPicker files={v.images} onChange={(images) => setVariant(i, { images })} label={`صور ${v.color || 'اللون'}`} />
                        </FormSection>
                    ))}
                    <FormSection title="صور عامة" description="بتظهر مع كل الألوان." actions={<Images className="text-muted-foreground size-5" />}>
                        <PhotoPicker files={form.data.images} onChange={(images) => form.setData('images', images)} />
                    </FormSection>
                </div>

                <SaveBar
                    processing={form.processing}
                    dirty={form.isDirty}
                    label={photoCount > 0 ? `حفظ المنتج مع ${photosLabel(photoCount)}` : 'حفظ المنتج'}
                    hint={photoCount === 0 ? 'ممكن تضيفي الصور دلوقتي من تبويب «الصور» أو بعدين.' : undefined}
                />
            </form>
        </AdminLayout>
    );
}
