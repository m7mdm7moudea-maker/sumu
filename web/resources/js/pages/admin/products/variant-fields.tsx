import { Field } from '@/components/admin/field';
import { Input } from '@/components/ui/input';

/** Shared form pieces for the product create / edit pages. */

export const Check = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <label className="flex min-h-10 items-center gap-2 text-sm">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-plum-700 size-5" />
        {label}
    </label>
);

export const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section className="bg-card rounded-xl border p-4 shadow-xs">
        <h2 className="mb-3 font-semibold">{title}</h2>
        {children}
    </section>
);

export const s = (v: number | null | undefined) => (v === null || v === undefined ? '' : String(v));

export type VariantDraft = {
    color: string;
    color_en: string;
    color_hex: string;
    price: string;
    cost: string;
    stock: string;
    is_active: boolean;
};

export const emptyVariant = (price = ''): VariantDraft => ({ color: '', color_en: '', color_hex: '#cccccc', price, cost: '', stock: '', is_active: true });

export const textareaClass =
    'border-input bg-background focus-visible:ring-ring w-full rounded-md border p-3 text-sm focus-visible:ring-2 focus-visible:outline-hidden';

/** Colour name (+ English), picker, price, cost (owner only) and stock. `errors` is keyed by bare field name. */
export function VariantFields({
    value,
    onChange,
    errors = {},
    canSeeCost,
    pricePlaceholder,
}: {
    value: VariantDraft;
    onChange: (patch: Partial<VariantDraft>) => void;
    errors?: Record<string, string | undefined>;
    canSeeCost: boolean;
    pricePlaceholder?: string;
}) {
    return (
        <>
            <div className="grid grid-cols-2 gap-3">
                <Field label="اللون" error={errors.color}>
                    <Input value={value.color} onChange={(e) => onChange({ color: e.target.value })} className="h-11" />
                </Field>
                <Field label="اللون بالإنجليزي" error={errors.color_en}>
                    <Input dir="ltr" value={value.color_en} onChange={(e) => onChange({ color_en: e.target.value })} className="h-11" />
                </Field>
            </div>
            <Field label="كود اللون" error={errors.color_hex}>
                <div className="flex items-center gap-2">
                    <input
                        type="color"
                        value={/^#[0-9a-f]{6}$/i.test(value.color_hex) ? value.color_hex : '#cccccc'}
                        onChange={(e) => onChange({ color_hex: e.target.value })}
                        className="h-11 w-12 rounded-md border"
                        aria-label="اختيار اللون"
                    />
                    <Input dir="ltr" value={value.color_hex} onChange={(e) => onChange({ color_hex: e.target.value })} placeholder="#RRGGBB" className="h-11 w-28" />
                </div>
            </Field>
            <div className={`grid gap-3 ${canSeeCost ? 'grid-cols-3' : 'grid-cols-2'}`}>
                <Field label="السعر" error={errors.price}>
                    <Input type="number" inputMode="numeric" min={0} value={value.price} placeholder={pricePlaceholder} onChange={(e) => onChange({ price: e.target.value })} className="h-11" />
                </Field>
                {canSeeCost && (
                    <Field label="التكلفة" error={errors.cost}>
                        <Input type="number" inputMode="numeric" min={0} value={value.cost} onChange={(e) => onChange({ cost: e.target.value })} className="h-11" />
                    </Field>
                )}
                <Field label="المخزون" error={errors.stock}>
                    <Input type="number" inputMode="numeric" min={0} value={value.stock} placeholder="غير محدد" onChange={(e) => onChange({ stock: e.target.value })} className="h-11" />
                </Field>
            </div>
        </>
    );
}
