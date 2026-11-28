import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { money } from '@/lib/admin';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';

export interface VariantOption {
    id: number;
    label: string;
    sku: string;
    price: number;
    stock: number | null;
}

/** Searchable product + colour picker (bottom-sheet-like dialog, friendly on phones). */
export function VariantPicker({ variants, value, fallbackLabel, onChange }: { variants: VariantOption[]; value: number | null; fallbackLabel?: string; onChange: (v: VariantOption) => void }) {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState('');
    const current = variants.find((v) => v.id === value);

    const list = useMemo(() => {
        const needle = q.trim().toLowerCase();
        return needle ? variants.filter((v) => `${v.label} ${v.sku}`.toLowerCase().includes(needle)) : variants;
    }, [q, variants]);

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="border-input bg-background flex h-10 w-full items-center justify-between gap-2 rounded-md border px-3 text-start text-sm"
            >
                <span className={cn('truncate', !current && !fallbackLabel && 'text-muted-foreground')}>{current?.label ?? fallbackLabel ?? 'اختاري المنتج واللون'}</span>
                <ChevronDown className="size-4 shrink-0 opacity-60" />
            </button>
            <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setQ(''); }}>
                <DialogContent className="max-h-[85svh] gap-3 overflow-hidden">
                    <DialogHeader>
                        <DialogTitle>اختيار المنتج واللون</DialogTitle>
                        <DialogDescription className="sr-only">ابحثي بالاسم أو اللون أو الكود</DialogDescription>
                    </DialogHeader>
                    <Input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحثي بالاسم أو اللون أو الكود" className="h-11" />
                    <ul className="-mx-1 max-h-[55svh] overflow-y-auto px-1">
                        {list.length === 0 && <li className="text-muted-foreground py-6 text-center text-sm">مفيش نتائج.</li>}
                        {list.map((v) => (
                            <li key={v.id}>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    className="h-auto w-full justify-between gap-3 py-2.5 text-start font-normal"
                                    onClick={() => { onChange(v); setOpen(false); setQ(''); }}
                                >
                                    <span className="min-w-0">
                                        <span className="block truncate text-sm">{v.label}</span>
                                        <span className="text-muted-foreground block text-xs">
                                            {v.sku}
                                            {v.stock !== null && ` · متاح ${v.stock}`}
                                        </span>
                                    </span>
                                    <span className="shrink-0 text-sm font-semibold">{money(v.price)}</span>
                                </Button>
                            </li>
                        ))}
                    </ul>
                </DialogContent>
            </Dialog>
        </>
    );
}
