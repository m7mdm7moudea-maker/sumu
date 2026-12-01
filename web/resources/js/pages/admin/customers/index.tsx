import { Field, nativeSelectClass } from '@/components/admin/field';
import { DataTable, ListToolbar, Pagination, SortSelect, useListQuery, type Paginated, type SortState } from '@/components/admin/table';
import AdminLayout from '@/layouts/admin-layout';
import { cairoDate } from '@/lib/admin';
import { Button } from '@/components/ui/button';
import { useCan } from '@/lib/permissions';
import { Link } from '@inertiajs/react';
import { ChevronLeft, UserPlus } from 'lucide-react';
import { useState } from 'react';

interface Customer {
    id: number;
    name: string;
    phone: string;
    governorate: string | null;
    orders_count: number;
    returns_count: number;
    last_order_at: string | null;
    risky: boolean;
}

interface Filters {
    q: string;
    governorate_id: number | '';
    risky: boolean;
}

interface Props {
    customers: Paginated<Customer>;
    filters: Filters;
    sort: SortState;
    governorates: { id: number; name: string }[];
}

const n = (v: number) => v.toLocaleString('ar-EG-u-nu-latn');
const SORTS = { latest: 'الأحدث', name: 'الاسم', orders_count: 'عدد الطلبات', returns_count: 'المرتجعات', last_order_at: 'آخر طلب' };

const RiskBadge = () => <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-900">كتير المرتجع</span>;

export default function CustomersIndex({ customers, filters, sort, governorates }: Props) {
    const { go, sortBy } = useListQuery('admin.customers.index', { ...filters, sort: sort.sort, dir: sort.dir } as Record<string, string | number | boolean>, { sort: 'latest', dir: 'desc' });
    const { can } = useCan();
    const [draft, setDraft] = useState({ governorate_id: filters.governorate_id, risky: filters.risky });
    const activeFilters = (filters.governorate_id !== '' ? 1 : 0) + (filters.risky ? 1 : 0);

    return (
        <AdminLayout
            title="العملاء"
            actions={
                can('orders.create') && (
                    <Button asChild className="bg-plum-700 hover:bg-plum-800 h-10 text-white">
                        <Link href={route('admin.customers.create')}>
                            <UserPlus /> عميلة جديدة
                        </Link>
                    </Button>
                )
            }
        >

            <ListToolbar
                q={filters.q}
                onSearch={(q) => go({ q })}
                placeholder="بحث بالاسم أو التليفون"
                activeFilters={activeFilters}
                onApply={() => go(draft)}
                onReset={() => {
                    const clear = { governorate_id: '' as const, risky: false };
                    setDraft(clear);
                    go(clear);
                }}
                extra={<SortSelect options={SORTS} sort={sort} onChange={(s) => go({ sort: s.sort, dir: s.dir })} />}
                filters={
                    <>
                        <Field label="المحافظة">
                            <select className={nativeSelectClass} value={draft.governorate_id} onChange={(e) => setDraft({ ...draft, governorate_id: e.target.value ? Number(e.target.value) : '' })}>
                                <option value="">كل المحافظات</option>
                                {governorates.map((g) => (
                                    <option key={g.id} value={g.id}>
                                        {g.name}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <label className="flex items-center gap-2 self-end pb-2 text-sm">
                            <input type="checkbox" className="size-4" checked={draft.risky} onChange={(e) => setDraft({ ...draft, risky: e.target.checked })} />
                            كتير المرتجع بس
                        </label>
                    </>
                }
            />

            <DataTable
                rows={customers.data}
                sort={sort}
                onSort={(k) => sortBy(k, k === 'name' ? 'asc' : 'desc')}
                empty="لا يوجد عملاء."
                href={(c) => route('admin.customers.show', c.id)}
                columns={[
                    { key: 'name', header: 'الاسم', sort: 'name', cell: (c) => c.name },
                    {
                        key: 'phone',
                        header: 'التليفون',
                        cell: (c) => (
                            <span dir="ltr" className="inline-block tabular-nums">
                                {c.phone}
                            </span>
                        ),
                    },
                    { key: 'gov', header: 'المحافظة', cell: (c) => c.governorate ?? '—' },
                    { key: 'orders', header: 'عدد الطلبات', sort: 'orders_count', cell: (c) => n(c.orders_count) },
                    {
                        key: 'returns',
                        header: 'المرتجعات',
                        sort: 'returns_count',
                        cell: (c) => (
                            <span className="inline-flex items-center gap-2">
                                {n(c.returns_count)}
                                {c.risky && <RiskBadge />}
                            </span>
                        ),
                    },
                    { key: 'last', header: 'آخر طلب', sort: 'last_order_at', cell: (c) => (c.last_order_at ? cairoDate(c.last_order_at) : '—') },
                ]}
                card={(c) => (
                    <Link href={route('admin.customers.show', c.id)} className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="truncate font-semibold">{c.name}</p>
                            <p dir="ltr" className="text-muted-foreground text-start text-xs tabular-nums">
                                {c.phone}
                            </p>
                            <p className="text-muted-foreground mt-0.5 text-xs">
                                {c.governorate ?? '—'}
                                {c.last_order_at && ` · آخر طلب ${cairoDate(c.last_order_at)}`}
                            </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                            <div className="grid justify-items-end gap-1 text-xs">
                                <p>{n(c.orders_count)} طلب</p>
                                {c.returns_count > 0 && <p className="text-muted-foreground">{n(c.returns_count)} مرتجع</p>}
                                {c.risky && <RiskBadge />}
                            </div>
                            <ChevronLeft className="text-muted-foreground size-5" />
                        </div>
                    </Link>
                )}
            />

            <Pagination page={customers} />
        </AdminLayout>
    );
}
