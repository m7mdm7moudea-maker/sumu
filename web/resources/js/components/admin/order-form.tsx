import { DiscountTypeToggle } from '@/components/admin/discount-type-toggle';
import { Field, nativeSelectClass } from '@/components/admin/field';
import { formGrid, FormSection, SaveBar, textareaClass } from '@/components/admin/form-kit';
import { VariantOption, VariantPicker } from '@/components/admin/order-variant-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { money } from '@/lib/admin';
import { cn } from '@/lib/utils';
import { Link, useForm } from '@inertiajs/react';
import { AlertTriangle, Minus, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';

export interface Governorate {
    id: number;
    name: string;
    shipping_fee: number;
}

export type FormLine = {
    key: string;
    id?: number;
    variant_id: number | null;
    qty: number;
    price: number;
    label?: string;
};

export type OrderFormValues = {
    name: string;
    phone: string;
    phone_alt: string;
    governorate_id: number | '';
    address: string;
    notes: string;
    payment_method: 'cod' | 'deposit';
    source: 'messenger' | 'phone';
    discount: string;
    discount_type: 'amount' | 'percent';
    discount_reason: string;
    deposit: string;
    shipping_fee: string;
    shipping_company: string;
    items: FormLine[];
};

interface LookupCustomer {
    name: string;
    phone_alt: string | null;
    governorate_id: number | null;
    address: string | null;
    notes: string | null;
    orders_count: number;
    returns_count: number;
    risky: boolean;
}

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const latin = (s: string) => s.replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
const digits = (s: string) => latin(s).replace(/\D+/g, '');
const num = (s: string) => Number(digits(s)) || 0;

let seq = 0;
export const newLine = (): FormLine => ({ key: `n${++seq}`, variant_id: null, qty: 1, price: 0 });

export function OrderForm({
    mode,
    initial,
    governorates,
    variants,
    companies = [],
    action,
    cancelHref,
}: {
    mode: 'create' | 'edit';
    initial: OrderFormValues;
    governorates: Governorate[];
    variants: VariantOption[];
    companies?: string[];
    action: { method: 'post' | 'put'; url: string };
    cancelHref: string;
}) {
    const form = useForm<OrderFormValues>(initial);
    const { data, setData, errors } = form;
    const [customer, setCustomer] = useState<LookupCustomer | null>(null);
    const lastLookup = useRef('');

    const subtotal = data.items.reduce((s, l) => s + (l.variant_id ? l.price * l.qty : 0), 0);
    // same rule as the server (SaveOrder::discountAmount): a % is rounded to whole pounds, never above the subtotal
    const discountInput = data.discount_type === 'percent' ? Math.min(num(data.discount), 100) : num(data.discount);
    const discount = Math.min(data.discount_type === 'percent' ? Math.round((subtotal * discountInput) / 100) : discountInput, subtotal);
    const shipping = num(data.shipping_fee);
    const total = subtotal - discount + shipping;
    const deposit = Math.min(num(data.deposit), total);
    const remaining = total - deposit;

    const govFee = (id: number | '') => governorates.find((g) => g.id === id)?.shipping_fee;

    // Phone → existing customer autofill (new orders only).
    useEffect(() => {
        if (mode !== 'create') return;
        const phone = digits(data.phone);
        if (phone.length < 10 || phone === lastLookup.current) {
            if (phone.length < 10) setCustomer(null);
            return;
        }
        const t = setTimeout(async () => {
            lastLookup.current = phone;
            try {
                const res = await fetch(route('admin.orders.lookup', { phone }), {
                    headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                    credentials: 'same-origin',
                });
                const json = (await res.json()) as { customer: LookupCustomer | null };
                setCustomer(json.customer);
                const c = json.customer;
                if (!c) return;
                setData((d) => ({
                    ...d,
                    name: d.name || c.name,
                    phone_alt: d.phone_alt || c.phone_alt || '',
                    address: d.address || c.address || '',
                    governorate_id: d.governorate_id || c.governorate_id || '',
                    shipping_fee: !d.governorate_id && c.governorate_id ? String(govFee(c.governorate_id) ?? d.shipping_fee) : d.shipping_fee,
                }));
            } catch {
                /* offline: the form still works without autofill */
            }
        }, 350);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data.phone, mode]);

    const setLine = (key: string, patch: Partial<FormLine>) =>
        setData(
            'items',
            data.items.map((l) => (l.key === key ? { ...l, ...patch } : l)),
        );
    const removeLine = (key: string) => setData('items', data.items.length > 1 ? data.items.filter((l) => l.key !== key) : [newLine()]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({
            ...d,
            ...(mode === 'edit' ? { source: undefined } : {}),
            items: d.items.filter((l) => l.variant_id).map((l) => ({ id: l.id, variant_id: l.variant_id, qty: l.qty })),
        }));
        form[action.method](action.url, { preserveScroll: true });
    };

    const itemsError = errors.items ?? Object.entries(errors).find(([k]) => k.startsWith('items.'))?.[1];

    return (
        <form onSubmit={submit} className={formGrid}>
            <FormSection title="العميلة">
                <Field label="رقم الموبايل" error={errors.phone}>
                    <Input
                        dir="ltr"
                        inputMode="tel"
                        autoComplete="off"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        placeholder="01012345678"
                        className="h-11 text-start"
                    />
                </Field>
                {customer && (
                    <div className={cn('rounded-lg p-3 text-sm', customer.risky ? 'bg-red-50 text-red-900' : 'bg-emerald-50 text-emerald-900')}>
                        <p className="flex items-center gap-1.5 font-medium">
                            {customer.risky && <AlertTriangle className="size-4" />}
                            عميلة موجودة: {customer.name} · {customer.orders_count.toLocaleString('ar-EG-u-nu-latn')} طلب
                            {customer.risky && ` · كتير المرتجع (${customer.returns_count})`}
                        </p>
                        {customer.notes && <p className="mt-1 text-xs">ملاحظات: {customer.notes}</p>}
                    </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                    <Field label="الاسم" error={errors.name}>
                        <Input value={data.name} onChange={(e) => setData('name', e.target.value)} className="h-11" />
                    </Field>
                    <Field label="رقم تاني (اختياري)" error={errors.phone_alt}>
                        <Input
                            dir="ltr"
                            inputMode="tel"
                            value={data.phone_alt}
                            onChange={(e) => setData('phone_alt', e.target.value)}
                            className="h-11 text-start"
                        />
                    </Field>
                </div>
                <Field label="المحافظة" error={errors.governorate_id}>
                    <select
                        value={data.governorate_id}
                        onChange={(e) => {
                            const id = e.target.value ? Number(e.target.value) : '';
                            setData((d) => ({ ...d, governorate_id: id, shipping_fee: id ? String(govFee(id) ?? d.shipping_fee) : d.shipping_fee }));
                        }}
                        className={cn(nativeSelectClass, 'h-11')}
                    >
                        <option value="">اختاري المحافظة</option>
                        {governorates.map((g) => (
                            <option key={g.id} value={g.id}>
                                {g.name}
                            </option>
                        ))}
                    </select>
                </Field>
                <Field label="العنوان" error={errors.address}>
                    <textarea value={data.address} onChange={(e) => setData('address', e.target.value)} rows={2} className={textareaClass} />
                </Field>
            </FormSection>

            <FormSection title="المنتجات">
                <ul className="grid gap-3">
                    {data.items.map((l) => (
                        <li key={l.key} className="grid gap-2 rounded-lg border p-2.5">
                            <VariantPicker
                                variants={variants}
                                value={l.variant_id}
                                fallbackLabel={l.label}
                                onChange={(v) => setLine(l.key, { variant_id: v.id, price: v.price, label: v.label })}
                            />
                            <div className="flex items-center gap-2">
                                <div className="flex items-center rounded-md border">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-9"
                                        aria-label="تقليل"
                                        onClick={() => setLine(l.key, { qty: Math.max(1, l.qty - 1) })}
                                    >
                                        <Minus />
                                    </Button>
                                    <span className="w-8 text-center text-sm tabular-nums">{l.qty}</span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-9"
                                        aria-label="زيادة"
                                        onClick={() => setLine(l.key, { qty: Math.min(999, l.qty + 1) })}
                                    >
                                        <Plus />
                                    </Button>
                                </div>
                                <span className="text-muted-foreground me-auto text-xs">{l.variant_id ? `${money(l.price)} × ${l.qty}` : ''}</span>
                                <span className="text-sm font-semibold">{l.variant_id ? money(l.price * l.qty) : ''}</span>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive size-9"
                                    aria-label="حذف"
                                    onClick={() => removeLine(l.key)}
                                >
                                    <Trash2 />
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
                {itemsError && <p className="text-destructive text-xs">{itemsError}</p>}
                <Button type="button" variant="outline" className="h-11" onClick={() => setData('items', [...data.items, newLine()])}>
                    <Plus /> إضافة منتج
                </Button>
            </FormSection>

            <FormSection title="الدفع والشحن" full>
                <div className="grid items-start gap-3 lg:grid-cols-2">
                    <div className="grid gap-2 rounded-lg border border-dashed p-3">
                        <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-medium">الخصم</span>
                            <DiscountTypeToggle value={data.discount_type} onChange={(v) => setData('discount_type', v)} />
                        </div>
                        <Field label={data.discount_type === 'percent' ? 'نسبة الخصم (من 0 لـ 100)' : 'قيمة الخصم (ج.م)'} error={errors.discount}>
                            <Input
                                inputMode="numeric"
                                value={data.discount}
                                onChange={(e) => setData('discount', digits(e.target.value))}
                                className="h-11"
                            />
                        </Field>
                        {data.discount_type === 'percent' && discountInput > 0 && (
                            <p className="text-muted-foreground -mt-1 text-xs">
                                = {money(discount)} من {money(subtotal)}
                            </p>
                        )}
                        <Field label="سبب الخصم (اختياري)" error={errors.discount_reason}>
                            <Input
                                value={data.discount_reason}
                                onChange={(e) => setData('discount_reason', e.target.value)}
                                maxLength={150}
                                placeholder="مثال: عميلة قديمة، عرض الجمعة"
                                className="h-11"
                            />
                        </Field>
                    </div>
                    <div className="grid gap-3">
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="العربون (ج.م)" error={errors.deposit}>
                                <Input
                                    inputMode="numeric"
                                    value={data.deposit}
                                    onChange={(e) => setData('deposit', digits(e.target.value))}
                                    className="h-11"
                                />
                            </Field>
                            <Field label="الشحن (ج.م)" error={errors.shipping_fee}>
                                <Input
                                    inputMode="numeric"
                                    value={data.shipping_fee}
                                    onChange={(e) => setData('shipping_fee', digits(e.target.value))}
                                    className="h-11"
                                />
                            </Field>
                            <Field label="طريقة الدفع" error={errors.payment_method}>
                                <select
                                    value={data.payment_method}
                                    onChange={(e) => setData('payment_method', e.target.value as 'cod' | 'deposit')}
                                    className={cn(nativeSelectClass, 'h-11')}
                                >
                                    <option value="cod">الدفع عند الاستلام</option>
                                    <option value="deposit">عربون (تحويل)</option>
                                </select>
                            </Field>
                        </div>
                        {mode === 'create' && (
                            <Field label="المصدر" error={errors.source}>
                                <select
                                    value={data.source}
                                    onChange={(e) => setData('source', e.target.value as 'messenger' | 'phone')}
                                    className={cn(nativeSelectClass, 'h-11')}
                                >
                                    <option value="messenger">ماسنجر</option>
                                    <option value="phone">تليفون</option>
                                </select>
                            </Field>
                        )}
                        {mode === 'edit' && (
                            <Field label="شركة الشحن" error={errors.shipping_company}>
                                <Input
                                    list="shipping-companies"
                                    value={data.shipping_company}
                                    onChange={(e) => setData('shipping_company', e.target.value)}
                                    className="h-11"
                                />
                                <datalist id="shipping-companies">
                                    {companies.map((c) => (
                                        <option key={c} value={c} />
                                    ))}
                                </datalist>
                            </Field>
                        )}
                        <Field label="ملاحظات" error={errors.notes}>
                            <Input value={data.notes} onChange={(e) => setData('notes', e.target.value)} maxLength={500} className="h-11" />
                        </Field>
                    </div>
                </div>
            </FormSection>

            <SaveBar
                processing={form.processing}
                label={mode === 'create' ? 'حفظ الطلب' : 'حفظ التعديلات'}
                dirty={form.isDirty}
                summary={
                    <>
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-muted-foreground">
                                المجموع {money(subtotal)}
                                {discount > 0 && ` − ${money(discount)}`} + شحن {money(shipping)}
                            </span>
                            <span className="font-bold">{money(total)}</span>
                        </div>
                        {deposit > 0 && (
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-muted-foreground">عربون {money(deposit)} · المطلوب عند الاستلام</span>
                                <span className="font-bold">{money(remaining)}</span>
                            </div>
                        )}
                    </>
                }
                secondary={
                    <Button asChild type="button" variant="outline" className="h-12">
                        <Link href={cancelHref}>إلغاء</Link>
                    </Button>
                }
            />
        </form>
    );
}
