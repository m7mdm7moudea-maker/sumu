export const money = (n: number) => `${n.toLocaleString('ar-EG-u-nu-latn')} ج.م`;

export const cairoDate = (iso: string) =>
    new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(
        new Date(iso),
    );

export const waLink = (phone: string) => `https://wa.me/2${phone.replace(/\D/g, '').replace(/^0/, '')}`;

export const STATUS_STYLES: Record<string, string> = {
    new: 'bg-amber-100 text-amber-900',
    contacted: 'bg-sky-100 text-sky-900',
    confirmed: 'bg-emerald-100 text-emerald-900',
    cancelled: 'bg-neutral-200 text-neutral-700',
    shipped: 'bg-indigo-100 text-indigo-900',
    delivered: 'bg-green-100 text-green-900',
    returned: 'bg-red-100 text-red-900',
    collected: 'bg-teal-100 text-teal-900',
    return_received: 'bg-rose-100 text-rose-900',
};
