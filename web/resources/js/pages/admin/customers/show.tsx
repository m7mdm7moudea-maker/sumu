import { FormSection, SaveBar, textareaClass } from '@/components/admin/form-kit';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import AdminLayout from '@/layouts/admin-layout';
import { cairoDate, money, waLink } from '@/lib/admin';
import { Link, router, useForm } from '@inertiajs/react';
import { AlertTriangle, BadgeCheck, Copy, KeyRound, MessageCircle, Pencil, Phone, UserRound } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { ContactFields } from './contact-fields';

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
        form.patch(route('admin.customers.notes', customer.id), { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };

    return (
        <AdminLayout
            title={customer.name}
            parents={[{ title: 'العملاء', href: route('admin.customers.index', {}, false) }]}
            description={
                <>
                    <span className="block">
                        <span dir="ltr" className="tabular-nums">
                            {customer.phone}
                            {customer.phone_alt && ` / ${customer.phone_alt}`}
                        </span>
                    </span>
                    <span className="text-foreground">{[customer.governorate, customer.address].filter(Boolean).join(' — ')}</span>
                </>
            }
            actions={
                can_edit &&
                !editing && (
                    <Button type="button" variant="outline" className="h-10" onClick={() => setEditing(true)}>
                        <Pencil /> تعديل
                    </Button>
                )
            }
        >
            {editing && <ContactForm customer={customer} governorates={governorates} onDone={() => setEditing(false)} />}

            {stats.risky && (
                <p role="alert" className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-medium text-red-900">
                    <AlertTriangle className="size-4 shrink-0" /> كتير المرتجع — {n(stats.returns_count)} طلبات مرتجعة. يفضّل التأكيد بعربون.
                </p>
            )}

            {/* desktop: her numbers, account and notes on one side, her orders on the other */}
            <div className="grid items-start gap-4 lg:grid-cols-2">
                <div className="grid gap-4">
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

                    <FormSection title="ملاحظات">
                        <form onSubmit={submit} className="grid gap-2">
                            <textarea
                                value={form.data.notes}
                                onChange={(e) => form.setData('notes', e.target.value)}
                                rows={3}
                                maxLength={2000}
                                className={textareaClass}
                            />
                            {form.errors.notes && <p className="text-destructive text-xs">{form.errors.notes}</p>}
                            {form.isDirty && (
                                <Button type="submit" disabled={form.processing} className="bg-plum-700 hover:bg-plum-800 h-11 text-white">
                                    {form.processing ? 'جاري الحفظ…' : 'حفظ الملاحظات'}
                                </Button>
                            )}
                        </form>
                    </FormSection>
                </div>

                <FormSection title={`الطلبات (${n(orders.length)})`}>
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
                    {orders.length === 0 && <p className="text-muted-foreground text-sm">لسه مفيش طلبات. أول طلب بنفس الرقم هيظهر هنا.</p>}
                </FormSection>
            </div>
        </AdminLayout>
    );
}

/** Name, numbers, governorate and address. Changing the main number un-confirms her storefront account. */
function ContactForm({ customer, governorates, onDone }: { customer: Props['customer']; governorates: Props['governorates']; onDone: () => void }) {
    const { data, setData, put, processing, errors, isDirty } = useForm({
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
        <form onSubmit={submit} className="bg-card ring-plum-300 grid gap-3 rounded-xl border p-4 shadow-xs ring-2">
            <h2 className="font-semibold">بيانات التواصل</h2>
            <ContactFields data={data} setData={setData} errors={errors} governorates={governorates} autoFocus />
            {data.phone !== customer.phone && <p className="-mt-1 text-xs text-amber-700">تغيير الرقم بيلغي تأكيد رقم حسابها على الموقع.</p>}
            <SaveBar
                processing={processing}
                label="حفظ التعديلات"
                dirty={isDirty}
                inCard
                secondary={
                    <Button type="button" variant="outline" className="h-12" onClick={onDone}>
                        إلغاء
                    </Button>
                }
            />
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
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                        الرقم مش متأكد
                    </span>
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
                            <p className="text-muted-foreground mt-1 text-xs">
                                لو بعتت الكود ده على واتساب من رقمها، أو كلمتيها على الرقم واتأكدتي — علّمي الرقم متأكد.
                            </p>
                            <Button
                                type="button"
                                disabled={busy}
                                onClick={() => setVerified(true)}
                                className="bg-plum-700 hover:bg-plum-800 mt-2 h-10 w-full text-white"
                            >
                                <BadgeCheck /> الرقم متأكد
                            </Button>
                        </div>
                    )}
                    <Button type="button" variant="outline" disabled={busy} onClick={resetPassword} className="h-11">
                        <KeyRound /> {account.exists ? 'كلمة سر مؤقتة (نسيت كلمة السر)' : 'اعملي لها حساب بكلمة سر مؤقتة'}
                    </Button>
                    {account.verified_at && (
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => setVerified(false)}
                            className="text-muted-foreground justify-self-start text-xs underline-offset-2 hover:underline"
                        >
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
