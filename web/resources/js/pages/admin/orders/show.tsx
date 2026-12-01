import { Field, nativeSelectClass } from '@/components/admin/field';
import { FormSection } from '@/components/admin/form-kit';
import { OrderSteps } from '@/components/admin/order-steps';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { cairoDate, money, waLink } from '@/lib/admin';
import { useCan } from '@/lib/permissions';
import { cn } from '@/lib/utils';
import { Link, router, useForm } from '@inertiajs/react';
import { AlertTriangle, Check, Copy, MessageCircle, Pencil, Phone, Printer, Send, Trash2, UserRound } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';

interface Props {
    order: {
        id: number;
        invoice_no: number;
        status: string;
        source: string;
        customer_id: number | null;
        customer_name: string;
        phone: string;
        phone_alt: string | null;
        governorate: string | null;
        address: string;
        notes: string | null;
        subtotal: number;
        discount: number;
        discount_reason: string | null;
        shipping_fee: number;
        total: number;
        payment_method: string;
        deposit: number;
        remaining: number;
        returned_value: number;
        shipping_company: string | null;
        has_receipt: boolean;
        created_at: string;
        reached: Record<string, string>;
        cost: number | null;
        profit: number | null;
        items: {
            id: number;
            sku: string;
            product_name: string;
            color: string;
            qty: number;
            unit_price: number;
            unit_cost: number | null;
            status: string | null;
        }[];
        logs: { id: number; from_status: string | null; to_status: string; note: string | null; user: string | null; created_at: string }[];
    };
    warnings: {
        duplicates: { id: number; invoice_no: number; status: string; created_at: string }[];
        returns_count: number;
        risky: boolean;
    };
    /** Ready WhatsApp message for the order's current status (+ its wa.me link and the public tracking URL). */
    whatsapp: { url: string; message: string; tracking_url: string };
    statuses: Record<string, string>;
    item_statuses: Record<string, string>;
    sources: Record<string, string>;
}

const NEXT: Record<string, string> = {
    new: 'contacted',
    contacted: 'confirmed',
    confirmed: 'shipped',
    shipped: 'delivered',
    delivered: 'collected',
    returned: 'return_received',
};

const Section = FormSection;

const Row = ({ label, value, bold }: { label: string; value: React.ReactNode; bold?: boolean }) => (
    <div className={`flex justify-between gap-3 py-1 text-sm ${bold ? 'font-bold' : ''}`}>
        <span className="text-muted-foreground">{label}</span>
        <span>{value}</span>
    </div>
);

export default function OrderShow({ order, warnings, whatsapp, statuses, item_statuses, sources }: Props) {
    const { can } = useCan();
    const [copied, setCopied] = useState(false);
    const form = useForm({ status: order.status, note: '' });

    useEffect(() => {
        form.setData('status', order.status);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [order.status]);

    const send = (status: string) => router.patch(route('admin.orders.status', order.id), { status }, { preserveScroll: true });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.patch(route('admin.orders.status', order.id), { preserveScroll: true, onSuccess: () => form.reset('note') });
    };

    const itemStatus = (itemId: number, status: string) =>
        router.patch(route('admin.orders.items.status', [order.id, itemId]), { status: status || null }, { preserveScroll: true });

    const remove = () => {
        if (confirm(`حذف الطلب #${order.invoice_no} نهائيًا؟ هيرجع المخزون للمنتجات اللي بتتابع المخزون، ومينفعش التراجع.`)) {
            router.delete(route('admin.orders.destroy', order.id));
        }
    };

    const copyTracking = async () => {
        try {
            await navigator.clipboard.writeText(whatsapp.tracking_url);
        } catch {
            // clipboard blocked (http / old webview): fall back to a prompt the admin can copy from
            window.prompt('انسخي اللينك', whatsapp.tracking_url);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const label = (s: string | null) => (s ? (statuses[s] ?? s) : '—');
    const next = NEXT[order.status];

    return (
        <AdminLayout
            title={`طلب #${order.invoice_no}`}
            parents={[{ title: 'الطلبات', href: route('admin.orders.index', {}, false) }]}
            heading={
                <h1 className="flex flex-wrap items-center gap-2 text-xl font-bold md:text-2xl">
                    طلب #{order.invoice_no} <StatusBadge status={order.status} label={label(order.status)} />
                </h1>
            }
            description={`${cairoDate(order.created_at)} · ${sources[order.source] ?? order.source}`}
            actions={
                <>
                    {can('orders.edit') && (
                        <Button asChild variant="outline" className="h-10">
                            <Link href={route('admin.orders.edit', order.id)}>
                                <Pencil /> تعديل
                            </Link>
                        </Button>
                    )}
                    <Button asChild variant="outline" className="h-10">
                        <a href={route('admin.orders.invoice', order.id)} target="_blank" rel="noopener noreferrer">
                            <Printer /> الفاتورة
                        </a>
                    </Button>
                    {can('customers.view') && order.customer_id && (
                        <Button asChild variant="outline" className="h-10">
                            <Link href={route('admin.customers.show', order.customer_id)}>
                                <UserRound /> ملف العميل
                            </Link>
                        </Button>
                    )}
                    {can('orders.delete') && (
                        <Button type="button" variant="outline" className="text-destructive h-10" onClick={remove}>
                            <Trash2 /> حذف
                        </Button>
                    )}
                </>
            }
        >
            {(warnings.risky || warnings.duplicates.length > 0) && (
                <div role="alert" className="grid gap-1.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
                    {warnings.risky && (
                        <p className="flex items-start gap-2 font-medium">
                            <AlertTriangle className="mt-0.5 size-4 shrink-0" /> العميلة كتير المرتجع (
                            {warnings.returns_count.toLocaleString('ar-EG-u-nu-latn')} مرتجعات) — يفضّل التأكيد بعربون.
                        </p>
                    )}
                    {warnings.duplicates.length > 0 && (
                        <p className="flex items-start gap-2">
                            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                            <span>
                                نفس الرقم عمل طلب تاني خلال 3 أيام:{' '}
                                {warnings.duplicates.map((d, i) => (
                                    <span key={d.id}>
                                        {i > 0 && '، '}
                                        <Link href={route('admin.orders.show', d.id)} className="font-semibold underline">
                                            #{d.invoice_no}
                                        </Link>{' '}
                                        ({label(d.status)})
                                    </span>
                                ))}
                            </span>
                        </p>
                    )}
                </div>
            )}

            {/* desktop: what to do with the order on one side, what's in it on the other; phones keep one column in this order */}
            <div className="grid items-start gap-4 lg:grid-cols-2">
                <div className="contents lg:grid lg:gap-4">
                    <Section title={`رسالة حالة الطلب (${label(order.status)})`}>
                        <p className="bg-muted/60 line-clamp-4 rounded-lg p-3 text-sm leading-relaxed whitespace-pre-line">{whatsapp.message}</p>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                            <Button asChild className="h-11 bg-[#25D366] text-white hover:bg-[#1fb957]">
                                <a href={whatsapp.url} target="_blank" rel="noopener noreferrer">
                                    <Send /> ابعتي رسالة الحالة
                                </a>
                            </Button>
                            <Button type="button" variant="outline" className="h-11" onClick={copyTracking}>
                                {copied ? <Check /> : <Copy />} {copied ? 'اتنسخ' : 'نسخ لينك التتبع'}
                            </Button>
                        </div>
                        <p className="text-muted-foreground mt-2 text-xs">بتفتح واتساب برسالة جاهزة للعميلة. تقدري تعدّلي نص الرسائل من الإعدادات.</p>
                    </Section>

                    <Section title="مسار الطلب">
                        <OrderSteps status={order.status} reached={order.reached} statuses={statuses} />
                    </Section>

                    {can('orders.status') && (
                        <Section title="تغيير الحالة">
                            {next && (
                                <div className="mb-3 flex gap-2">
                                    <Button type="button" onClick={() => send(next)} className="bg-plum-700 hover:bg-plum-800 h-11 flex-1 text-white">
                                        {label(next)}
                                    </Button>
                                    {['shipped', 'delivered'].includes(order.status) && (
                                        <Button type="button" variant="outline" className="h-11" onClick={() => send('returned')}>
                                            {label('returned')}
                                        </Button>
                                    )}
                                </div>
                            )}
                            <form onSubmit={submit} className="grid gap-3">
                                <Field label="الحالة" error={form.errors.status}>
                                    <select
                                        value={form.data.status}
                                        onChange={(e) => form.setData('status', e.target.value)}
                                        className={nativeSelectClass}
                                    >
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
                                <Button type="submit" variant="outline" disabled={form.processing} className="h-11">
                                    حفظ الحالة
                                </Button>
                            </form>
                        </Section>
                    )}

                    <Section title="سجل الحالات" className="max-lg:order-last">
                        {order.logs.length === 0 ? (
                            <p className="text-muted-foreground text-sm">لا يوجد سجل بعد.</p>
                        ) : (
                            <ul className="grid gap-3">
                                {order.logs.map((l) => (
                                    <li key={l.id} className="border-plum-700/30 border-s-2 ps-3 text-sm">
                                        <p className="font-medium">
                                            {l.from_status === l.to_status ? label(l.to_status) : `${label(l.from_status)} ← ${label(l.to_status)}`}
                                        </p>
                                        {l.note && <p>{l.note}</p>}
                                        <p className="text-muted-foreground text-xs">
                                            {l.user ?? 'النظام'} · {cairoDate(l.created_at)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Section>
                </div>

                <div className="contents lg:grid lg:gap-4">
                    <Section title="العميل">
                        <p className="font-semibold">{order.customer_name}</p>
                        <p className="text-sm tabular-nums">
                            <span dir="ltr">
                                {order.phone}
                                {order.phone_alt && ` / ${order.phone_alt}`}
                            </span>
                        </p>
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
                                <li key={i.id} className="grid gap-2 py-2.5 text-sm">
                                    <div className="flex justify-between gap-3">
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
                                            {i.unit_cost !== null && <p className="text-xs text-emerald-700">تكلفة {money(i.unit_cost * i.qty)}</p>}
                                        </div>
                                    </div>
                                    {can('orders.status') ? (
                                        <select
                                            value={i.status ?? ''}
                                            onChange={(e) => itemStatus(i.id, e.target.value)}
                                            aria-label={`حالة ${i.product_name} ${i.color}`}
                                            className={cn(nativeSelectClass, 'h-9 text-xs', i.status && 'border-rose-300 bg-rose-50')}
                                        >
                                            <option value="">حالة القطعة: زي الطلب</option>
                                            {Object.entries(item_statuses).map(([k, v]) => (
                                                <option key={k} value={k}>
                                                    {v}
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        i.status && (
                                            <span className="w-fit rounded-full bg-rose-100 px-2.5 py-0.5 text-xs text-rose-900">
                                                {item_statuses[i.status]}
                                            </span>
                                        )
                                    )}
                                </li>
                            ))}
                        </ul>
                        <div className="mt-2 border-t pt-2">
                            <Row label="المجموع" value={money(order.subtotal)} />
                            {order.discount > 0 && (
                                <Row
                                    label="الخصم"
                                    value={
                                        <>
                                            − {money(order.discount)}
                                            {order.discount_reason && (
                                                <span className="text-muted-foreground block text-xs">{order.discount_reason}</span>
                                            )}
                                        </>
                                    }
                                />
                            )}
                            <Row label="الشحن" value={money(order.shipping_fee)} />
                            <Row label="الإجمالي" value={money(order.total)} bold />
                            {order.returned_value > 0 && <Row label="قيمة القطع المرتجعة" value={money(order.returned_value)} />}
                        </div>
                    </Section>

                    <Section title="الدفع والشحن">
                        <Row label="طريقة الدفع" value={order.payment_method === 'deposit' ? 'عربون (تحويل)' : 'الدفع عند الاستلام'} />
                        {order.deposit > 0 && <Row label="العربون" value={money(order.deposit)} />}
                        <Row label="المطلوب عند الاستلام" value={money(order.remaining)} bold />
                        <Row label="شركة الشحن" value={order.shipping_company ?? '—'} />
                        {order.cost !== null && (
                            <div className="mt-2 border-t pt-2">
                                <Row label="التكلفة" value={money(order.cost)} />
                                <Row label="صافي الربح" value={money(order.profit ?? 0)} bold />
                            </div>
                        )}
                        {order.has_receipt && (
                            <a href={route('admin.orders.receipt', order.id)} target="_blank" rel="noopener noreferrer" className="mt-3 block">
                                <img
                                    src={route('admin.orders.receipt', order.id)}
                                    alt="إيصال التحويل"
                                    className="max-h-96 w-full rounded-lg border object-contain"
                                />
                            </a>
                        )}
                    </Section>
                </div>
            </div>
        </AdminLayout>
    );
}
