import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { HomeProps, PaletteColor, PickerProduct } from '@/themes/types';
import { ChevronDown, ChevronUp, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { Field } from '../types';
import { selectCls, Wrap } from './shared';

/* Pickers for the products / colours of the store. Values are ids (products: product id, colours: variant id);
   the editor shows names + thumbnails, the storefront resolves ids against the live catalog (inactive items vanish). */

export const asIds = (v: unknown): number[] => (Array.isArray(v) ? v.map(Number).filter((n) => Number.isFinite(n)) : []);

/** Products the editor can pick: the staff-only picker list, else the cards the page already has (no codes). */
function pickable(data: HomeProps): PickerProduct[] {
    return data.picker?.products ?? data.products.map((p) => ({ id: p.id, slug: p.slug, name: p.name, code: null, image: p.image, colors: [] }));
}

/** Search-friendly text: lower-case, no diacritics, unified alef / yaa / taa marbuta. */
const norm = (s: string) =>
    s
        .toLowerCase()
        .replace(/[ً-ْـ]/g, '')
        .replace(/[إأآ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .trim();

function Thumb({ src, hex }: { src?: string | null; hex?: string | null }) {
    return (
        <span className="bg-muted relative block size-11 shrink-0 overflow-hidden rounded-md border">
            {src ? <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" /> : hex ? <span className="block h-full w-full" style={{ backgroundColor: hex }} /> : null}
        </span>
    );
}

/** Ordered rows with move up / down / remove, shared by both multi pickers. */
function PickedRows<T>({ ids, rows, onChange, render }: { ids: number[]; rows: (T | undefined)[]; onChange: (ids: number[]) => void; render: (row: T | undefined) => React.ReactNode }) {
    const move = (i: number, d: -1 | 1) => {
        const next = [...ids];
        [next[i], next[i + d]] = [next[i + d], next[i]];
        onChange(next);
    };
    return (
        <ul className="grid gap-2">
            {ids.map((id, i) => (
                <li key={id} className="flex items-center gap-1 rounded-lg border ps-2">
                    <span className="flex min-h-14 min-w-0 flex-1 items-center gap-2.5 py-1.5">{render(rows[i])}</span>
                    <Button type="button" variant="ghost" size="icon" className="size-9" disabled={i === 0} onClick={() => move(i, -1)} aria-label="لفوق">
                        <ChevronUp />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="size-9" disabled={i === ids.length - 1} onClick={() => move(i, 1)} aria-label="لتحت">
                        <ChevronDown />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="text-destructive size-9" onClick={() => onChange(ids.filter((x) => x !== id))} aria-label="شيل">
                        <Trash2 />
                    </Button>
                </li>
            ))}
        </ul>
    );
}

function PickerShell({ field, count, max, children }: { field: Field; count: number; max?: number; children: React.ReactNode }) {
    return (
        <div className="grid gap-2">
            <div className="flex items-center justify-between">
                <Label className="text-[13px]">{field.label}</Label>
                <span className="text-muted-foreground text-xs">
                    {count}
                    {max ? ` / ${max}` : ''}
                </span>
            </div>
            {field.hint && <p className="text-muted-foreground -mt-1 text-xs leading-relaxed">{field.hint}</p>}
            {children}
        </div>
    );
}

/** A button that opens a searchable list; tapping a row adds it (the panel stays open for more). */
function AddPanel({ label, disabled, placeholder, children }: { label: string; disabled: boolean; placeholder: string; children: (q: string) => React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState('');
    if (!open)
        return (
            <Button type="button" variant="outline" size="sm" className="h-10 border-dashed" disabled={disabled} onClick={() => setOpen(true)}>
                <Plus /> {label}
            </Button>
        );
    return (
        <div className="grid gap-2 rounded-lg border border-dashed p-2">
            <div className="flex items-center gap-2">
                <div className="relative flex-1">
                    <Search className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" />
                    <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} className="h-11 ps-9" />
                </div>
                <Button type="button" variant="ghost" size="sm" className="h-11" onClick={() => setOpen(false)}>
                    تمّ
                </Button>
            </div>
            <div className="grid max-h-72 gap-1 overflow-y-auto">{children(norm(q))}</div>
        </div>
    );
}

const rowCls = 'hover:bg-muted flex min-h-14 items-center gap-2.5 rounded-md px-2 py-1.5 text-start disabled:opacity-50';

function Empty({ children }: { children: string }) {
    return <p className="text-muted-foreground p-3 text-center text-xs">{children}</p>;
}

export function ProductsPicker({ field, value, onChange, data }: { field: Field & { kind: 'products' }; value: number[]; onChange: (v: number[]) => void; data: HomeProps }) {
    const all = pickable(data);
    const byId = new Map(all.map((p) => [p.id, p]));
    const atMax = field.max !== undefined && value.length >= field.max;
    const label = (p: PickerProduct) => (
        <span className="min-w-0 flex-1">
            <span className="block truncate text-sm">{p.name}</span>
            {p.code && (
                <span className="text-muted-foreground block text-xs" dir="ltr">
                    {p.code}
                </span>
            )}
        </span>
    );
    return (
        <PickerShell field={field} count={value.length} max={field.max}>
            <PickedRows
                ids={value}
                rows={value.map((id) => byId.get(id))}
                onChange={onChange}
                render={(p) =>
                    p ? (
                        <>
                            <Thumb src={p.image} />
                            {label(p)}
                        </>
                    ) : (
                        <span className="text-destructive text-sm">منتج مش متاح (اتحذف أو اتقفل) — شيليه</span>
                    )
                }
            />
            <AddPanel label="إضافة منتج" disabled={atMax} placeholder="ابحثي بالاسم أو الكود">
                {(q) => {
                    const rows = all.filter((p) => !value.includes(p.id) && (!q || norm(p.name).includes(q) || norm(p.code ?? '').includes(q)));
                    if (rows.length === 0) return <Empty>مفيش منتجات مطابقة</Empty>;
                    return rows.map((p) => (
                        <button type="button" key={p.id} disabled={atMax} onClick={() => onChange([...value, p.id])} className={rowCls}>
                            <Thumb src={p.image} />
                            {label(p)}
                            <Plus className="text-plum-700 size-4 shrink-0" />
                        </button>
                    ));
                }}
            </AddPanel>
        </PickerShell>
    );
}

export function ColorsPicker({ field, value, onChange, data }: { field: Field & { kind: 'colors' }; value: number[]; onChange: (v: number[]) => void; data: HomeProps }) {
    const all: PaletteColor[] = data.paletteAll ?? data.palette;
    const byId = new Map(all.map((c) => [c.variant, c]));
    const atMax = field.max !== undefined && value.length >= field.max;
    const label = (c: PaletteColor) => (
        <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 truncate text-sm">
                {c.hex && <span className="size-3 shrink-0 rounded-full ring-1 ring-black/15" style={{ backgroundColor: c.hex }} />}
                {c.color}
            </span>
            {c.product_name && <span className="text-muted-foreground block truncate text-xs">{c.product_name}</span>}
        </span>
    );
    return (
        <PickerShell field={field} count={value.length} max={field.max}>
            <PickedRows
                ids={value}
                rows={value.map((id) => byId.get(id))}
                onChange={onChange}
                render={(c) =>
                    c ? (
                        <>
                            <Thumb src={c.image} hex={c.hex} />
                            {label(c)}
                        </>
                    ) : (
                        <span className="text-destructive text-sm">لون مش متاح (اتحذف أو اتقفل) — شيليه</span>
                    )
                }
            />
            <AddPanel label="إضافة لون" disabled={atMax} placeholder="ابحثي باسم اللون أو المنتج">
                {(q) => {
                    const rows = all.filter((c) => !value.includes(c.variant) && (!q || norm(c.color).includes(q) || norm(c.product_name ?? '').includes(q)));
                    if (rows.length === 0) return <Empty>مفيش ألوان مطابقة</Empty>;
                    return rows.map((c) => (
                        <button type="button" key={c.variant} disabled={atMax} onClick={() => onChange([...value, c.variant])} className={rowCls}>
                            <Thumb src={c.image} hex={c.hex} />
                            {label(c)}
                            <Plus className="text-plum-700 size-4 shrink-0" />
                        </button>
                    ));
                }}
            </AddPanel>
        </PickerShell>
    );
}

/** One product (value = slug). A saved slug that no longer exists stays selectable so nothing is silently lost. */
export function ProductSelect({ id, field, value, onChange, data }: { id: string; field: Field; value: string; onChange: (v: string) => void; data: HomeProps }) {
    const all = pickable(data);
    const known = !value || all.some((p) => p.slug === value);
    return (
        <Wrap id={id} label={field.label} hint={field.hint}>
            <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cn(selectCls)}>
                <option value="">— اختاري المنتج —</option>
                {!known && <option value={value}>{value} (مش موجود دلوقتي)</option>}
                {all.map((p) => (
                    <option key={p.id} value={p.slug}>
                        {p.name}
                        {p.code ? ` — ${p.code}` : ''}
                    </option>
                ))}
            </select>
        </Wrap>
    );
}

/** A colour (by name) of the product chosen in a sibling field. */
export function ProductColorSelect({ id, field, value, product, onChange, data }: { id: string; field: Field; value: string; product: string; onChange: (v: string) => void; data: HomeProps }) {
    const colors = pickable(data).find((p) => p.slug === product)?.colors ?? [];
    const known = !value || colors.some((c) => c.name === value);
    return (
        <Wrap id={id} label={field.label} hint={field.hint}>
            <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectCls}>
                <option value="">— من غير لون محدد —</option>
                {!known && <option value={value}>{value}</option>}
                {colors.map((c) => (
                    <option key={c.id} value={c.name}>
                        {c.name}
                    </option>
                ))}
            </select>
        </Wrap>
    );
}
