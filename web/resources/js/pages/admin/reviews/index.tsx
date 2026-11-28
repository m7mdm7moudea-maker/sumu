import { ActiveSwitch } from '@/components/admin/active-switch';
import { Field, nativeSelectClass } from '@/components/admin/field';
import { BulkBar, DataTable, ListToolbar, Pagination, SortSelect, useListQuery, type Paginated, type SortState } from '@/components/admin/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AdminLayout from '@/layouts/admin-layout';
import { Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ChevronLeft, Eye, EyeOff, ImageIcon, Plus, Quote, Star, StarOff, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { RatingStars } from './rating-stars';

interface Review {
    id: number;
    kind: 'screenshot' | 'text';
    image: string | null;
    name: string | null;
    city: string | null;
    body: string | null;
    rating: number | null;
    product: string | null;
    is_published: boolean;
    is_featured: boolean;
}

interface Filters {
    q: string;
    kind: '' | 'screenshot' | 'text';
    published: '' | 'yes' | 'no';
    featured: '' | 'yes' | 'no';
    product_id: number | '';
}

interface Props {
    reviews: Paginated<Review>;
    filters: Filters;
    sort: SortState;
    products: { id: number; name: string }[];
    home_limit: number;
    featured_count: number;
}

const n = (v: number) => v.toLocaleString('ar-EG-u-nu-latn');
const SORTS = { order: 'الترتيب', newest: 'الأحدث', rating: 'التقييم' };

function Thumb({ r, size }: { r: Review; size: string }) {
    if (r.image && r.kind === 'screenshot')
        return <img src={r.image} alt="" loading="lazy" className={`${size} bg-muted shrink-0 rounded-lg object-cover object-top`} />;
    if (r.image) return <img src={r.image} alt="" loading="lazy" className={`${size} shrink-0 rounded-full object-cover`} />;
    return (
        <div className={`bg-plum-50 text-plum-700 flex ${size} shrink-0 items-center justify-center rounded-full`}>
            {r.kind === 'text' ? <Quote className="size-5 -scale-x-100" /> : <ImageIcon className="size-5" />}
        </div>
    );
}

function Badges({ r }: { r: Review }) {
    return (
        <span className="flex flex-wrap gap-1.5 [&>*]:whitespace-nowrap">
            <Badge variant="outline">{r.kind === 'screenshot' ? 'صورة رسالة' : 'رأي مكتوب'}</Badge>
            {r.is_featured && (
                <Badge>
                    <Star className="size-3" /> في الرئيسية
                </Badge>
            )}
        </span>
    );
}

export default function ReviewsIndex({ reviews, filters, sort, products, home_limit, featured_count }: Props) {
    const { go, sortBy } = useListQuery(
        'admin.reviews.index',
        { ...filters, sort: sort.sort, dir: sort.dir } as Record<string, string | number | boolean>,
        { sort: 'order', dir: 'asc' },
    );
    const [draft, setDraft] = useState({
        kind: filters.kind,
        published: filters.published,
        featured: filters.featured,
        product_id: filters.product_id,
    });
    const [selected, setSelected] = useState<number[]>([]);
    const [busy, setBusy] = useState(false);
    const activeFilters = (filters.kind ? 1 : 0) + (filters.published ? 1 : 0) + (filters.featured ? 1 : 0) + (filters.product_id !== '' ? 1 : 0);
    // moving up/down is only meaningful on the whole list in its own order
    const canReorder = sort.sort === 'order' && sort.dir === 'asc' && !filters.q && activeFilters === 0;
    const firstId = canReorder && reviews.from === 1 ? reviews.data[0]?.id : undefined;
    const lastId = canReorder && reviews.to === reviews.total ? reviews.data[reviews.data.length - 1]?.id : undefined;

    const bulk = (action: 'publish' | 'hide' | 'feature' | 'unfeature') =>
        router.patch(
            route('admin.reviews.bulk'),
            { ids: selected, action },
            { preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false), onSuccess: () => setSelected([]) },
        );
    const move = (r: Review, direction: 'up' | 'down') => router.patch(route('admin.reviews.move', r.id), { direction }, { preserveScroll: true });
    const remove = (r: Review) => {
        if (confirm('حذف الرأي ده نهائيًا؟')) router.delete(route('admin.reviews.destroy', r.id), { preserveScroll: true });
    };

    const publishSwitch = (r: Review, showLabel = true) => (
        <ActiveSwitch
            value={r.is_published}
            url={route('admin.reviews.bulk')}
            body={(on) => ({ ids: [r.id], action: on ? 'publish' : 'hide' })}
            onLabel="منشور"
            offLabel="مخفي"
            showLabel={showLabel}
            name={r.name ?? 'صورة رسالة'}
        />
    );

    const actions = (r: Review) => (
        <span className="flex shrink-0 items-center">
            {canReorder && (
                <>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-10"
                        disabled={r.id === firstId}
                        onClick={() => move(r, 'up')}
                        aria-label="تحريك لأعلى"
                    >
                        <ArrowUp />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-10"
                        disabled={r.id === lastId}
                        onClick={() => move(r, 'down')}
                        aria-label="تحريك لأسفل"
                    >
                        <ArrowDown />
                    </Button>
                </>
            )}
            <Button type="button" variant="ghost" size="icon" className="text-destructive size-10" onClick={() => remove(r)} aria-label="حذف">
                <Trash2 />
            </Button>
        </span>
    );

    return (
        <AdminLayout title="آراء العميلات" wide>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold">آراء العميلات</h1>
                    <p className="text-muted-foreground text-xs leading-relaxed">
                        الآراء المنشورة والمميّزة (⭐) بتظهر في الصفحة الرئيسية (أول {n(home_limit)} بالترتيب)، والمربوطة بمنتج بتظهر في صفحته. الآن
                        في الرئيسية: {n(featured_count)}.
                    </p>
                </div>
                <Button asChild className="bg-plum-700 hover:bg-plum-800 shrink-0 text-white">
                    <Link href={route('admin.reviews.create')}>
                        <Plus /> رأي جديد
                    </Link>
                </Button>
            </div>

            <ListToolbar
                q={filters.q}
                onSearch={(q) => go({ q })}
                placeholder="بحث بالاسم أو نص الرأي"
                activeFilters={activeFilters}
                onApply={() => go(draft)}
                onReset={() => {
                    const clear = { kind: '' as const, published: '' as const, featured: '' as const, product_id: '' as const };
                    setDraft(clear);
                    go(clear);
                }}
                extra={<SortSelect options={SORTS} sort={sort} onChange={(s) => go({ sort: s.sort, dir: s.dir })} />}
                filters={
                    <>
                        <Field label="النوع">
                            <select
                                className={nativeSelectClass}
                                value={draft.kind}
                                onChange={(e) => setDraft({ ...draft, kind: e.target.value as Filters['kind'] })}
                            >
                                <option value="">الكل</option>
                                <option value="screenshot">صورة رسالة</option>
                                <option value="text">رأي مكتوب</option>
                            </select>
                        </Field>
                        <Field label="الحالة">
                            <select
                                className={nativeSelectClass}
                                value={draft.published}
                                onChange={(e) => setDraft({ ...draft, published: e.target.value as Filters['published'] })}
                            >
                                <option value="">الكل</option>
                                <option value="yes">منشور</option>
                                <option value="no">مخفي</option>
                            </select>
                        </Field>
                        <Field label="الصفحة الرئيسية">
                            <select
                                className={nativeSelectClass}
                                value={draft.featured}
                                onChange={(e) => setDraft({ ...draft, featured: e.target.value as Filters['featured'] })}
                            >
                                <option value="">الكل</option>
                                <option value="yes">ظاهر في الرئيسية</option>
                                <option value="no">مش في الرئيسية</option>
                            </select>
                        </Field>
                        <Field label="المنتج">
                            <select
                                className={nativeSelectClass}
                                value={draft.product_id}
                                onChange={(e) => setDraft({ ...draft, product_id: e.target.value ? Number(e.target.value) : '' })}
                            >
                                <option value="">كل المنتجات</option>
                                {products.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </>
                }
            />

            <DataTable
                rows={reviews.data}
                sort={sort}
                onSort={(k) => sortBy(k, k === 'order' ? 'asc' : 'desc')}
                empty="لسه مفيش آراء. اضغطي «رأي جديد» لإضافة أول رأي."
                selectable
                selected={selected}
                onSelectedChange={setSelected}
                rowLabel={(r) => r.name ?? 'صورة رسالة'}
                href={(r) => route('admin.reviews.edit', r.id)}
                columns={[
                    { key: 'thumb', header: 'الصورة', cell: (r) => <Thumb r={r} size="size-12" />, className: 'w-16' },
                    {
                        key: 'who',
                        header: 'العميلة',
                        cell: (r) => (
                            <span className="grid">
                                {r.name ?? (r.kind === 'screenshot' ? 'صورة رسالة' : '—')}
                                {r.city && <span className="text-muted-foreground text-xs font-normal">{r.city}</span>}
                            </span>
                        ),
                    },
                    {
                        key: 'body',
                        header: 'الرأي',
                        cell: (r) => <span className="line-clamp-2 max-w-sm text-xs leading-relaxed">{r.body ?? '—'}</span>,
                    },
                    { key: 'rating', header: 'التقييم', sort: 'rating', cell: (r) => (r.rating ? <RatingStars value={r.rating} size="sm" /> : '—') },
                    { key: 'product', header: 'المنتج', cell: (r) => r.product ?? '—' },
                    {
                        key: 'status',
                        header: 'الحالة',
                        cell: (r) => (
                            <span className="flex flex-wrap items-center gap-1.5">
                                {publishSwitch(r)}
                                <Badges r={r} />
                            </span>
                        ),
                    },
                    { key: 'actions', header: '', cell: actions, className: 'w-px' },
                ]}
                card={(r) => (
                    <div className="flex items-start gap-1">
                        <Link href={route('admin.reviews.edit', r.id)} className="flex min-w-0 flex-1 items-start gap-3">
                            <Thumb r={r} size="size-14" />
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold">
                                    {r.name ?? 'صورة رسالة'}
                                    {r.city && <span className="text-muted-foreground text-xs font-normal"> · {r.city}</span>}
                                </p>
                                {r.rating && <RatingStars value={r.rating} size="sm" className="mt-0.5" />}
                                {r.body && <p className="text-muted-foreground mt-1 line-clamp-2 text-xs leading-relaxed">{r.body}</p>}
                                {r.product && <p className="text-plum-700 mt-1 text-xs">عن: {r.product}</p>}
                                <div className="mt-1.5">
                                    <Badges r={r} />
                                </div>
                            </div>
                            <ChevronLeft className="text-muted-foreground mt-1 size-5 shrink-0" />
                        </Link>
                        <div className="-me-2 flex flex-col items-center [&>span]:flex-col">
                            {publishSwitch(r, false)}
                            {actions(r)}
                        </div>
                    </div>
                )}
            />

            <Pagination page={reviews} />

            <BulkBar count={selected.length} noun="رأي" onClear={() => setSelected([])}>
                <Button type="button" disabled={busy} onClick={() => bulk('publish')} className="bg-plum-700 hover:bg-plum-800 text-white">
                    <Eye /> نشر
                </Button>
                <Button type="button" variant="outline" disabled={busy} onClick={() => bulk('hide')}>
                    <EyeOff /> إخفاء
                </Button>
                <Button type="button" variant="outline" disabled={busy} onClick={() => bulk('feature')}>
                    <Star /> في الرئيسية
                </Button>
                <Button type="button" variant="outline" disabled={busy} onClick={() => bulk('unfeature')}>
                    <StarOff /> شيل من الرئيسية
                </Button>
            </BulkBar>
        </AdminLayout>
    );
}
