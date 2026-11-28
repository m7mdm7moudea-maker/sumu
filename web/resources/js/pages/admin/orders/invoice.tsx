import { money } from '@/lib/admin';
import { cn } from '@/lib/utils';
import { Head } from '@inertiajs/react';
import { Printer } from 'lucide-react';
import { useState } from 'react';

interface Invoice {
    id: number;
    invoice_no: number;
    created_at: string;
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
    deposit: number;
    cod_amount: number;
    payment_method: string;
    items: { id: number; product_name: string; color: string; sku: string; qty: number; unit_price: number }[];
}

const date = (iso: string) => new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

/** Printable invoices (one per page). A5 or 80mm thermal; use the browser print dialog. */
export default function OrderInvoice({ orders, brand }: { orders: Invoice[]; brand: { name: string; phone: string | null } }) {
    const [size, setSize] = useState<'a5' | 'thermal'>('a5');
    const thermal = size === 'thermal';

    return (
        <div dir="rtl" className="min-h-svh bg-neutral-200 print:bg-white">
            <Head title={orders.length === 1 ? `فاتورة #${orders[0].invoice_no}` : `طباعة ${orders.length} فاتورة`} />
            <style>{`@page { size: ${thermal ? '80mm auto' : 'A5'}; margin: ${thermal ? '3mm' : '8mm'}; }
@media print { html, body { background: #fff !important; } .invoice-page { box-shadow: none !important; margin: 0 !important; width: auto !important; max-width: none !important; break-after: page; page-break-after: always; } .invoice-page:last-child { break-after: auto; page-break-after: auto; } .no-print { display: none !important; } * { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`}</style>

            <div className="no-print bg-background sticky top-0 z-10 flex items-center justify-between gap-2 border-b px-4 py-2.5">
                <div className="flex rounded-md border text-sm" role="group" aria-label="مقاس الطباعة">
                    {(['a5', 'thermal'] as const).map((s) => (
                        <button key={s} type="button" onClick={() => setSize(s)} className={cn('px-3 py-1.5', size === s ? 'bg-plum-700 text-white' : 'bg-background')}>
                            {s === 'a5' ? 'A5' : 'حراري'}
                        </button>
                    ))}
                </div>
                <button type="button" onClick={() => window.print()} className="bg-plum-700 flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-white">
                    <Printer className="size-4" /> طباعة {orders.length > 1 && `(${orders.length})`}
                </button>
            </div>

            <div className="grid grid-cols-1 justify-items-center gap-4 p-3 print:block print:p-0">
                {orders.map((o) => (
                    <article
                        key={o.id}
                        className={cn('invoice-page bg-white p-5 text-[13px] leading-relaxed text-neutral-900 shadow-md print:p-0', thermal ? 'w-full max-w-[76mm] text-[11px]' : 'w-full max-w-[148mm]')}
                    >
                        <header className="flex items-center justify-between gap-3 rounded-lg bg-[#2a1220] p-3 print:rounded-none">
                            <img src="/media/logo-lockup-gold.png" alt={brand.name} className={cn('w-auto', thermal ? 'h-12' : 'h-16')} />
                            <div className="text-end text-white">
                                <p className="text-base font-bold">فاتورة #{o.invoice_no}</p>
                                <p className="text-xs opacity-80">{date(o.created_at)}</p>
                            </div>
                        </header>

                        <section className="mt-3 grid gap-0.5 border-b pb-3">
                            <p className="font-bold">{o.customer_name}</p>
                            <p dir="ltr" className="text-end tabular-nums">
                                {o.phone}
                                {o.phone_alt && ` / ${o.phone_alt}`}
                            </p>
                            <p>
                                {o.governorate} — {o.address}
                            </p>
                        </section>

                        <table className="mt-3 w-full border-collapse">
                            <thead>
                                <tr className="border-b text-xs text-neutral-600">
                                    <th className="py-1 text-start font-medium">المنتج</th>
                                    <th className="py-1 text-center font-medium">الكمية</th>
                                    <th className="py-1 text-end font-medium">السعر</th>
                                </tr>
                            </thead>
                            <tbody>
                                {o.items.map((i) => (
                                    <tr key={i.id} className="border-b border-dashed align-top">
                                        <td className="py-1.5">
                                            {i.product_name}
                                            <span className="block text-xs text-neutral-600">
                                                {i.color}
                                                {i.sku && (
                                                    <>
                                                        {' · '}
                                                        <bdi dir="ltr">{i.sku}</bdi>
                                                    </>
                                                )}
                                            </span>
                                        </td>
                                        <td className="py-1.5 text-center tabular-nums">{i.qty}</td>
                                        <td className="py-1.5 text-end whitespace-nowrap tabular-nums">{money(i.unit_price * i.qty)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <dl className="mt-2 grid gap-0.5">
                            <Line label="المجموع" value={money(o.subtotal)} />
                            {o.discount > 0 && <Line label={o.discount_reason ? `الخصم (${o.discount_reason})` : 'الخصم'} value={`− ${money(o.discount)}`} />}
                            <Line label="الشحن" value={money(o.shipping_fee)} />
                            <Line label="الإجمالي" value={money(o.total)} bold />
                            {o.deposit > 0 && <Line label="العربون المدفوع" value={`− ${money(o.deposit)}`} />}
                        </dl>
                        <div className="mt-2 flex items-center justify-between rounded-md border-2 border-neutral-900 px-3 py-2 text-base font-bold">
                            <span>المطلوب عند الاستلام</span>
                            <span className="tabular-nums">{money(o.cod_amount)}</span>
                        </div>

                        {o.notes && <p className="mt-2 text-xs text-neutral-700">ملاحظات: {o.notes}</p>}
                        <p className="mt-3 text-center text-xs text-neutral-600">
                            شكرًا لاختياركم {brand.name}
                            {brand.phone && ` · ${brand.phone}`}
                        </p>
                    </article>
                ))}
            </div>
        </div>
    );
}

function Line({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
    return (
        <div className={cn('flex justify-between', bold && 'font-bold')}>
            <dt>{label}</dt>
            <dd className="tabular-nums">{value}</dd>
        </div>
    );
}
