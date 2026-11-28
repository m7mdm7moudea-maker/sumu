import { Field, nativeSelectClass } from '@/components/admin/field';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import AdminLayout from '@/layouts/admin-layout';
import { cairoDate, money, waLink } from '@/lib/admin';
import { Link, router, useForm } from '@inertiajs/react';
import { AlertTriangle, BadgeCheck, Copy, KeyRound, MessageCircle, Pencil, Phone, UserRound } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface Props {
    customer: {
        id: number;
        name: string;
        phone: string;
        phone_alt: string | null;
        governorate: string | null;
        governorate_id: number | null;
        address: string | null;
        notes: string;
        created_at: string;
    };
    can_edit: boolean;
    governorates: { id: number; name: string }[];
    stats: { orders_count: number; returns_count: number; spent: number; risky: boolean };
    orders: { id: number; invoice_no: number; status: string; total: number; created_at: string }[];
    statuses: Record<string, string>;
    account: {
        exists: boolean;
        temporary: boolean;
        verified_at: string | null;
        verify_code: string | null;
        registered_at: string | null;
        last_login_at: string | null;
        can_manage: boolean;
    };
    account_message: { password: string; url: string; message: string } | null;
}

const n = (v: number) => v.toLocaleString('ar-EG-u-nu-latn');

export default function CustomerShow({ customer, stats, orders, statuses, account, account_message, can_edit, governorates }: Props) {
    const [editing, setEditing] = useState(false);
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
            {editing ? (
                <ContactForm customer={customer} governorates={governorates} onDone={() => setEditing(false)} />
            ) : (
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h1 className="text-xl font-bold">{customer.name}</h1>
                        <p dir="ltr" className="text-muted-foreground text-start text-sm tabular-nums">
                            {customer.phone}
                            {customer.phone_alt && ` / ${customer.phone_alt}`}
                        </p>
                        <p className="mt-1 text-sm">{[customer.governorate, customer.address].filter(Boolean).join(' — ')}</p>
                    </div>
                    {can_edit && (
                        <Button type="button" variant="outline" size="sm" className="h-10 shrink-0" onClick={() => setEditing(true)}>
                            <Pencil /> تعديل
                        </Button>
                    )}
                </div>
            )}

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

            <AccountCard customerId={customer.id} account={account} message={account_message} />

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

/** Name, numbers, governorate and address. Changing the main number un-confirms her storefront account. */
function ContactForm({ customer, governorates, onDone }: { customer: Props['customer']; governorates: Props['governorates']; onDone: () => void }) {
    const { data, setData, put, processing, errors } = useForm({
        name: customer.name,
        phone: customer.phone,
        phone_alt: customer.phone_alt ?? '',
        governorate_id: customer.governorate_id ?? ('' as number | ''),
        address: customer.address ?? '',
    });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        put(route('admin.customers.update', customer.id), { preserveScroll: true, onSuccess: onDone });
    };

    return (
        <form onSubmit={submit} className="bg-card grid gap-3 rounded-xl border p-4 shadow-xs">
            <h2 className="text-sm font-semibold">تعديل بيانات العميلة</h2>
            <Field label="الاسم" error={errors.name}>
                <Input value={data.name} onChange={(e) => setData('name', e.target.value)} maxLength={80} className="h-11" />
            </Field>
            <Field label="رقم الموبايل" error={errors.phone}>
                <Input dir="ltr" inputMode="tel" value={data.phone} onChange={(e) => setData('phone', e.target.value)} className="h-11 text-start" />
            </Field>
            {data.phone !== customer.phone && <p className="-mt-1 text-xs text-amber-700">تغيير الرقم بيلغي تأكيد رقم حسابها على الموقع.</p>}
            <Field label="رقم تاني (اختياري)" error={errors.phone_alt}>
                <Input dir="ltr" inputMode="tel" value={data.phone_alt} onChange={(e) => setData('phone_alt', e.target.value)} className="h-11 text-start" />
            </Field>
            <Field label="المحافظة" error={errors.governorate_id}>
                <select value={data.governorate_id} onChange={(e) => setData('governorate_id', e.target.value ? Number(e.target.value) : '')} className={cn(nativeSelectClass, 'h-11')}>
                    <option value="">—</option>
                    {governorates.map((g) => (
                        <option key={g.id} value={g.id}>
                            {g.name}
                        </option>
                    ))}
                </select>
            </Field>
            <Field label="العنوان" error={errors.address}>
                <Input value={data.address} onChange={(e) => setData('address', e.target.value)} maxLength={300} className="h-11" />
            </Field>
            <div className="flex gap-2">
                <Button type="submit" disabled={processing} className="bg-plum-700 hover:bg-plum-800 h-11 flex-1 text-white">
                    حفظ
                </Button>
                <Button type="button" variant="outline" className="h-11" onClick={onDone}>
                    إلغاء
                </Button>
            </div>
        </form>
    );
}

/**
 * Storefront account: forgot password / confirm number happen over WhatsApp from the customer's own number.
 * The team compares the code she sends with the one shown here, then confirms; or sends a temporary password.
 */
function AccountCard({ customerId, account, message }: { customerId: number; account: Props['account']; message: Props['account_message'] }) {
    const [busy, setBusy] = useState(false);
    const [copied, setCopied] = useState(false);
    const opts = { preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false) };

    const resetPassword = () => {
        const text = account.exists
            ? 'هيتعمل كلمة سر مؤقتة جديدة والقديمة هتبطل. اتأكدي إن العميلة كلمتك من نفس رقمها. نكمّل؟'
            : 'هيتعمل حساب للعميلة بكلمة سر مؤقتة على رقمها. نكمّل؟';
        if (confirm(text)) router.post(route('admin.customers.temporary-password', customerId), {}, opts);
    };
    const setVerified = (verified: boolean) => router.patch(route('admin.customers.verification', customerId), { verified }, opts);
    const copy = async (value: string) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            /* clipboard blocked: the password is still visible */
        }
    };

    return (
        <section className="bg-card rounded-xl border p-4 shadow-xs">
            <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                    <UserRound className="text-muted-foreground size-4" /> حساب الموقع
                </h2>
                {!account.exists ? (
                    <span className="text-muted-foreground bg-muted rounded-full px-2.5 py-0.5 text-xs">مفيش حساب — بتطلب كضيفة</span>
                ) : account.verified_at ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
                        <BadgeCheck className="size-3.5" /> رقم متأكد
                    </span>
                ) : (
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">الرقم مش متأكد</span>
                )}
            </div>

            {account.exists && (
                <dl className="text-muted-foreground mb-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
                    <dt>اتعمل</dt>
                    <dd className="text-foreground">{account.registered_at ? cairoDate(account.registered_at) : '—'}</dd>
                    <dt>آخر دخول</dt>
                    <dd className="text-foreground">{account.last_login_at ? cairoDate(account.last_login_at) : 'لسه'}</dd>
                    {account.temporary && (
                        <>
                            <dt>كلمة السر</dt>
                            <dd className="text-amber-700">مؤقتة (هتغيّرها أول ما تدخل)</dd>
                        </>
                    )}
                </dl>
            )}

            {message && (
                <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm">
                    <p className="font-medium text-emerald-900">كلمة السر المؤقتة:</p>
                    <div className="mt-1 flex items-center gap-2">
                        <code dir="ltr" className="rounded bg-white px-2 py-1 font-mono text-base tracking-wider">
                            {message.password}
                        </code>
                        <Button type="button" variant="ghost" size="sm" onClick={() => copy(message.password)}>
                            <Copy /> {copied ? 'اتنسخت' : 'نسخ'}
                        </Button>
                    </div>
                    <Button asChild className="mt-3 h-11 w-full bg-[#25D366] text-white hover:bg-[#1fb956]">
                        <a href={message.url} target="_blank" rel="noopener noreferrer">
                            <MessageCircle /> ابعتيها على واتساب العميلة
                        </a>
                    </Button>
                    <p className="mt-2 text-xs text-emerald-900/70">بتظهر مرة واحدة بس. ابعتيها على نفس رقم العميلة.</p>
                </div>
            )}

            {account.can_manage ? (
                <div className="grid gap-2">
                    {account.exists && !account.verified_at && (
                        <div className="bg-muted/60 rounded-lg p-3 text-sm">
                            {account.verify_code && (
                                <p>
                                    كود التأكيد بتاعها:{' '}
                                    <code dir="ltr" className="bg-background rounded px-1.5 py-0.5 font-mono font-bold tracking-widest">
                                        {account.verify_code}
                                    </code>
                                </p>
                            )}
                            <p className="text-muted-foreground mt-1 text-xs">لو بعتت الكود ده على واتساب من رقمها، أو كلمتيها على الرقم واتأكدتي — علّمي الرقم متأكد.</p>
                            <Button type="button" disabled={busy} onClick={() => setVerified(true)} className="bg-plum-700 hover:bg-plum-800 mt-2 h-10 w-full text-white">
                                <BadgeCheck /> الرقم متأكد
                            </Button>
                        </div>
                    )}
                    <Button type="button" variant="outline" disabled={busy} onClick={resetPassword} className="h-11">
                        <KeyRound /> {account.exists ? 'كلمة سر مؤقتة (نسيت كلمة السر)' : 'اعملي لها حساب بكلمة سر مؤقتة'}
                    </Button>
                    {account.verified_at && (
                        <button type="button" disabled={busy} onClick={() => setVerified(false)} className="text-muted-foreground justify-self-start text-xs underline-offset-2 hover:underline">
                            إلغاء تأكيد الرقم
                        </button>
                    )}
                </div>
            ) : (
                account.exists && <p className="text-muted-foreground text-xs">إدارة الحساب محتاجة صلاحية «حسابات العميلات».</p>
            )}
        </section>
    );
}
