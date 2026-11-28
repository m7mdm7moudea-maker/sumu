import { OrderTimeline } from '@/components/store/order-timeline';
import StoreLayout, { WhatsAppIcon } from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { waLink } from '@/lib/store';
import type { StoreShared } from '@/types/store';
import { Head, Link, usePage } from '@inertiajs/react';
import { PackageCheck } from 'lucide-react';

interface Props {
    order: {
        invoice_no: number;
        name: string;
        phone: string;
        governorate: string | null;
        status: string;
        created_at: string;
        reached: Record<string, string>;
        shipping_company: string | null;
        payment_method: 'cod' | 'deposit';
        subtotal: number;
        discount: number;
        shipping_fee: number;
        total: number;
        deposit: number;
        due: number;
        items: { product_name: string; color: string; qty: number; unit_price: number }[];
    };
}

/** One friendly sentence about where the order is, per status. */
const HEADLINE: Record<string, string> = {
    new: 'وصلنا طلبك وبنراجعه',
    contacted: 'بنأكد تفاصيل طلبك معاكي',
    confirmed: 'طلبك اتأكد وبيتجهّز للشحن',
    shipped: 'طلبك في الطريق ليكي',
    delivered: 'طلبك اتسلّم، بالهنا والشفا 🤍',
    collected: 'طلبك اتسلّم، بالهنا والشفا 🤍',
    cancelled: 'الطلب ده اتلغى',
    returned: 'الطلب رجع لشركة الشحن',
    return_received: 'المرتجع وصلنا',
};

export default function Track({ order }: Props) {
    const { store } = usePage<{ store: StoreShared }>().props;
    const { t, money, locale } = useI18n();

    const firstName = order.name.trim().split(/\s+/)[0];
    const date = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(order.created_at));
    const closed = order.status === 'cancelled' || order.status === 'returned' || order.status === 'return_received';
    const message = t('السلام عليكم، أنا :name وعايزة أسأل عن طلب رقم :invoice.', { name: order.name, invoice: order.invoice_no });

    return (
        <StoreLayout hideWhatsApp>
            <Head title={t('متابعة الطلب')}>
                <meta name="robots" content="noindex,nofollow" />
            </Head>
            <div className="mx-auto max-w-md px-5 pt-8 pb-4">
                <div className="text-center">
                    <span className="bg-plum-100 mx-auto grid size-16 place-items-center rounded-full text-plum-700">
                        <PackageCheck className="size-9" />
                    </span>
                    <p className="text-muted-foreground mt-4 text-sm">{t('أهلاً يا :name', { name: firstName })}</p>
                    <h1 className="mt-1 text-2xl font-bold text-plum-900">{t(HEADLINE[order.status] ?? HEADLINE.new)}</h1>
                    <p className="text-muted-foreground mt-2 text-sm">
                        {t('طلب رقم')} <span className="font-bold text-plum-800">#{order.invoice_no}</span> · {date}
                    </p>
                </div>

                <section className="bg-card mt-6 rounded-3xl p-5 ring-1 ring-black/5">
                    <h2 className="mb-4 font-sans text-base font-bold text-plum-900">{t('مسار الطلب')}</h2>
                    <OrderTimeline status={order.status} reached={order.reached} />
                    {order.status === 'shipped' && order.shipping_company && (
                        <p className="text-muted-foreground mt-4 border-t border-black/5 pt-3 text-sm">{t('شركة الشحن: :company', { company: order.shipping_company })}</p>
                    )}
                </section>

                <section className="bg-card mt-4 rounded-3xl p-5 ring-1 ring-black/5">
                    <h2 className="font-sans text-base font-bold text-plum-900">{t('ملخص الطلب')}</h2>
                    <ul className="mt-3 space-y-2 text-sm">
                        {order.items.map((i) => (
                            <li key={i.product_name + i.color} className="flex justify-between gap-3">
                                <span>
                                    {i.product_name} · {i.color} × {i.qty}
                                </span>
                                <span className="font-semibold whitespace-nowrap">{money(i.unit_price * i.qty)}</span>
                            </li>
                        ))}
                    </ul>
                    <dl className="mt-3 space-y-1.5 border-t border-black/5 pt-3 text-sm">
                        <Line label={t('المجموع')} value={money(order.subtotal)} />
                        {order.discount > 0 && <Line label={t('الخصم')} value={`− ${money(order.discount)}`} />}
                        <Line label={t('الشحن (:gov)', { gov: order.governorate ?? '' })} value={money(order.shipping_fee)} />
                        <Line label={t('الإجمالي')} value={money(order.total)} strong />
                        {order.deposit > 0 && <Line label={t('العربون المدفوع')} value={`− ${money(order.deposit)}`} />}
                        {!closed && <Line label={t('المطلوب عند الاستلام')} value={money(order.due)} strong accent />}
                    </dl>
                    <p className="text-muted-foreground mt-3 text-xs" dir="auto">
                        {t('رقم الموبايل المسجّل')}: <span dir="ltr">{order.phone}</span>
                    </p>
                </section>

                {store.whatsapp && (
                    <a
                        href={waLink(store.whatsapp, message)}
                        target="_blank"
                        rel="noopener"
                        className="mt-6 flex h-14 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[17px] font-semibold text-white shadow-lg shadow-black/10"
                    >
                        <WhatsAppIcon className="size-6" /> {t('اسألي عن طلبك على واتساب')}
                    </a>
                )}

                <div className="mt-6 text-center">
                    <Link href={route('home')} className="font-semibold text-plum-600">
                        {t('الرجوع للمتجر')}
                    </Link>
                </div>
            </div>
        </StoreLayout>
    );
}

function Line({ label, value, strong, accent }: { label: string; value: string; strong?: boolean; accent?: boolean }) {
    return (
        <div className={`flex justify-between gap-3 ${strong ? 'text-base' : ''}`}>
            <dt className={strong ? 'font-bold text-plum-900' : 'text-muted-foreground'}>{label}</dt>
            <dd className={`tabular-nums ${strong ? 'font-bold' : 'font-semibold'} ${accent ? 'text-plum-700' : ''}`}>{value}</dd>
        </div>
    );
}
