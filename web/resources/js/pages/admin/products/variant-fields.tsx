import { Field } from '@/components/admin/field';
import { Input } from '@/components/ui/input';

/** The colour fields shared by the product create / edit pages (the page frame comes from components/admin/form-kit). */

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

/** Colour name (+ English) with its swatch, then price, cost (owner only) and stock. `errors` is keyed by bare field name. */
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
    const hex = /^#[0-9a-f]{6}$/i.test(value.color_hex) ? value.color_hex : '#cccccc';
    return (
        <>
            <div className="grid grid-cols-[auto_1fr_1fr] items-end gap-2">
                <Field label="اللون" error={errors.color_hex}>
                    <input
                        type="color"
                        value={hex}
                        onChange={(e) => onChange({ color_hex: e.target.value })}
                        className="h-11 w-12 cursor-pointer rounded-md border p-1"
                        aria-label="اختيار درجة اللون"
                        title={hex}
                    />
                </Field>
                <Field label="الاسم" error={errors.color}>
                    <Input value={value.color} onChange={(e) => onChange({ color: e.target.value })} placeholder="كحلي" className="h-11" />
                </Field>
                <Field label="بالإنجليزي" error={errors.color_en}>
                    <Input dir="ltr" value={value.color_en} onChange={(e) => onChange({ color_en: e.target.value })} placeholder="Navy" className="h-11" />
                </Field>
            </div>
            <div className={`grid gap-2 ${canSeeCost ? 'grid-cols-3' : 'grid-cols-2'}`}>
                <Field label="السعر" error={errors.price}>
                    <Input type="number" inputMode="numeric" min={0} value={value.price} placeholder={pricePlaceholder || 'سعر المنتج'} onChange={(e) => onChange({ price: e.target.value })} className="h-11" />
                </Field>
                {canSeeCost && (
                    <Field label="التكلفة" error={errors.cost}>
                        <Input type="number" inputMode="numeric" min={0} value={value.cost} onChange={(e) => onChange({ cost: e.target.value })} className="h-11" />
                    </Field>
                )}
                <Field label="المخزون" error={errors.stock}>
                    <Input type="number" inputMode="numeric" min={0} value={value.stock} placeholder="مفتوح" onChange={(e) => onChange({ stock: e.target.value })} className="h-11" />
                </Field>
            </div>
        </>
    );
}
