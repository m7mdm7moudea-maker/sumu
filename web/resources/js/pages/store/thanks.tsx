import StoreLayout, { WhatsAppIcon } from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { bag, track, waLink } from '@/lib/store';
import type { StoreShared } from '@/types/store';
import { Field, PasswordInput, primaryBtn } from '@/components/store/form';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Loader2, UserRound } from 'lucide-react';
import { type FormEvent, useEffect } from 'react';

interface Props {
    order: {
        invoice_no: number;
        name: string;
        subtotal: number;
        shipping_fee: number;
        total: number;
        payment_method: 'cod' | 'deposit';
        governorate: string | null;
        items: { product_name: string; color: string; qty: number; unit_price: number }[];
    };
    account: { exists: boolean; phone: string } | null;
}

export default function Thanks({ order, account }: Props) {
    const { store } = usePage<{ store: StoreShared }>().props;
    const { t, money } = useI18n();

    useEffect(() => {
        bag.clear();
        track('Lead', { value: order.total, currency: 'EGP', content_name: `order-${order.invoice_no}` });
    }, [order.invoice_no]);

    const firstName = order.name.trim().split(/\s+/)[0];
    const message = t('السلام عليكم، أنا :name وعملت طلب رقم :invoice من الموقع بإجمالي :total.', { name: order.name, invoice: order.invoice_no, total: money(order.total) });

    return (
        <StoreLayout hideWhatsApp>
            <Head title={t('تم استلام طلبك')} />
            <div className="mx-auto max-w-md px-5 pt-10 text-center">
                <span className="mx-auto grid size-20 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="size-11" />
                </span>
                <h1 className="mt-5 text-3xl font-bold text-plum-900">{t('شكرًا يا :name 💜', { name: firstName })}</h1>
                <p className="text-muted-foreground mt-2 leading-relaxed">
                    {t('طلبك وصلنا برقم')} <span className="font-bold text-plum-800">#{order.invoice_no}</span>.
                    <br />
                    {t('هنكلمك قريب على الموبايل نأكد الطلب ونحدد ميعاد الشحن.')}
                </p>

                {store.whatsapp && (
                    <a
                        href={waLink(store.whatsapp, message)}
                        target="_blank"
                        rel="noopener"
                        className="mt-6 flex h-14 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[17px] font-semibold text-white shadow-lg shadow-black/10"
                    >
                        <WhatsAppIcon className="size-6" /> {t('أكّدي أسرع على واتساب')}
                    </a>
                )}

                <div className="bg-card mt-8 rounded-3xl p-5 text-start ring-1 ring-black/5">
                    <h2 className="font-sans text-base font-bold text-plum-900">{t('ملخص الطلب')}</h2>
                    <ul className="mt-3 space-y-2 text-sm">
                        {order.items.map((i) => (
                            <li key={i.product_name + i.color} className="flex justify-between gap-3">
                                <span>
                                    {i.product_name} · {i.color} × {i.qty}
                                </span>
                                <span className="font-semibold">{money(i.unit_price * i.qty)}</span>
                            </li>
                        ))}
                        <li className="flex justify-between border-t border-black/5 pt-2">
                            <span className="text-muted-foreground">{t('الشحن (:gov)', { gov: order.governorate ?? '' })}</span>
                            <span className="font-semibold">{money(order.shipping_fee)}</span>
                        </li>
                        <li className="flex justify-between text-base">
                            <span className="font-bold text-plum-900">{t('الإجمالي')}</span>
                            <span className="font-bold text-plum-700">{money(order.total)}</span>
                        </li>
                    </ul>
                    <p className="text-muted-foreground mt-3 text-xs">{order.payment_method === 'deposit' ? t('هنراجع إيصال العربون والباقي عند الاستلام.') : t('الدفع عند الاستلام.')}</p>
                </div>

                {account && <AccountOffer name={order.name} account={account} />}

                <Link href={route('home')} className="mt-6 inline-block font-semibold text-plum-600">
                    {t('الرجوع للمتجر')}
                </Link>
            </div>
        </StoreLayout>
    );
}

/** Right after ordering: one password field turns this phone into an account (orders + tracking in one place). */
function AccountOffer({ name, account }: { name: string; account: NonNullable<Props['account']> }) {
    const { t } = useI18n();
    const { data, setData, post, processing, errors } = useForm({ name, phone: account.phone, password: '', website: '' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('account.store'));
    };

    return (
        <div className="bg-card mt-6 rounded-3xl p-5 text-start ring-1 ring-black/5">
            <h2 className="flex items-center gap-2 font-sans text-base font-bold text-plum-900">
                <UserRound className="size-5 text-plum-600" /> {account.exists ? t('عندك حساب بالرقم ده') : t('تابعي طلبك من حسابك')}
            </h2>
            {account.exists ? (
                <>
                    <p className="text-muted-foreground mt-1 text-sm">{t('ادخلي حسابك علشان تتابعي الطلب ده وكل طلباتك.')}</p>
                    <Link href={route('account.login')} className={`${primaryBtn} mt-4`}>
                        {t('تسجيل الدخول')}
                    </Link>
                </>
            ) : (
                <form onSubmit={submit} className="mt-1 space-y-3">
                    <p className="text-muted-foreground text-sm">{t('اختاري كلمة سر وهتلاقي طلباتك ومسار كل طلب في مكان واحد، وبياناتك جاهزة في الطلب الجاي.')}</p>
                    <Field label={t('كلمة السر')} error={errors.password || errors.phone || errors.name} hint={t('6 حروف أو أرقام على الأقل')}>
                        <PasswordInput autoComplete="new-password" value={data.password} onChange={(e) => setData('password', e.target.value)} error={errors.password} />
                    </Field>
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" value={data.website} onChange={(e) => setData('website', e.target.value)} aria-hidden />
                    <button type="submit" disabled={processing} className={primaryBtn}>
                        {processing && <Loader2 className="size-5 animate-spin" />} {t('اعملي حسابك')}
                    </button>
                </form>
            )}
        </div>
    );
}
