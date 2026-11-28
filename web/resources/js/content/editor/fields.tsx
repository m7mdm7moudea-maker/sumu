import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { HomeProps } from '@/themes/types';
import { ChevronDown, ChevronUp, ImagePlus, Languages, Loader2, Plus, Trash2, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import type { Bi, Field } from '../types';
import { uploadImage } from './image-upload';
import { asIds, ColorsPicker, ProductColorSelect, ProductSelect, ProductsPicker } from './pickers';
import { selectCls, Wrap } from './shared';

type Values = Record<string, unknown>;

const areaCls = 'border-input bg-background focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm leading-relaxed focus-visible:ring-2 focus-visible:outline-hidden';

/** Renders the editor form for a section (or a list item): one control per field. */
export function Fields({ fields, values, onChange, data }: { fields: Field[]; values: Values; onChange: (v: Values) => void; data: HomeProps }) {
    return (
        <div className="grid gap-4">
            {fields.filter((f) => !f.showIf || (typeof f.showIf.value === 'boolean' ? !!values[f.showIf.key] === f.showIf.value : values[f.showIf.key] === f.showIf.value)).map((f) => (
                <FieldControl key={f.key} field={f} value={values[f.key]} siblings={values} onChange={(v) => onChange({ ...values, [f.key]: v })} data={data} />
            ))}
        </div>
    );
}

function FieldControl({ field: f, value, siblings, onChange, data }: { field: Field; value: unknown; siblings: Values; onChange: (v: unknown) => void; data: HomeProps }) {
    const id = useId();
    switch (f.kind) {
        case 'text':
        case 'textarea':
            return <BiInput id={id} field={f} value={(value as Bi) ?? { ar: '' }} onChange={onChange} multiline={f.kind === 'textarea'} />;
        case 'plain':
            return (
                <Wrap id={id} label={f.label} hint={f.hint}>
                    <Input id={id} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} className="h-11" />
                </Wrap>
            );
        case 'number':
            return (
                <Wrap id={id} label={f.label} hint={f.hint}>
                    <Input id={id} type="number" inputMode="numeric" min={f.min} max={f.max} value={(value as number) ?? 0} onChange={(e) => onChange(Math.max(f.min ?? -Infinity, Math.min(f.max ?? Infinity, Number(e.target.value) || 0)))} className="h-11" dir="ltr" />
                </Wrap>
            );
        case 'date':
            return (
                <Wrap id={id} label={f.label} hint={f.hint}>
                    <Input id={id} type="date" value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} className="h-11" dir="ltr" />
                </Wrap>
            );
        case 'toggle':
            return (
                <label className="flex min-h-11 items-center justify-between gap-3 rounded-lg border px-3 py-2">
                    <span className="text-[13px] font-medium">{f.label}</span>
                    <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="accent-plum-700 size-5" />
                </label>
            );
        case 'select':
            return (
                <Wrap id={id} label={f.label} hint={f.hint}>
                    <select id={id} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} className={selectCls}>
                        {f.options.map((o) => (
                            <option key={o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </select>
                </Wrap>
            );
        case 'category':
            return (
                <Wrap id={id} label={f.label} hint={f.hint}>
                    <select id={id} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} className={selectCls}>
                        <option value="">— اختاري —</option>
                        {data.categories.map((c) => (
                            <option key={c.slug} value={c.slug}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                </Wrap>
            );
        case 'product':
            return <ProductSelect id={id} field={f} value={(value as string) ?? ''} onChange={onChange} data={data} />;
        case 'products':
            return <ProductsPicker field={f} value={asIds(value)} onChange={onChange} data={data} />;
        case 'productColor':
            return <ProductColorSelect id={id} field={f} value={(value as string) ?? ''} product={(siblings[f.productKey] as string) ?? ''} onChange={onChange} data={data} />;
        case 'colors':
            return <ColorsPicker field={f} value={asIds(value)} onChange={onChange} data={data} />;
        case 'link':
            return <LinkInput id={id} field={f} value={(value as string) ?? ''} onChange={onChange} data={data} />;
        case 'image':
            return <ImageInput field={f} value={(value as string) ?? ''} onChange={onChange} />;
        case 'list':
            return <ListInput field={f} value={(value as Values[]) ?? []} onChange={onChange} data={data} />;
    }
}

function BiInput({ id, field, value, onChange, multiline }: { id: string; field: Field; value: Bi; onChange: (v: Bi) => void; multiline: boolean }) {
    const { t } = useI18n();
    const [showEn, setShowEn] = useState(!!value.en);
    const auto = t(value.ar);
    const enPlaceholder = auto !== value.ar ? auto : 'English text';
    return (
        <Wrap id={id} label={field.label} hint={field.hint}>
            {multiline ? (
                <textarea id={id} rows={3} value={value.ar} onChange={(e) => onChange({ ...value, ar: e.target.value })} className={areaCls} />
            ) : (
                <Input id={id} value={value.ar} onChange={(e) => onChange({ ...value, ar: e.target.value })} className="h-11" />
            )}
            {showEn ? (
                multiline ? (
                    <textarea dir="ltr" rows={3} value={value.en ?? ''} placeholder={enPlaceholder} onChange={(e) => onChange({ ...value, en: e.target.value })} className={areaCls} aria-label={`${field.label} (English)`} />
                ) : (
                    <Input dir="ltr" value={value.en ?? ''} placeholder={enPlaceholder} onChange={(e) => onChange({ ...value, en: e.target.value })} className="h-11" aria-label={`${field.label} (English)`} />
                )
            ) : (
                <button type="button" onClick={() => setShowEn(true)} className="text-plum-700 inline-flex w-fit items-center gap-1 text-xs font-medium hover:underline">
                    <Languages className="size-3.5" /> النسخة الإنجليزي (اختياري)
                </button>
            )}
        </Wrap>
    );
}

function LinkInput({ id, field, value, onChange, data }: { id: string; field: Field; value: string; onChange: (v: string) => void; data: HomeProps }) {
    const presets: [string, string][] = [
        ['', '— روابط جاهزة —'],
        ['/', 'الصفحة الرئيسية'],
        ['#shop', 'المنتجات في نفس الصفحة'],
        [route('offers', {}, false), 'العروض'],
        ...data.categories.map((c): [string, string] => [route('category', c.slug, false), `قسم: ${c.name}`]),
        ...data.products.map((p): [string, string] => [route('product', p.slug, false), `منتج: ${p.name}`]),
    ];
    return (
        <Wrap id={id} label={field.label} hint={field.hint ?? 'رابط من الموقع (/offers) أو لينك كامل يبدأ بـ https://'}>
            <div className="grid gap-2">
                <Input id={id} dir="ltr" value={value} onChange={(e) => onChange(e.target.value)} placeholder="/offers" className="h-11" />
                <select value="" onChange={(e) => e.target.value && onChange(e.target.value)} className={selectCls} aria-label="اختاري رابط جاهز">
                    {presets.map(([v, l]) => (
                        <option key={v + l} value={v}>
                            {l}
                        </option>
                    ))}
                </select>
            </div>
        </Wrap>
    );
}

function ImageInput({ field, value, onChange }: { field: Field & { kind: 'image' }; value: string; onChange: (v: string) => void }) {
    const input = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const pick = async (file?: File) => {
        if (!file) return;
        setError(null);
        try {
            onChange(await uploadImage(file, setBusy));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'الرفع ما نجحش.');
        } finally {
            setBusy(null);
            if (input.current) input.current.value = '';
        }
    };

    return (
        <Wrap label={field.label} hint={field.hint}>
            <div className="flex items-center gap-3">
                <div className="bg-muted relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg border" style={{ aspectRatio: field.aspect }}>
                    {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="text-muted-foreground size-6" />}
                    {busy && (
                        <span className="absolute inset-0 grid place-items-center bg-black/40">
                            <Loader2 className="size-5 animate-spin text-white" />
                        </span>
                    )}
                </div>
                <div className="grid gap-2">
                    <input ref={input} type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} aria-label={field.label} />
                    <Button type="button" variant="outline" size="sm" className="h-10" disabled={!!busy} onClick={() => input.current?.click()}>
                        <ImagePlus /> {busy ?? (value ? 'تغيير الصورة' : 'رفع صورة')}
                    </Button>
                    {value && !busy && (
                        <Button type="button" variant="ghost" size="sm" className="text-muted-foreground h-8 justify-start" onClick={() => onChange('')}>
                            <X /> شيل الصورة
                        </Button>
                    )}
                </div>
            </div>
            {error && <p className="text-destructive text-xs">{error}</p>}
        </Wrap>
    );
}

function ListInput({ field, value, onChange, data }: { field: Field & { kind: 'list' }; value: Values[]; onChange: (v: Values[]) => void; data: HomeProps }) {
    const [open, setOpen] = useState<number | null>(null);
    const move = (i: number, d: -1 | 1) => {
        const next = [...value];
        [next[i], next[i + d]] = [next[i + d], next[i]];
        onChange(next);
        setOpen(open === i ? i + d : open);
    };
    const summary = (item: Values, i: number) => {
        const first = field.fields.find((f) => f.kind === 'text' || f.kind === 'plain' || f.kind === 'textarea') ?? field.fields.find((f) => f.kind === 'category' || f.kind === 'product');
        const v = first ? item[first.key] : undefined;
        const s = typeof v === 'string' ? v : (v as Bi | undefined)?.ar;
        return s?.trim() || `${field.itemLabel} ${i + 1}`;
    };
    const atMax = field.max !== undefined && value.length >= field.max;

    return (
        <div className="grid gap-2">
            <div className="flex items-center justify-between">
                <Label className="text-[13px]">{field.label}</Label>
                <span className="text-muted-foreground text-xs">
                    {value.length}
                    {field.max ? ` / ${field.max}` : ''}
                </span>
            </div>
            {field.hint && <p className="text-muted-foreground -mt-1 text-xs">{field.hint}</p>}
            <ul className="grid gap-2">
                {value.map((item, i) => (
                    <li key={i} className={cn('rounded-lg border', open === i && 'border-plum-300')}>
                        <div className="flex items-center gap-1 ps-3">
                            <button type="button" onClick={() => setOpen(open === i ? null : i)} className="min-h-11 min-w-0 flex-1 truncate text-start text-sm" aria-expanded={open === i}>
                                {summary(item, i)}
                            </button>
                            <Button type="button" variant="ghost" size="icon" className="size-9" disabled={i === 0} onClick={() => move(i, -1)} aria-label="لفوق">
                                <ChevronUp />
                            </Button>
                            <Button type="button" variant="ghost" size="icon" className="size-9" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="لتحت">
                                <ChevronDown />
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="text-destructive size-9"
                                onClick={() => {
                                    onChange(value.filter((_, j) => j !== i));
                                    setOpen(null);
                                }}
                                aria-label={`حذف ${field.itemLabel}`}
                            >
                                <Trash2 />
                            </Button>
                        </div>
                        {open === i && (
                            <div className="border-t p-3">
                                <Fields fields={field.fields} values={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} data={data} />
                            </div>
                        )}
                    </li>
                ))}
            </ul>
            <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-10 border-dashed"
                disabled={atMax}
                onClick={() => {
                    onChange([...value, field.newItem()]);
                    setOpen(value.length);
                }}
            >
                <Plus /> إضافة {field.itemLabel}
            </Button>
        </div>
    );
}
