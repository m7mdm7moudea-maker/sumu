import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import AdminLayout from '@/layouts/admin-layout';
import { cairoDate, money, waLink } from '@/lib/admin';
import { Link, useForm } from '@inertiajs/react';
import { AlertTriangle, MessageCircle, Phone } from 'lucide-react';
import { FormEvent } from 'react';

interface Props {
    customer: { id: number; name: string; phone: string; phone_alt: string | null; governorate: string | null; address: string | null; notes: string; created_at: string };
    stats: { orders_count: number; returns_count: number; spent: number; risky: boolean };
    orders: { id: number; invoice_no: number; status: string; total: number; created_at: string }[];
    statuses: Record<string, string>;
}

const n = (v: number) => v.toLocaleString('ar-EG-u-nu-latn');

export default function CustomerShow({ customer, stats, orders, statuses }: Props) {
    const form = useForm({ notes: customer.notes });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.patch(route('admin.customers.notes', customer.id), { preserveScroll: true });
    };

    return (
        <AdminLayout
            title={customer.name}
            breadcrumbs={[
                { title: 'العملاء', href: route('admin.customers.index', {}, false) },
                { title: customer.name, href: '#' },
            ]}
        >
            <div>
                <h1 className="text-xl font-bold">{customer.name}</h1>
                <p dir="ltr" className="text-muted-foreground text-start text-sm tabular-nums">
                    {customer.phone}
                    {customer.phone_alt && ` / ${customer.phone_alt}`}
                </p>
                <p className="mt-1 text-sm">{[customer.governorate, customer.address].filter(Boolean).join(' — ')}</p>
            </div>

            {stats.risky && (
                <p role="alert" className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-medium text-red-900">
                    <AlertTriangle className="size-4 shrink-0" /> كتير المرتجع — {n(stats.returns_count)} طلبات مرتجعة. يفضّل التأكيد بعربون.
                </p>
            )}

            <div className="flex gap-2">
                <Button asChild variant="outline" className="flex-1">
                    <a href={`tel:${customer.phone}`}>
                        <Phone /> اتصال
                    </a>
                </Button>
                <Button asChild variant="outline" className="flex-1">
                    <a href={waLink(customer.phone)} target="_blank" rel="noopener noreferrer">
                        <MessageCircle /> واتساب
                    </a>
                </Button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
                {(
                    [
                        ['الطلبات', n(stats.orders_count)],
                        ['المرتجعات', n(stats.returns_count)],
                        ['اتحصّل منها', money(stats.spent)],
                    ] as const
                ).map(([k, v]) => (
                    <div key={k} className="bg-card rounded-xl border p-3 shadow-xs">
                        <p className="text-muted-foreground text-xs">{k}</p>
                        <p className="mt-1 text-sm font-bold">{v}</p>
                    </div>
                ))}
            </div>

            <section className="bg-card rounded-xl border p-4 shadow-xs">
                <h2 className="mb-3 text-sm font-semibold">ملاحظات عن العميلة</h2>
                <form onSubmit={submit} className="grid gap-3">
                    <textarea
                        value={form.data.notes}
                        onChange={(e) => form.setData('notes', e.target.value)}
                        rows={3}
                        maxLength={2000}
                        className="border-input bg-background focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-base focus-visible:ring-2 focus-visible:outline-hidden md:text-sm"
                    />
                    {form.errors.notes && <p className="text-destructive text-xs">{form.errors.notes}</p>}
                    <Button type="submit" disabled={form.processing || form.data.notes === customer.notes} className="bg-plum-700 hover:bg-plum-800 h-11 text-white">
                        حفظ الملاحظات
                    </Button>
                </form>
            </section>

            <section className="bg-card rounded-xl border p-4 shadow-xs">
                <h2 className="mb-3 text-sm font-semibold">الطلبات</h2>
                <ul className="divide-y">
                    {orders.map((o) => (
                        <li key={o.id}>
                            <Link href={route('admin.orders.show', o.id)} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                                <span>
                                    <span className="font-semibold">#{o.invoice_no}</span>
                                    <span className="text-muted-foreground block text-xs">{cairoDate(o.created_at)}</span>
                                </span>
                                <span className="flex flex-col items-end gap-1">
                                    <span className="font-bold">{money(o.total)}</span>
                                    <StatusBadge status={o.status} label={statuses[o.status] ?? o.status} />
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>
        </AdminLayout>
    );
}
