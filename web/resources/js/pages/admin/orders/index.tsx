import { BulkDiscountDialog } from '@/components/admin/bulk-discount-dialog';
import { Field, nativeSelectClass } from '@/components/admin/field';
import { StatusBadge } from '@/components/admin/status-badge';
import { WhatsAppQueue, WhatsAppQueueItem } from '@/components/admin/whatsapp-queue';
import { BulkBar, Chip, ChipRow, Column, DataTable, ListToolbar, Pagination, Paginated, SortSelect, SortState, cleanQuery, useListQuery } from '@/components/admin/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { cairoDate, money, waLink } from '@/lib/admin';
import { useCan } from '@/lib/permissions';
import { cn } from '@/lib/utils';
import { Link, router } from '@inertiajs/react';
import { BadgePercent, Download, MessageCircle, Pencil, Phone, Printer } from 'lucide-react';
import { useState } from 'react';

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
    orders: Paginated<OrderRow>;
    filters: Filters;
    sort: SortState;
    statuses: Record<string, string>;
    sources: Record<string, string>;
    counts: Record<string, number>;
    governorates: { id: number; name: string }[];
    companies: string[];
    show_costs: boolean;
    /** Set right after a bulk status change: a ready WhatsApp message per changed order. */
    whatsapp_queue: WhatsAppQueueItem[];
}

const n = (v: number) => v.toLocaleString('ar-EG-u-nu-latn');
const SORT_OPTIONS = { created_at: 'التاريخ', total: 'الإجمالي', invoice_no: 'رقم الفاتورة', customer_name: 'الاسم' };
const DEFAULTS = { status: 'new', sort: 'created_at', dir: 'desc' };

export default function OrdersIndex({ orders, filters, sort, statuses, sources, counts, governorates, companies, show_costs, whatsapp_queue }: Props) {
    const { can } = useCan();
    const [selected, setSelected] = useState<number[]>([]);
    const [bulkStatus, setBulkStatus] = useState('');
    const [discountOpen, setDiscountOpen] = useState(false);
    const queueKey = whatsapp_queue.map((q) => q.id).join(',');
    const [hiddenQueue, setHiddenQueue] = useState('');
    const [draft, setDraft] = useState({ governorate_id: filters.governorate_id, company: filters.company, source: filters.source, from: filters.from, to: filters.to });
    const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);

    // when a quick flag is on the server maps it to a status, so only the flag is sent
    const base = { ...filters, status: filters.flag ? '' : filters.status, sort: sort.sort, dir: sort.dir };
    const { go: rawGo, sortBy } = useListQuery('admin.orders.index', base, DEFAULTS);
    const go: typeof rawGo = (patch, opts) => {
        setSelected([]);
        rawGo(patch, opts);
    };

    const activeExtra = [filters.governorate_id, filters.company, filters.source, filters.from, filters.to].filter(Boolean).length;
    const tabs: [string, string, number][] = [...Object.entries(statuses).map(([k, v]): [string, string, number] => [k, v, counts[k] ?? 0]), ['all', 'الكل', totalCount]];

    const applyBulk = () => {
        if (!bulkStatus || selected.length === 0) return;
        if (!confirm(`تغيير حالة ${n(selected.length)} طلب إلى «${statuses[bulkStatus]}»؟`)) return;
        router.patch(route('admin.orders.bulk-status'), { ids: selected, status: bulkStatus }, { preserveScroll: true, onSuccess: () => { setSelected([]); setBulkStatus(''); } });
    };

    const exportParams = cleanQuery({ ...filters, status: filters.flag ? '' : filters.status });

    const contactButtons = (o: OrderRow, labelled: boolean) => (
        <>
            {/* the phone number sits right next to it on the card, so the call button is icon-only everywhere */}
            <Button asChild size="icon" variant="outline" className={labelled ? 'size-8' : 'size-9'}>
                <a href={`tel:${o.phone}`} aria-label={`اتصال بـ ${o.customer_name}`} title="اتصال">
                    <Phone />
                </a>
            </Button>
            <Button asChild size={labelled ? 'sm' : 'icon'} variant="outline" className={labelled ? undefined : 'size-9'}>
                <a href={waLink(o.phone)} target="_blank" rel="noopener noreferrer" aria-label={`واتساب ${o.customer_name}`}>
                    <MessageCircle /> {labelled && 'واتساب'}
                </a>
            </Button>
            {can('orders.edit') && (
                <Button asChild size="icon" variant="outline" className={labelled ? 'size-8' : 'size-9'}>
                    <Link href={route('admin.orders.edit', o.id)} aria-label={`تعديل طلب ${o.invoice_no}`} title="تعديل">
                        <Pencil />
                    </Link>
                </Button>
            )}
        </>
    );

    const columns: Column<OrderRow>[] = [
        { key: 'invoice', header: 'رقم الفاتورة', sort: 'invoice_no', cell: (o) => <span className="tabular-nums">#{o.invoice_no}</span> },
        {
            key: 'customer',
            header: 'العميلة',
            sort: 'customer_name',
            cell: (o) => (
                <div className="min-w-0">
                    <p className="max-w-48 truncate font-medium">{o.customer_name}</p>
                    <p dir="ltr" className="text-muted-foreground text-end text-xs tabular-nums">
                        {o.phone}
                    </p>
                </div>
            ),
        },
        { key: 'gov', header: 'المحافظة', cell: (o) => o.governorate ?? '—' },
        {
            key: 'total',
            header: 'الإجمالي',
            sort: 'total',
            cell: (o) => (
                <div>
                    <p className="font-bold whitespace-nowrap">{money(o.total)}</p>
                    {o.remaining !== o.total && <p className="text-muted-foreground text-xs whitespace-nowrap">المطلوب {money(o.remaining)}</p>}
                </div>
            ),
        },
        { key: 'status', header: 'الحالة', cell: (o) => <StatusBadge status={o.status} label={statuses[o.status] ?? o.status} /> },
        {
            key: 'source',
            header: 'المصدر / الشحن',
            cell: (o) => (
                <span className="text-muted-foreground text-xs">
                    {sources[o.source] ?? o.source}
                    {o.shipping_company && ` · ${o.shipping_company}`}
                </span>
            ),
        },
        { key: 'date', header: 'التاريخ', sort: 'created_at', cell: (o) => <span className="whitespace-nowrap">{cairoDate(o.created_at)}</span> },
        ...(show_costs ? [{ key: 'profit', header: 'ربح', cell: (o: OrderRow) => (o.profit !== null ? <span className="text-emerald-700">{money(o.profit)}</span> : '—') }] : []),
        { key: 'actions', header: '', cell: (o) => <div className="flex gap-1.5">{contactButtons(o, false)}</div> },
    ];

    const card = (o: OrderRow) => (
        <>
            <Link href={route('admin.orders.show', o.id)} className="block">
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
            <div className="mt-3 flex items-center gap-2 border-t pt-3">
                <span dir="ltr" className="me-auto text-sm tabular-nums">
                    {o.phone}
                </span>
                {contactButtons(o, true)}
            </div>
        </>
    );

    return (
        <AdminLayout title="الطلبات" wide>
            <div className="flex items-center justify-between gap-2">
                <h1 className="text-xl font-bold">الطلبات</h1>
                <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm">
                        <a href={route('admin.orders.export', exportParams)}>
                            <Download /> CSV
                        </a>
                    </Button>
                </div>
            </div>

            <ListToolbar
                q={filters.q}
                onSearch={(q) => go({ q })}
                placeholder="بحث بالاسم أو التليفون أو رقم الفاتورة"
                activeFilters={activeExtra}
                onApply={() => go(draft)}
                onReset={() => {
                    const reset = { governorate_id: '' as const, company: '', source: '', from: '', to: '' };
                    setDraft(reset);
                    go(reset);
                }}
                extra={<SortSelect options={SORT_OPTIONS} sort={sort} onChange={(s) => go({ sort: s.sort, dir: s.dir })} />}
                filters={
                    <>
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
                        <span className="max-md:hidden" />
                        <Field label="من تاريخ">
                            <Input type="date" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
                        </Field>
                        <Field label="إلى تاريخ">
                            <Input type="date" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
                        </Field>
                    </>
                }
            />

            {whatsapp_queue.length > 0 && queueKey !== hiddenQueue && <WhatsAppQueue key={queueKey} items={whatsapp_queue} onDismiss={() => setHiddenQueue(queueKey)} />}

            <ChipRow>
                {(
                    [
                        ['unpaid', 'عليها فلوس (اتسلمت ولسه متحصلتش)', counts.delivered ?? 0],
                        ['return_pending', 'مرتجع لسه موصلش المخزن', counts.returned ?? 0],
                    ] as const
                ).map(([flag, label, c]) => (
                    <Chip key={flag} tone="amber" active={filters.flag === flag} onClick={() => go(filters.flag === flag ? { flag: '', status: 'new' } : { flag, status: '' })}>
                        {label} ({n(c)})
                    </Chip>
                ))}
            </ChipRow>

            <ChipRow>
                {tabs.map(([key, label, count]) => (
                    <Chip key={key} active={!filters.flag && filters.status === key} onClick={() => go({ status: key, flag: '' })}>
                        {label} <span className="opacity-70">({n(count)})</span>
                    </Chip>
                ))}
            </ChipRow>

            <DataTable
                rows={orders.data}
                columns={columns}
                card={card}
                href={(o) => route('admin.orders.show', o.id)}
                sort={sort}
                onSort={(k) => sortBy(k)}
                selectable
                selected={selected}
                onSelectedChange={setSelected}
                empty="لا توجد طلبات."
                rowLabel={(o) => `طلب ${o.invoice_no}`}
            />

            <Pagination page={orders} />

            <BulkBar count={selected.length} noun="طلب" onClear={() => setSelected([])}>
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
                {can('orders.edit') && (
                    <Button type="button" variant="outline" className="h-11" onClick={() => setDiscountOpen(true)}>
                        <BadgePercent /> خصم
                    </Button>
                )}
                <Button asChild variant="outline" className="h-11">
                    <a href={route('admin.orders.print', { ids: selected.join(',') })} target="_blank" rel="noopener noreferrer">
                        <Printer /> طباعة
                    </a>
                </Button>
            </BulkBar>

            {can('orders.edit') && (
                <BulkDiscountDialog
                    open={discountOpen}
                    onOpenChange={setDiscountOpen}
                    ids={selected}
                    onDone={() => {
                        setDiscountOpen(false);
                        setSelected([]);
                    }}
                />
            )}
        </AdminLayout>
    );
}
