import { Field, nativeSelectClass } from '@/components/admin/field';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { cairoDate, money, waLink } from '@/lib/admin';
import { useCan } from '@/lib/permissions';
import { cn } from '@/lib/utils';
import { Link, router } from '@inertiajs/react';
import { Download, MessageCircle, Phone, Plus, Printer, Search, SlidersHorizontal } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface OrderRow {
    id: number;
    invoice_no: number;
    customer_name: string;
    phone: string;
    governorate: string | null;
    total: number;
    remaining: number;
    status: string;
    source: string;
    shipping_company: string | null;
    items_count: number;
    profit: number | null;
    created_at: string;
}

interface Filters {
    status: string;
    flag: string;
    q: string;
    governorate_id: number | '';
    company: string;
    source: string;
    from: string;
    to: string;
}

interface Props {
    orders: { data: OrderRow[]; links: { url: string | null; label: string; active: boolean }[] };
    filters: Filters;
    statuses: Record<string, string>;
    sources: Record<string, string>;
    counts: Record<string, number>;
    governorates: { id: number; name: string }[];
    companies: string[];
    show_costs: boolean;
}

const pageLabel = (label: string) => (label.includes('laquo') ? 'السابق' : label.includes('raquo') ? 'التالي' : label);
const n = (v: number) => v.toLocaleString('ar-EG-u-nu-latn');

export default function OrdersIndex({ orders, filters, statuses, sources, counts, governorates, companies, show_costs }: Props) {
    const { can } = useCan();
    const [draft, setDraft] = useState<Filters>(filters);
    const [panel, setPanel] = useState(false);
    const [selected, setSelected] = useState<number[]>([]);
    const [bulkStatus, setBulkStatus] = useState('');
    const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);

    const clean = (f: Partial<Filters>) => Object.fromEntries(Object.entries(f).filter(([k, v]) => v !== '' && v !== undefined && !(k === 'status' && f.flag)));
    const go = (patch: Partial<Filters>) => {
        setSelected([]);
        router.get(route('admin.orders.index'), clean({ ...filters, ...patch }), { preserveState: true, preserveScroll: true });
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        go({ ...draft, q: draft.q.trim() });
        setPanel(false);
    };

    const activeExtra = [filters.governorate_id, filters.company, filters.source, filters.from, filters.to].filter(Boolean).length;
    const tabs: [string, string, number][] = [
        ...Object.entries(statuses).map(([k, v]): [string, string, number] => [k, v, counts[k] ?? 0]),
        ['all', 'الكل', totalCount],
    ];

    const allOnPage = orders.data.length > 0 && orders.data.every((o) => selected.includes(o.id));
    const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

    const applyBulk = () => {
        if (!bulkStatus || selected.length === 0) return;
        if (!confirm(`تغيير حالة ${n(selected.length)} طلب إلى «${statuses[bulkStatus]}»؟`)) return;
        router.patch(route('admin.orders.bulk-status'), { ids: selected, status: bulkStatus }, { preserveScroll: true, onSuccess: () => { setSelected([]); setBulkStatus(''); } });
    };

    const exportParams = clean(filters);

    return (
        <AdminLayout title="الطلبات">
            <div className="flex items-center justify-between gap-2">
                <h1 className="text-xl font-bold">الطلبات</h1>
                <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm">
                        <a href={route('admin.orders.export', exportParams)}>
                            <Download /> CSV
                        </a>
                    </Button>
                    {can('orders.create') && (
                        <Button asChild size="sm" className="bg-plum-700 hover:bg-plum-800 text-white">
                            <Link href={route('admin.orders.create')}>
                                <Plus /> طلب جديد
                            </Link>
                        </Button>
                    )}
                </div>
            </div>

            <form onSubmit={submit} className="flex gap-2">
                <Input
                    type="search"
                    value={draft.q}
                    onChange={(e) => setDraft({ ...draft, q: e.target.value })}
                    placeholder="بحث بالاسم أو التليفون أو رقم الفاتورة"
                    className="h-11"
                />
                <Button type="submit" size="icon" className="size-11 shrink-0" aria-label="بحث">
                    <Search />
                </Button>
                <Button type="button" variant="outline" size="icon" className="relative size-11 shrink-0" aria-label="فلاتر" aria-expanded={panel} onClick={() => setPanel(!panel)}>
                    <SlidersHorizontal />
                    {activeExtra > 0 && <span className="bg-plum-700 absolute -end-1 -top-1 flex size-4 items-center justify-center rounded-full text-[10px] text-white">{activeExtra}</span>}
                </Button>
            </form>

            {panel && (
                <form onSubmit={submit} className="bg-card grid gap-3 rounded-xl border p-3.5 shadow-xs">
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="المحافظة">
                            <select value={draft.governorate_id} onChange={(e) => setDraft({ ...draft, governorate_id: e.target.value ? Number(e.target.value) : '' })} className={nativeSelectClass}>
                                <option value="">الكل</option>
                                {governorates.map((g) => (
                                    <option key={g.id} value={g.id}>
                                        {g.name}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="شركة الشحن">
                            <select value={draft.company} onChange={(e) => setDraft({ ...draft, company: e.target.value })} className={nativeSelectClass}>
                                <option value="">الكل</option>
                                {companies.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="المصدر">
                            <select value={draft.source} onChange={(e) => setDraft({ ...draft, source: e.target.value })} className={nativeSelectClass}>
                                <option value="">الكل</option>
                                {Object.entries(sources).map(([k, v]) => (
                                    <option key={k} value={k}>
                                        {v}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <span />
                        <Field label="من تاريخ">
                            <Input type="date" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
                        </Field>
                        <Field label="إلى تاريخ">
                            <Input type="date" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
                        </Field>
                    </div>
                    <div className="flex gap-2">
                        <Button type="submit" className="bg-plum-700 hover:bg-plum-800 flex-1 text-white">
                            تطبيق
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                const reset = { ...draft, governorate_id: '' as const, company: '', source: '', from: '', to: '' };
                                setDraft(reset);
                                go(reset);
                                setPanel(false);
                            }}
                        >
                            مسح
                        </Button>
                    </div>
                </form>
            )}

            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
                {(
                    [
                        ['unpaid', 'عليها فلوس (اتسلمت ولسه متحصلتش)', counts.delivered ?? 0],
                        ['return_pending', 'مرتجع لسه موصلش المخزن', counts.returned ?? 0],
                    ] as const
                ).map(([flag, label, c]) => (
                    <button
                        key={flag}
                        type="button"
                        onClick={() => go({ flag: filters.flag === flag ? '' : flag, status: filters.flag === flag ? 'new' : filters.status })}
                        className={cn(
                            'shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap',
                            filters.flag === flag ? 'border-amber-600 bg-amber-600 text-white' : 'border-amber-300 bg-amber-50 text-amber-900',
                        )}
                    >
                        {label} ({n(c)})
                    </button>
                ))}
            </div>

            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
                {tabs.map(([key, label, count]) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => go({ status: key, flag: '' })}
                        className={cn(
                            'shrink-0 rounded-full border px-3.5 py-1.5 text-sm whitespace-nowrap',
                            !filters.flag && filters.status === key ? 'border-plum-700 bg-plum-700 text-white' : 'bg-background text-foreground',
                        )}
                    >
                        {label} <span className="opacity-70">({n(count)})</span>
                    </button>
                ))}
            </div>

            {can('orders.status') || can('orders.view') ? (
                orders.data.length > 0 && (
                    <label className="text-muted-foreground flex items-center gap-2 text-xs">
                        <Checkbox checked={allOnPage} onCheckedChange={(c) => setSelected(c ? orders.data.map((o) => o.id) : [])} aria-label="تحديد الكل" />
                        تحديد كل طلبات الصفحة
                    </label>
                )
            ) : null}

            {orders.data.length === 0 && <p className="text-muted-foreground py-10 text-center text-sm">لا توجد طلبات.</p>}

            <ul className="grid gap-3">
                {orders.data.map((o) => (
                    <li key={o.id} className={cn('bg-card rounded-xl border p-3.5 shadow-xs', selected.includes(o.id) && 'border-plum-700 ring-plum-700/30 ring-2')}>
                        <div className="flex items-start gap-3">
                            <Checkbox checked={selected.includes(o.id)} onCheckedChange={() => toggle(o.id)} aria-label={`تحديد طلب ${o.invoice_no}`} className="mt-1" />
                            <Link href={route('admin.orders.show', o.id)} className="block min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold">{o.customer_name}</p>
                                        <p className="text-muted-foreground text-xs">
                                            #{o.invoice_no} · {o.governorate ?? '—'} · {cairoDate(o.created_at)}
                                        </p>
                                    </div>
                                    <StatusBadge status={o.status} label={statuses[o.status] ?? o.status} />
                                </div>
                                <p className="mt-2 flex flex-wrap items-baseline gap-x-3 text-sm">
                                    <span className="font-bold">{money(o.total)}</span>
                                    {o.remaining !== o.total && <span className="text-muted-foreground text-xs">المطلوب {money(o.remaining)}</span>}
                                    <span className="text-muted-foreground text-xs">
                                        {n(o.items_count)} قطعة · {sources[o.source] ?? o.source}
                                        {o.shipping_company && ` · ${o.shipping_company}`}
                                    </span>
                                    {show_costs && o.profit !== null && <span className="text-xs text-emerald-700">ربح {money(o.profit)}</span>}
                                </p>
                            </Link>
                        </div>
                        <div className="mt-3 flex items-center gap-2 border-t pt-3">
                            <span dir="ltr" className="me-auto text-sm tabular-nums">
                                {o.phone}
                            </span>
                            <Button asChild size="sm" variant="outline">
                                <a href={`tel:${o.phone}`}>
                                    <Phone /> اتصال
                                </a>
                            </Button>
                            <Button asChild size="sm" variant="outline">
                                <a href={waLink(o.phone)} target="_blank" rel="noopener noreferrer">
                                    <MessageCircle /> واتساب
                                </a>
                            </Button>
                        </div>
                    </li>
                ))}
            </ul>

            {orders.links.length > 3 && (
                <nav className="flex flex-wrap justify-center gap-1.5" aria-label="الصفحات">
                    {orders.links.map((l, i) =>
                        l.url ? (
                            <Link
                                key={i}
                                href={l.url}
                                preserveScroll
                                className={cn('min-w-9 rounded-md border px-3 py-1.5 text-center text-sm', l.active && 'border-plum-700 bg-plum-700 text-white')}
                            >
                                {pageLabel(l.label)}
                            </Link>
                        ) : null,
                    )}
                </nav>
            )}

            {selected.length > 0 && (
                <div className="bg-background sticky bottom-0 z-10 -mx-4 grid gap-2 border-t px-4 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
                    <p className="text-sm font-medium">تم تحديد {n(selected.length)} طلب</p>
                    <div className="flex gap-2">
                        {can('orders.status') && (
                            <>
                                <select value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value)} className={cn(nativeSelectClass, 'h-11 min-w-0 flex-1')} aria-label="الحالة الجديدة">
                                    <option value="">تغيير الحالة إلى…</option>
                                    {Object.entries(statuses).map(([k, v]) => (
                                        <option key={k} value={k}>
                                            {v}
                                        </option>
                                    ))}
                                </select>
                                <Button type="button" disabled={!bulkStatus} onClick={applyBulk} className="bg-plum-700 hover:bg-plum-800 h-11 text-white">
                                    تطبيق
                                </Button>
                            </>
                        )}
                        <Button asChild variant="outline" className="h-11">
                            <a href={route('admin.orders.print', { ids: selected.join(',') })} target="_blank" rel="noopener noreferrer">
                                <Printer /> طباعة
                            </a>
                        </Button>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
