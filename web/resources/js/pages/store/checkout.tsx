import { ProductVisual } from '@/components/store/product-visual';
import StoreLayout from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { bag, track, useBag } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { BagVariant, Governorate, StoreShared } from '@/types/store';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Banknote, Copy, ImageUp, Loader2, Minus, Plus, ShoppingBag, Smartphone, Trash2 } from 'lucide-react';
import { type FormEvent, type ReactNode, useEffect, useMemo, useState } from 'react';

interface Props {
    governorates: Governorate[];
    payment: { instapay: string | null; vodafone_cash: string | null };
    /** saved details of the signed-in customer (null for guests) */
    saved: { name: string; phone: string; phone_alt: string | null; governorate_id: number | null; address: string | null } | null;
}

function Field({ label, error, hint, children, optional }: { label: string; error?: string; hint?: string; children: ReactNode; optional?: boolean }) {
    const { t } = useI18n();
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-plum-900">
                {label} {optional && <span className="text-muted-foreground font-normal">{t('(اختياري)')}</span>}
            </span>
            {children}
            {error ? <span className="mt-1.5 block text-sm text-destructive">{error}</span> : hint && <span className="text-muted-foreground mt-1.5 block text-xs">{hint}</span>}
        </label>
    );
}

const inputCls = (err?: string) =>
    cn(
        'bg-card block h-13 w-full rounded-2xl px-4 py-3 text-base text-plum-950 ring-1 outline-none transition placeholder:text-plum-900/35 focus:ring-2 focus:ring-plum-500',
        err ? 'ring-destructive' : 'ring-black/10',
    );

export default function Checkout({ governorates, payment, saved }: Props) {
    const { store } = usePage<{ store: StoreShared }>().props;
    const { t, money } = useI18n();
    const lines = useBag();
    const [variants, setVariants] = useState<Record<number, BagVariant>>({});
    const [loading, setLoading] = useState(true);
    const ids = lines.map((l) => l.variant_id).join(',');

    useEffect(() => {
        if (!ids) {
            setLoading(false);
            return;
        }
        setLoading(true);
        fetch(`${route('bag')}?ids=${ids}`, { headers: { Accept: 'application/json' } })
            .then((r) => r.json())
            .then((list: BagVariant[]) => setVariants(Object.fromEntries(list.map((v) => [v.id, v]))))
            .finally(() => setLoading(false));
    }, [ids]);

    const items = lines.map((l) => ({ ...l, v: variants[l.variant_id] })).filter((i) => i.v);
    const unavailable = items.filter((i) => !i.v.available);

    const { data, setData, post, processing, errors, transform } = useForm({
        name: saved?.name ?? '',
        phone: saved?.phone ?? '',
        phone_alt: saved?.phone_alt ?? '',
        governorate_id: (saved?.governorate_id && governorates.some((g) => g.id === saved.governorate_id) ? saved.governorate_id : '') as number | '',
        address: saved?.address ?? '',
        notes: '',
        payment_method: 'cod' as 'cod' | 'deposit',
        deposit_receipt: null as File | null,
        website: '',
        items: [] as { variant_id: number; qty: number }[],
    });

    const gov = governorates.find((g) => g.id === data.governorate_id);
    const subtotal = items.reduce((s, i) => s + i.v.price * i.qty, 0);
    const total = subtotal + (gov?.shipping_fee ?? 0);
    const hasDeposit = Boolean(payment.instapay || payment.vodafone_cash);

    useEffect(() => {
        if (items.length) track('InitiateCheckout', { value: subtotal, currency: 'EGP', num_items: items.length });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [items.length > 0]);

    transform((d) => ({ ...d, items: items.filter((i) => i.v.available).map((i) => ({ variant_id: i.variant_id, qty: i.qty })) }));

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('checkout.store'), {
            forceFormData: data.payment_method === 'deposit',
            preserveScroll: (page) => Object.keys(page.props.errors ?? {}).length > 0,
            onError: () => {
                // wait for React to render the error state before scrolling to it
                requestAnimationFrame(() =>
                    document.querySelector('[data-error="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
                );
            },
        });
    };

    const itemErrors = useMemo(() => Object.entries(errors).filter(([k]) => k.startsWith('items')).map(([, v]) => v), [errors]);

    if (!loading && lines.length === 0) {
        return (
            <StoreLayout>
                <Head title={t('الشنطة')} />
                <div className="mx-auto max-w-md px-6 py-20 text-center">
                    <span className="bg-plum-100 mx-auto grid size-20 place-items-center rounded-full text-plum-700">
                        <ShoppingBag className="size-9" />
                    </span>
                    <h1 className="mt-5 text-2xl font-bold text-plum-900">{t('الشنطة فاضية')}</h1>
                    <p className="text-muted-foreground mt-2">{t('اختاري الموديل واللون اللي يعجبك وضيفيه هنا.')}</p>
                    <Link href={route('home')} className="bg-plum-700 mt-6 inline-block rounded-full px-8 py-3.5 font-semibold text-white">
                        {t('تسوّقي الآن')}
                    </Link>
                </div>
            </StoreLayout>
        );
    }

    return (
        <StoreLayout hideWhatsApp className="pb-32">
            <Head title={t('إتمام الطلب')} />

            <form onSubmit={submit} className="mx-auto max-w-2xl px-4 pt-6" noValidate>
                <h1 className="text-3xl font-bold text-plum-900">{t('إتمام الطلب')}</h1>

                {/* Bag */}
                <section className="bg-card mt-5 rounded-3xl p-4 ring-1 ring-black/5">
                    <h2 className="mb-3 font-sans text-base font-bold text-plum-900">{t('الشنطة (:count)', { count: items.reduce((s, i) => s + i.qty, 0) })}</h2>
                    {loading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="size-6 animate-spin text-plum-500" />
                        </div>
                    ) : (
                        <ul className="divide-y divide-black/5">
                            {items.map(({ variant_id, qty, v }) => (
                                <li key={variant_id} className={cn('flex gap-3 py-3', !v.available && 'opacity-50')}>
                                    <Link href={route('product', v.product_slug)} className="h-24 w-[72px] shrink-0 overflow-hidden rounded-xl">
                                        <ProductVisual image={v.image} hex={v.hex} alt={v.product_name} kind={v.product_slug.startsWith('dress') ? 'dress' : 'khimar'} category={v.product_slug} />
                                    </Link>
                                    <div className="flex min-w-0 flex-1 flex-col">
                                        <p className="font-semibold text-plum-900">{v.product_name}</p>
                                        <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
                                            <span className="size-3 rounded-full ring-1 ring-black/10" style={{ backgroundColor: v.hex ?? '#ccc' }} />
                                            {v.color}
                                        </p>
                                        {!v.available && (
                                            <p className="text-sm text-destructive">{v.price_on_request ? t('السعر عند الطلب — اسألي عنه على واتساب') : t('نفد — هيتشال من الطلب')}</p>
                                        )}
                                        <div className="mt-auto flex items-center justify-between pt-2">
                                            <div className="flex items-center rounded-full ring-1 ring-black/10">
                                                <button type="button" onClick={() => bag.set(variant_id, qty - 1)} className="grid size-9 place-items-center" aria-label={t('تقليل')}>
                                                    {qty === 1 ? <Trash2 className="size-4 text-destructive" /> : <Minus className="size-4" />}
                                                </button>
                                                <span className="w-6 text-center font-semibold tabular-nums">{qty}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => bag.set(variant_id, Math.min(store.max_qty, v.stock ?? store.max_qty, qty + 1))}
                                                    className="grid size-9 place-items-center"
                                                    aria-label={t('زيادة')}
                                                >
                                                    <Plus className="size-4" />
                                                </button>
                                            </div>
                                            <span className="font-bold text-plum-700">{money(v.price * qty)}</span>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                    <Link href={route('home')} className="mt-2 block text-center text-sm font-semibold text-plum-600">
                        {t('+ ضيفي منتج أو لون تاني')}
                    </Link>
                    {itemErrors.map((e) => (
                        <p key={e} className="mt-2 text-sm text-destructive" data-error="true">
                            {e}
                        </p>
                    ))}
                    {unavailable.length > 0 && <p className="mt-2 text-xs text-muted-foreground">{t('المنتجات اللي نفدت مش هتتحسب في الطلب.')}</p>}
                </section>

                {/* Customer data */}
                <section className="mt-5 space-y-4">
                    <h2 className="font-sans text-base font-bold text-plum-900">{t('بيانات التوصيل')}</h2>
                    <Field label={t('الاسم بالكامل')} error={errors.name}>
                        <input data-error={!!errors.name} className={inputCls(errors.name)} value={data.name} onChange={(e) => setData('name', e.target.value)} autoComplete="name" placeholder={t('مثال: سارة أحمد')} />
                    </Field>
                    <Field label={t('رقم الموبايل')} error={errors.phone} hint={t('هنكلمك عليه نأكد الطلب')}>
                        <input
                            data-error={!!errors.phone}
                            className={cn(inputCls(errors.phone), 'text-start')}
                            dir="ltr"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            placeholder="01xxxxxxxxx"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                        />
                    </Field>
                    <Field label={t('رقم موبايل تاني')} optional error={errors.phone_alt}>
                        <input
                            data-error={!!errors.phone_alt}
                            className={cn(inputCls(errors.phone_alt), 'text-start')}
                            dir="ltr"
                            type="tel"
                            inputMode="tel"
                            placeholder="01xxxxxxxxx"
                            value={data.phone_alt}
                            onChange={(e) => setData('phone_alt', e.target.value)}
                        />
                    </Field>
                    <Field label={t('المحافظة')} error={errors.governorate_id}>
                        <select
                            data-error={!!errors.governorate_id}
                            className={cn(inputCls(errors.governorate_id), 'appearance-none bg-[length:14px] rtl:bg-[left_1rem_center] ltr:bg-[right_1rem_center] bg-no-repeat')}
                            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234A1F52' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
                            value={data.governorate_id}
                            onChange={(e) => setData('governorate_id', e.target.value ? Number(e.target.value) : '')}
                        >
                            <option value="">{t('اختاري المحافظة')}</option>
                            {governorates.map((g) => (
                                <option key={g.id} value={g.id}>
                                    {t(':name — شحن :fee', { name: g.name, fee: money(g.shipping_fee) })}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label={t('العنوان بالتفصيل')} error={errors.address}>
                        <textarea
                            data-error={!!errors.address}
                            rows={3}
                            className={cn(inputCls(errors.address), 'h-auto resize-none leading-relaxed')}
                            value={data.address}
                            onChange={(e) => setData('address', e.target.value)}
                            autoComplete="street-address"
                            placeholder={t('المنطقة، الشارع، رقم العمارة والدور، وعلامة مميزة')}
                        />
                    </Field>
                    <Field label={t('ملاحظات')} optional error={errors.notes}>
                        <input className={inputCls(errors.notes)} value={data.notes} onChange={(e) => setData('notes', e.target.value)} placeholder={t('مثلاً: ميعاد مناسب للتوصيل')} />
                    </Field>
                    {/* honeypot */}
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" value={data.website} onChange={(e) => setData('website', e.target.value)} aria-hidden />
                </section>

                {/* Payment */}
                <section className="mt-6">
                    <h2 className="mb-3 font-sans text-base font-bold text-plum-900">{t('طريقة الدفع')}</h2>
                    <div className="grid gap-3">
                        {[
                            { key: 'cod' as const, icon: Banknote, title: 'الدفع عند الاستلام', d: 'تدفعي للمندوب لما الأوردر يوصلك' },
                            ...(hasDeposit ? [{ key: 'deposit' as const, icon: Smartphone, title: store.deposit.amount > 0 ? t('عربون :amount', { amount: money(store.deposit.amount) }) : 'دفع عربون', d: store.deposit.option }] : []),
                        ].map(({ key, icon: Icon, title, d }) => (
                            <button
                                type="button"
                                key={key}
                                onClick={() => setData('payment_method', key)}
                                aria-pressed={data.payment_method === key}
                                className={cn(
                                    'bg-card flex items-center gap-3 rounded-2xl p-4 text-start ring-1 transition',
                                    data.payment_method === key ? 'ring-plum-700 bg-plum-50 ring-2' : 'ring-black/10',
                                )}
                            >
                                <span className={cn('grid size-11 shrink-0 place-items-center rounded-full', data.payment_method === key ? 'bg-plum-700 text-white' : 'bg-plum-100 text-plum-700')}>
                                    <Icon className="size-5" />
                                </span>
                                <span>
                                    <span className="block font-semibold text-plum-900">{t(title)}</span>
                                    <span className="text-muted-foreground block text-sm">{t(d)}</span>
                                </span>
                            </button>
                        ))}
                    </div>

                    {data.payment_method === 'deposit' && (
                        <div className="bg-gold-100/60 mt-3 space-y-3 rounded-2xl p-4">
                            <p className="text-sm text-plum-900">{store.deposit.note}</p>
                            {[
                                { label: t('إنستاباي'), value: payment.instapay },
                                { label: t('فودافون كاش'), value: payment.vodafone_cash },
                            ]
                                .filter((p) => p.value)
                                .map((p) => (
                                    <button
                                        type="button"
                                        key={p.label}
                                        onClick={() => navigator.clipboard?.writeText(p.value!)}
                                        className="bg-card flex w-full items-center justify-between rounded-xl px-4 py-3 ring-1 ring-black/5"
                                    >
                                        <span className="text-sm font-semibold text-plum-900">{p.label}</span>
                                        <span className="flex items-center gap-2 font-semibold tabular-nums" dir="ltr">
                                            {p.value} <Copy className="size-4 text-plum-500" />
                                        </span>
                                    </button>
                                ))}
                            <label
                                data-error={!!errors.deposit_receipt}
                                className={cn(
                                    'bg-card flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed p-4',
                                    errors.deposit_receipt ? 'border-destructive' : 'border-plum-300',
                                )}
                            >
                                <ImageUp className="size-6 shrink-0 text-plum-600" />
                                <span className="truncate text-sm font-medium text-plum-900">{data.deposit_receipt ? data.deposit_receipt.name : t('ارفعي صورة إيصال التحويل')}</span>
                                <input type="file" accept="image/*" className="sr-only" onChange={(e) => setData('deposit_receipt', e.target.files?.[0] ?? null)} />
                            </label>
                            {errors.deposit_receipt && <p className="text-sm text-destructive">{errors.deposit_receipt}</p>}
                        </div>
                    )}
                </section>

                {/* Summary */}
                <section className="bg-card mt-6 space-y-2 rounded-3xl p-5 ring-1 ring-black/5">
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{t('المنتجات')}</span>
                        <span className="font-semibold">{money(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{gov ? t('الشحن (:gov)', { gov: gov.name }) : t('الشحن')}</span>
                        <span className="font-semibold">{gov ? money(gov.shipping_fee) : t('اختاري المحافظة')}</span>
                    </div>
                    <div className="flex justify-between border-t border-black/5 pt-3 text-lg">
                        <span className="font-bold text-plum-900">{t('الإجمالي')}</span>
                        <span className="font-bold text-plum-700">{money(total)}</span>
                    </div>
                </section>

                {/* Sticky submit */}
                <div className="bg-background/95 pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-black/5 px-4 pt-3 backdrop-blur-md">
                    <div className="mx-auto max-w-2xl">
                        <button
                            type="submit"
                            disabled={processing || loading || items.every((i) => !i.v.available)}
                            className="bg-plum-700 flex w-full items-center justify-center gap-2 rounded-full py-4 text-[17px] font-semibold text-white shadow-lg shadow-plum-900/20 transition active:scale-[0.98] disabled:opacity-50"
                        >
                            {processing ? <Loader2 className="size-5 animate-spin" /> : null}
                            {t('تأكيد الطلب · :total', { total: money(total) })}
                        </button>
                    </div>
                </div>
            </form>
        </StoreLayout>
    );
}
