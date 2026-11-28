import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { cairoDate, money, waLink } from '@/lib/admin';
import { cn } from '@/lib/utils';
import { Link, router } from '@inertiajs/react';
import { MessageCircle, Phone, Search } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface OrderRow {
    id: number;
    invoice_no: number;
    customer_name: string;
    phone: string;
    governorate: string | null;
    total: number;
    status: string;
    created_at: string;
}

interface Props {
    orders: { data: OrderRow[]; links: { url: string | null; label: string; active: boolean }[] };
    filters: { status: string; q: string };
    statuses: Record<string, string>;
    counts: Record<string, number>;
}

const pageLabel = (label: string) => (label.includes('laquo') ? 'السابق' : label.includes('raquo') ? 'التالي' : label);

export default function OrdersIndex({ orders, filters, statuses, counts }: Props) {
    const [q, setQ] = useState(filters.q);
    const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);

    const go = (status: string, search: string) =>
        router.get(route('admin.orders.index'), { status, q: search || undefined }, { preserveState: true, preserveScroll: true });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        go(filters.status, q.trim());
    };

    const tabs: [string, string, number][] = [
        ...Object.entries(statuses).map(([k, v]): [string, string, number] => [k, v, counts[k] ?? 0]),
        ['all', 'الكل', totalCount],
    ];

    return (
        <AdminLayout title="الطلبات">
            <form onSubmit={submit} className="flex gap-2">
                <Input
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="بحث بالاسم أو التليفون أو رقم الفاتورة"
                    className="h-11"
                />
                <Button type="submit" size="icon" className="size-11 shrink-0" aria-label="بحث">
                    <Search />
                </Button>
            </form>

            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
                {tabs.map(([key, label, count]) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => go(key, q.trim())}
                        className={cn(
                            'shrink-0 rounded-full border px-3.5 py-1.5 text-sm whitespace-nowrap',
                            filters.status === key ? 'border-plum-700 bg-plum-700 text-white' : 'bg-background text-foreground',
                        )}
                    >
                        {label} <span className="opacity-70">({count.toLocaleString('ar-EG-u-nu-latn')})</span>
                    </button>
                ))}
            </div>

            {orders.data.length === 0 && <p className="text-muted-foreground py-10 text-center text-sm">لا توجد طلبات.</p>}

            <ul className="grid gap-3">
                {orders.data.map((o) => (
                    <li key={o.id} className="bg-card rounded-xl border p-3.5 shadow-xs">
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
                            <p className="mt-2 font-bold">{money(o.total)}</p>
                        </Link>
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
        </AdminLayout>
    );
}
