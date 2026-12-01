import { Field, nativeSelectClass } from '@/components/admin/field';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

// a type (not an interface) so it satisfies Inertia's FormDataType index signature
export type ContactDraft = {
    name: string;
    phone: string;
    phone_alt: string;
    governorate_id: number | '';
    address: string;
};

/** Name, numbers, governorate and address — shared by "new customer" and "edit customer". Two columns from md. */
export function ContactFields({
    data,
    setData,
    errors,
    governorates,
    autoFocus = false,
}: {
    data: ContactDraft;
    setData: <K extends keyof ContactDraft>(key: K, value: ContactDraft[K]) => void;
    errors: Partial<Record<keyof ContactDraft, string>>;
    governorates: { id: number; name: string }[];
    autoFocus?: boolean;
}) {
    return (
        <div className="grid gap-3 md:grid-cols-2">
            <Field label="الاسم" error={errors.name}>
                <Input
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    maxLength={80}
                    autoComplete="off"
                    autoFocus={autoFocus}
                    className="h-11"
                />
            </Field>
            <div className="grid grid-cols-2 gap-3">
                <Field label="الموبايل" error={errors.phone}>
                    <Input
                        dir="ltr"
                        type="tel"
                        inputMode="tel"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        placeholder="01012345678"
                        className="h-11 text-start"
                    />
                </Field>
                <Field label="رقم تاني (اختياري)" error={errors.phone_alt}>
                    <Input
                        dir="ltr"
                        type="tel"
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
                    onChange={(e) => setData('governorate_id', e.target.value ? Number(e.target.value) : '')}
                    className={cn(nativeSelectClass, 'h-11')}
                >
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
        </div>
    );
}
