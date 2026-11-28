import { ActiveSwitch } from '@/components/admin/active-switch';
import { Field, nativeSelectClass } from '@/components/admin/field';
import { BulkBar, DataTable, ListToolbar, Pagination, SortSelect, useListQuery, type Paginated, type SortState } from '@/components/admin/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AdminLayout from '@/layouts/admin-layout';
import { money } from '@/lib/admin';
import { useCan } from '@/lib/permissions';
import { Link, router } from '@inertiajs/react';
import { ChevronLeft, Eye, EyeOff, ImageOff, Plus } from 'lucide-react';
import { useState } from 'react';

interface Variant {
    id: number;
    color: string;
    color_hex: string | null;
    stock: number | null;
    is_active: boolean;
}

interface Product {
    id: number;
    name: string;
    code: string | null;
    category: string | null;
    price: number;
    is_active: boolean;
    is_offer: boolean;
    image: string | null;
    stock_total: number | null;
    variants: Variant[];
}

interface Filters {
    q: string;
    category_id: number | '';
    status: '' | 'active' | 'hidden';
    offer: boolean;
    low: boolean;
}

interface Props {
    products: Paginated<Product>;
    filters: Filters;
    sort: SortState;
    categories: { id: number; name: string }[];
    low_stock: number;
}

const n = (v: number) => v.toLocaleString('ar-EG-u-nu-latn');
const SORTS = { order: 'الترتيب', name: 'الاسم', price: 'السعر', stock: 'المخزون' };

function Thumb({ p, size }: { p: Product; size: string }) {
    return p.image ? (
        <img src={p.image} alt="" className={`${size} shrink-0 rounded-lg object-cover`} />
    ) : (
        <div className={`bg-muted text-muted-foreground flex ${size} shrink-0 items-center justify-center rounded-lg`}>
            <ImageOff className="size-5" />
        </div>
    );
}

function Dots({ p }: { p: Product }) {
    return (
        <div className="flex flex-wrap gap-1.5">
            {p.variants.map((v) => (
                <span key={v.id} title={v.color} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${v.is_active ? '' : 'opacity-40'}`}>
                    <span className="size-3 rounded-full border" style={{ backgroundColor: v.color_hex ?? '#ccc' }} />
                    {v.stock === null ? '∞' : n(v.stock)}
                </span>
            ))}
        </div>
    );
}

export default function ProductsIndex({ products, filters, sort, categories, low_stock }: Props) {
    const { can } = useCan();
    const canManage = can('products.manage');
    const { go, sortBy } = useListQuery('admin.products.index', { ...filters, sort: sort.sort, dir: sort.dir } as Record<string, string | number | boolean>, { sort: 'order', dir: 'asc' });
    const [draft, setDraft] = useState({ category_id: filters.category_id, status: filters.status, offer: filters.offer, low: filters.low });
    const [selected, setSelected] = useState<number[]>([]);
    const [busy, setBusy] = useState(false);
    const activeFilters = (filters.category_id !== '' ? 1 : 0) + (filters.status ? 1 : 0) + (filters.offer ? 1 : 0) + (filters.low ? 1 : 0);

    const setVisibility = (is_active: boolean) =>
        router.patch(
            route('admin.products.bulk-visibility'),
            { ids: selected, is_active },
            {
                preserveScroll: true,
                onStart: () => setBusy(true),
                onFinish: () => setBusy(false),
                onSuccess: () => setSelected([]),
            },
        );

    return (
        <AdminLayout title="المنتجات" wide>
            <div className="flex items-center justify-between gap-3">
                <h1 className="text-xl font-bold">المنتجات</h1>
                {canManage && (
                    <Button asChild className="bg-plum-700 hover:bg-plum-800 text-white">
                        <Link href={route('admin.products.create')}>
                            <Plus /> منتج جديد
                        </Link>
                    </Button>
                )}
            </div>

            <ListToolbar
                q={filters.q}
                onSearch={(q) => go({ q })}
                placeholder="بحث بالاسم أو الكود أو اللون"
                activeFilters={activeFilters}
                onApply={() => go(draft)}
                onReset={() => {
                    const clear = { category_id: '' as const, status: '' as const, offer: false, low: false };
                    setDraft(clear);
                    go(clear);
                }}
                extra={<SortSelect options={SORTS} sort={sort} onChange={(s) => go({ sort: s.sort, dir: s.dir })} />}
                filters={
                    <>
                        <Field label="القسم">
                            <select className={nativeSelectClass} value={draft.category_id} onChange={(e) => setDraft({ ...draft, category_id: e.target.value ? Number(e.target.value) : '' })}>
                                <option value="">كل الأقسام</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="الحالة">
                            <select className={nativeSelectClass} value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Filters['status'] })}>
                                <option value="">الكل</option>
                                <option value="active">ظاهر</option>
                                <option value="hidden">مخفي</option>
                            </select>
                        </Field>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" className="size-4" checked={draft.offer} onChange={(e) => setDraft({ ...draft, offer: e.target.checked })} />
                            عرض فقط
                        </label>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" className="size-4" checked={draft.low} onChange={(e) => setDraft({ ...draft, low: e.target.checked })} />
                            مخزون قليل (≤ {n(low_stock)})
                        </label>
                    </>
                }
            />

            <DataTable
                rows={products.data}
                sort={sort}
                onSort={(k) => sortBy(k, k === 'order' || k === 'name' ? 'asc' : 'desc')}
                empty="لا توجد منتجات."
                selectable={canManage}
                selected={selected}
                onSelectedChange={setSelected}
                rowLabel={(p) => p.name}
                href={(p) => route('admin.products.edit', p.id)}
                columns={[
                    { key: 'image', header: 'صورة', cell: (p) => <Thumb p={p} size="size-12" />, className: 'w-16' },
                    {
                        key: 'name',
                        header: 'المنتج',
                        sort: 'name',
                        cell: (p) => (
                            <span className="grid">
                                {p.name}
                                <span className="text-muted-foreground text-xs font-normal">
                                    {p.category}
                                    {p.code && (
                                        <>
                                            {' · '}
                                            <bdi dir="ltr">{p.code}</bdi>
                                        </>
                                    )}
                                </span>
                            </span>
                        ),
                    },
                    { key: 'price', header: 'السعر', sort: 'price', cell: (p) => (p.price > 0 ? money(p.price) : <Badge variant="outline">السعر عند الطلب</Badge>) },
                    { key: 'colors', header: 'الألوان', cell: (p) => <Dots p={p} /> },
                    { key: 'stock', header: 'المخزون', sort: 'stock', cell: (p) => (p.variants.every((v) => v.stock === null) ? '∞' : n(p.stock_total ?? 0)) },
                    {
                        key: 'status',
                        header: 'الحالة',
                        cell: (p) => (
                            <span className="flex flex-wrap items-center gap-1.5">
                                {canManage ? (
                                    <ActiveSwitch value={p.is_active} url={route('admin.products.bulk-visibility')} extra={{ ids: [p.id] }} name={p.name} />
                                ) : (
                                    <Badge variant={p.is_active ? 'outline' : 'secondary'}>{p.is_active ? 'ظاهر' : 'مخفي'}</Badge>
                                )}
                                {p.is_offer && <Badge>عرض</Badge>}
                            </span>
                        ),
                    },
                ]}
                card={(p) => (
                    <div className="flex items-center gap-3">
                    <Link href={route('admin.products.edit', p.id)} className="flex min-w-0 flex-1 items-center gap-3">
                        <Thumb p={p} size="size-16" />
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                                <p className="truncate font-semibold">{p.name}</p>
                                {!canManage && !p.is_active && <Badge variant="secondary">مخفي</Badge>}
                                {p.is_offer && <Badge>عرض</Badge>}
                            </div>
                            <p className="text-muted-foreground text-xs">
                                {p.category} · {p.price > 0 ? money(p.price) : 'السعر عند الطلب'}
                                {p.code && (
                                    <>
                                        {' · '}
                                        <bdi dir="ltr">{p.code}</bdi>
                                    </>
                                )}
                            </p>
                            <div className="mt-1.5">
                                <Dots p={p} />
                            </div>
                        </div>
                    </Link>
                    {canManage ? (
                        <ActiveSwitch value={p.is_active} url={route('admin.products.bulk-visibility')} extra={{ ids: [p.id] }} name={p.name} showLabel={false} />
                    ) : (
                        <ChevronLeft className="text-muted-foreground size-5 shrink-0" />
                    )}
                    </div>
                )}
            />

            <Pagination page={products} />

            {canManage && (
                <BulkBar count={selected.length} noun="منتج" onClear={() => setSelected([])}>
                    <Button type="button" disabled={busy} onClick={() => setVisibility(true)} className="bg-plum-700 hover:bg-plum-800 text-white">
                        <Eye /> إظهار
                    </Button>
                    <Button type="button" variant="outline" disabled={busy} onClick={() => setVisibility(false)}>
                        <EyeOff /> إخفاء
                    </Button>
                </BulkBar>
            )}
        </AdminLayout>
    );
}
