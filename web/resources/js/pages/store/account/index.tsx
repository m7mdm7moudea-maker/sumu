import { Field, PasswordInput, primaryBtn } from '@/components/store/form';
import { OrderTimeline } from '@/components/store/order-timeline';
import { ProductVisual } from '@/components/store/product-visual';
import StoreLayout, { WhatsAppIcon } from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { bag, waLink } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { StoreShared } from '@/types/store';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { BadgeCheck, ChevronDown, KeyRound, Loader2, LogOut, MapPin, RotateCcw, ShieldCheck, ShoppingBag } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface OrderItem {
    variant_id: number | null;
    product_name: string;
    color: string;
    qty: number;
    image: string | null;
    available: boolean;
}

interface AccountOrder {
    id: number;
    invoice_no: number;
    created_at: string;
    status: string;
    status_label: string;
    total: number;
    track_url: string;
    reached: Record<string, string>;
    items: OrderItem[];
}

interface Props {
    customer: { name: string; phone: string; verified: boolean; verify_code: string | null; temporary_password: boolean };
    hidden_orders: number;
    orders: AccountOrder[];
}

const OPEN = ['new', 'contacted', 'confirmed', 'shipped'];

export default function AccountHome({ customer, hidden_orders, orders }: Props) {
    const { t } = useI18n();
    const { flash } = usePage<{ flash: { success?: string | null } }>().props;
    const firstName = customer.name.trim().split(/\s+/)[0];

    return (
        <StoreLayout>
            <Head title={t('حسابي')} />
            <div className="mx-auto max-w-xl px-4 pt-8 pb-6">
                <div className="flex items-start justify-between gap-3 px-1">
                    <div>
                        <p className="font-ruqaa text-gold-500 text-lg">{t('حسابي')}</p>
                        <h1 className="text-2xl font-bold text-plum-900">{t('أهلاً يا :name', { name: firstName })}</h1>
                        <p dir="ltr" className="text-muted-foreground text-start text-sm tabular-nums">
                            {customer.phone}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => router.post(route('account.logout'))}
                        className="text-muted-foreground inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm ring-1 ring-black/10 transition hover:text-plum-900"
                    >
                        <LogOut className="size-4" /> {t('خروج')}
                    </button>
                </div>

                {flash.success && (
                    <p role="status" className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">
                        {flash.success}
                    </p>
                )}

                {customer.temporary_password && (
                    <section className="mt-4 rounded-3xl bg-amber-50 p-5 ring-1 ring-amber-200">
                        <h2 className="flex items-center gap-2 font-sans text-base font-bold text-amber-900">
                            <KeyRound className="size-5" /> {t('اختاري كلمة سر جديدة')}
                        </h2>
                        <p className="mt-1 text-sm text-amber-900/80">{t('دخلتي بكلمة سر مؤقتة. غيّريها دلوقتي لأمان حسابك.')}</p>
                        <PasswordForm />
                    </section>
                )}

                {!customer.verified && <VerifyCard code={customer.verify_code} hidden={hidden_orders} />}

                <section className="mt-8">
                    <h2 className="mb-3 px-1 font-sans text-lg font-bold text-plum-900">{t('طلباتي')}</h2>
                    {orders.length === 0 ? (
                        <div className="bg-card rounded-3xl p-8 text-center ring-1 ring-black/5">
                            <ShoppingBag className="text-plum-300 mx-auto size-10" strokeWidth={1.4} />
                            <p className="mt-3 text-plum-900">{t('لسه مفيش طلبات هنا.')}</p>
                            <Link href={route('home')} className="mt-4 inline-flex h-11 items-center rounded-full bg-plum-700 px-6 text-sm font-semibold text-white">
                                {t('ابدئي التسوّق')}
                            </Link>
                        </div>
                    ) : (
                        <ul className="space-y-4">
                            {orders.map((o) => (
                                <OrderCard key={o.id} order={o} />
                            ))}
                        </ul>
                    )}
                </section>

                {!customer.temporary_password && (
                    <details className="bg-card group mt-8 rounded-3xl ring-1 ring-black/5">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-semibold text-plum-900">
                            <span className="flex items-center gap-2">
                                <KeyRound className="size-5 text-plum-600" /> {t('تغيير كلمة السر')}
                            </span>
                            <ChevronDown className="size-5 transition group-open:rotate-180" />
                        </summary>
                        <div className="px-5 pb-5">
                            <PasswordForm />
                        </div>
                    </details>
                )}
            </div>
        </StoreLayout>
    );
}

function OrderCard({ order }: { order: AccountOrder }) {
    const { t, money, locale } = useI18n();
    const { store } = usePage<{ store: StoreShared }>().props;
    const [open, setOpen] = useState(OPEN.includes(order.status));
    const reorderable = order.items.filter((i) => i.available && i.variant_id);
    const date = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(order.created_at));
    const tone =
        order.status === 'cancelled'
            ? 'bg-neutral-100 text-neutral-700'
            : ['returned', 'return_received'].includes(order.status)
              ? 'bg-rose-50 text-rose-800'
              : ['delivered', 'collected'].includes(order.status)
                ? 'bg-emerald-50 text-emerald-800'
                : 'bg-plum-100 text-plum-800';

    const reorder = () => {
        reorderable.forEach((i) => bag.add(i.variant_id!, i.qty, store.max_qty));
        router.visit(route('checkout'));
    };

    return (
        <li className="bg-card overflow-hidden rounded-3xl ring-1 ring-black/5">
            <div className="flex items-start justify-between gap-3 p-4 pb-3">
                <div>
                    <p className="font-bold text-plum-900">
                        {t('طلب')} <span className="tabular-nums">#{order.invoice_no}</span>
                    </p>
                    <p className="text-muted-foreground text-xs">{date}</p>
                </div>
                <div className="text-end">
                    <span className={cn('inline-block rounded-full px-2.5 py-1 text-xs font-semibold', tone)}>{order.status_label}</span>
                    <p className="mt-1 text-sm font-bold text-plum-800 tabular-nums">{money(order.total)}</p>
                </div>
            </div>

            <ul className="flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
                {order.items.map((i, idx) => (
                    <li key={idx} className="flex w-44 shrink-0 items-center gap-2.5 rounded-2xl bg-plum-50/70 p-2">
                        <span className="size-12 shrink-0 overflow-hidden rounded-xl bg-plum-100">
                            {i.image ? <img src={i.image} alt="" loading="lazy" className="h-full w-full object-cover" /> : <ProductVisual alt={i.product_name} className="h-full w-full" />}
                        </span>
                        <span className="min-w-0 text-xs leading-snug">
                            <span className="block truncate font-semibold text-plum-900">{i.product_name}</span>
                            <span className="text-muted-foreground block truncate">
                                {i.color} × {i.qty}
                            </span>
                        </span>
                    </li>
                ))}
            </ul>

            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                className="flex w-full items-center justify-between border-t border-black/5 px-4 py-3 text-sm font-semibold text-plum-800"
            >
                {t('مسار الطلب')}
                <ChevronDown className={cn('size-4 transition', open && 'rotate-180')} />
            </button>
            {open && <OrderTimeline status={order.status} reached={order.reached} className="px-5 pt-1 pb-5" />}

            <div className="grid grid-cols-2 gap-2 border-t border-black/5 p-3">
                <a href={order.track_url} className="flex h-11 items-center justify-center gap-1.5 rounded-full text-sm font-semibold text-plum-800 ring-1 ring-plum-800/20">
                    <MapPin className="size-4" /> {t('تفاصيل الطلب')}
                </a>
                <button
                    type="button"
                    onClick={reorder}
                    disabled={reorderable.length === 0}
                    title={reorderable.length === 0 ? t('المنتجات دي مبقتش متاحة') : undefined}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-plum-700 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-40"
                >
                    <RotateCcw className="size-4" /> {t('اطلبي تاني')}
                </button>
            </div>
        </li>
    );
}

/** The number is confirmed by the team after the customer sends this code from her own WhatsApp (or after a call). */
function VerifyCard({ code, hidden }: { code: string | null; hidden: number }) {
    const { t } = useI18n();
    const { store } = usePage<{ store: StoreShared }>().props;
    if (!code) return null;
    const message = t('السلام عليكم، ده كود تأكيد حسابي في سُمو: :code', { code });

    return (
        <section className="bg-card mt-4 rounded-3xl p-5 ring-1 ring-black/5">
            <h2 className="flex items-center gap-2 font-sans text-base font-bold text-plum-900">
                <ShieldCheck className="size-5 text-plum-600" /> {t('أكّدي رقمك')}
            </h2>
            <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                {hidden > 0
                    ? t('عندك :count طلبات قديمة بنفس الرقم هتظهر هنا بعد ما نأكد إن الرقم بتاعك.', { count: hidden })
                    : t('علشان نحمي طلباتك، ابعتيلنا الكود ده على واتساب من نفس الرقم.')}
            </p>
            <p dir="ltr" className="font-brand mt-4 text-center text-3xl font-bold tracking-[0.35em] text-plum-900 tabular-nums">
                {code}
            </p>
            {store.whatsapp && (
                <a href={waLink(store.whatsapp, message)} target="_blank" rel="noopener" className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] text-base font-semibold text-white">
                    <WhatsAppIcon className="size-5" /> {t('ابعتي الكود على واتساب')}
                </a>
            )}
            <p className="text-muted-foreground mt-3 flex items-center justify-center gap-1 text-xs">
                <BadgeCheck className="size-3.5" /> {t('أو هنأكده معاكي في مكالمة تأكيد الطلب.')}
            </p>
        </section>
    );
}

function PasswordForm() {
    const { t } = useI18n();
    const { data, setData, put, processing, errors, reset } = useForm({ current_password: '', password: '' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        put(route('account.password'), { preserveScroll: true, onSuccess: () => reset() });
    };

    return (
        <form onSubmit={submit} className="mt-4 space-y-4">
            <Field label={t('كلمة السر الحالية')} error={errors.current_password}>
                <PasswordInput autoComplete="current-password" value={data.current_password} onChange={(e) => setData('current_password', e.target.value)} error={errors.current_password} />
            </Field>
            <Field label={t('كلمة السر الجديدة')} error={errors.password} hint={t('6 حروف أو أرقام على الأقل')}>
                <PasswordInput autoComplete="new-password" value={data.password} onChange={(e) => setData('password', e.target.value)} error={errors.password} />
            </Field>
            <button type="submit" disabled={processing} className={primaryBtn}>
                {processing && <Loader2 className="size-5 animate-spin" />} {t('حفظ كلمة السر')}
            </button>
        </form>
    );
}
