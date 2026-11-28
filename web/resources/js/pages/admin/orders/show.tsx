import { Field, nativeSelectClass } from '@/components/admin/field';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { cairoDate, money, waLink } from '@/lib/admin';
import { Link, useForm } from '@inertiajs/react';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { FormEvent } from 'react';

interface Props {
    order: {
        id: number;
        invoice_no: number;
        status: string;
        customer_name: string;
        phone: string;
        phone_alt: string | null;
        governorate: string | null;
        address: string;
        notes: string | null;
        subtotal: number;
        discount: number;
        shipping_fee: number;
        total: number;
        payment_method: string;
        deposit: number;
        has_receipt: boolean;
        created_at: string;
        items: { id: number; sku: string; product_name: string; color: string; qty: number; unit_price: number }[];
        logs: { id: number; from_status: string | null; to_status: string; note: string | null; user: string | null; created_at: string }[];
    };
    statuses: Record<string, string>;
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section className="bg-card rounded-xl border p-4 shadow-xs">
        <h2 className="mb-3 text-sm font-semibold">{title}</h2>
        {children}
    </section>
);

const Row = ({ label, value, bold }: { label: string; value: React.ReactNode; bold?: boolean }) => (
    <div className={`flex justify-between gap-3 py-1 text-sm ${bold ? 'font-bold' : ''}`}>
        <span className="text-muted-foreground">{label}</span>
        <span>{value}</span>
    </div>
);

export default function OrderShow({ order, statuses }: Props) {
    const form = useForm({ status: order.status, note: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.patch(route('admin.orders.status', order.id), { preserveScroll: true, onSuccess: () => form.reset('note') });
    };

    const label = (s: string | null) => (s ? (statuses[s] ?? s) : '—');

    return (
        <AdminLayout
            title={`طلب #${order.invoice_no}`}
            breadcrumbs={[
                { title: 'الطلبات', href: route('admin.orders.index', {}, false) },
                { title: `#${order.invoice_no}`, href: '#' },
            ]}
        >
            <div className="flex items-start justify-between gap-2">
                <div>
                    <Button asChild variant="ghost" size="sm" className="-ms-2">
                        <Link href={route('admin.orders.index')}>
                            <ArrowRight /> الطلبات
                        </Link>
                    </Button>
                    <h1 className="text-xl font-bold">طلب #{order.invoice_no}</h1>
                    <p className="text-muted-foreground text-xs">{cairoDate(order.created_at)}</p>
                </div>
                <StatusBadge status={order.status} label={label(order.status)} />
            </div>

            <Section title="العميل">
                <p className="font-semibold">{order.customer_name}</p>
                <p className="text-sm tabular-nums"><span dir="ltr">
                    {order.phone}
                    {order.phone_alt && ` / ${order.phone_alt}`}
                </span></p>
                <p className="mt-2 text-sm">
                    {order.governorate} — {order.address}
                </p>
                {order.notes && <p className="bg-muted mt-2 rounded-md p-2 text-sm">ملاحظات: {order.notes}</p>}
                <div className="mt-3 flex gap-2">
                    <Button asChild variant="outline" className="flex-1">
                        <a href={`tel:${order.phone}`}>
                            <Phone /> اتصال
                        </a>
                    </Button>
                    <Button asChild variant="outline" className="flex-1">
                        <a href={waLink(order.phone)} target="_blank" rel="noopener noreferrer">
                            <MessageCircle /> واتساب
                        </a>
                    </Button>
                </div>
            </Section>

            <Section title="المنتجات">
                <ul className="divide-y">
                    {order.items.map((i) => (
                        <li key={i.id} className="flex justify-between gap-3 py-2 text-sm">
                            <div>
                                <p className="font-medium">{i.product_name}</p>
                                <p className="text-muted-foreground text-xs">
                                    {i.color} · {i.sku}
                                </p>
                            </div>
                            <div className="text-end whitespace-nowrap">
                                <p>{money(i.unit_price * i.qty)}</p>
                                <p className="text-muted-foreground text-xs">
                                    {i.qty.toLocaleString('ar-EG-u-nu-latn')} × {money(i.unit_price)}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
                <div className="mt-2 border-t pt-2">
                    <Row label="المجموع" value={money(order.subtotal)} />
                    {order.discount > 0 && <Row label="الخصم" value={`− ${money(order.discount)}`} />}
                    <Row label="الشحن" value={money(order.shipping_fee)} />
                    <Row label="الإجمالي" value={money(order.total)} bold />
                </div>
            </Section>

            <Section title="الدفع">
                <Row label="طريقة الدفع" value={order.payment_method === 'deposit' ? 'عربون (تحويل)' : 'الدفع عند الاستلام'} />
                {order.deposit > 0 && <Row label="العربون" value={money(order.deposit)} />}
                {order.has_receipt && (
                    <a href={route('admin.orders.receipt', order.id)} target="_blank" rel="noopener noreferrer" className="mt-3 block">
                        <img src={route('admin.orders.receipt', order.id)} alt="إيصال التحويل" className="max-h-96 w-full rounded-lg border object-contain" />
                    </a>
                )}
            </Section>

            <Section title="تغيير الحالة">
                <form onSubmit={submit} className="grid gap-3">
                    <Field label="الحالة" error={form.errors.status}>
                        <select value={form.data.status} onChange={(e) => form.setData('status', e.target.value)} className={nativeSelectClass}>
                            {Object.entries(statuses).map(([k, v]) => (
                                <option key={k} value={k}>
                                    {v}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label="ملاحظة (اختياري)" error={form.errors.note}>
                        <Input value={form.data.note} onChange={(e) => form.setData('note', e.target.value)} maxLength={255} />
                    </Field>
                    <Button type="submit" disabled={form.processing} className="bg-plum-700 hover:bg-plum-800 h-11 text-white">
                        حفظ
                    </Button>
                </form>
            </Section>

            <Section title="سجل الحالات">
                {order.logs.length === 0 ? (
                    <p className="text-muted-foreground text-sm">لا يوجد سجل بعد.</p>
                ) : (
                    <ul className="grid gap-3">
                        {order.logs.map((l) => (
                            <li key={l.id} className="border-plum-700/30 border-s-2 ps-3 text-sm">
                                <p className="font-medium">{l.from_status === l.to_status ? label(l.to_status) : `${label(l.from_status)} ← ${label(l.to_status)}`}</p>
                                {l.note && <p>{l.note}</p>}
                                <p className="text-muted-foreground text-xs">
                                    {l.user ?? 'النظام'} · {cairoDate(l.created_at)}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}
            </Section>
        </AdminLayout>
    );
}
