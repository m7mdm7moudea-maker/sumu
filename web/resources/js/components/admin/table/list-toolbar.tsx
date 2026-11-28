import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { FormEvent, ReactNode, useEffect, useState } from 'react';

interface Props {
    q: string;
    onSearch: (q: string) => void;
    placeholder: string;
    /** filter fields; when given, a filter button toggles a panel with Apply / Clear */
    filters?: ReactNode;
    activeFilters?: number;
    onApply?: () => void;
    onReset?: () => void;
    /** extra controls next to the search (sort select, etc.) */
    extra?: ReactNode;
}

/** Search box + optional filter panel, shared by every admin list. Mobile first: 44px targets, panel inline under the bar. */
export function ListToolbar({ q, onSearch, placeholder, filters, activeFilters = 0, onApply, onReset, extra }: Props) {
    const [draft, setDraft] = useState(q);
    const [open, setOpen] = useState(false);
    useEffect(() => setDraft(q), [q]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        onSearch(draft.trim());
    };

    return (
        <div className="grid gap-2">
            <div className="flex flex-wrap gap-2">
                <form onSubmit={submit} role="search" className="relative flex min-w-0 flex-1 basis-60 gap-2">
                    <Search className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" />
                    <Input type="search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-11 ps-9" />
                    {q && (
                        <Button type="button" variant="ghost" size="icon" className="size-11 shrink-0" aria-label="مسح البحث" onClick={() => onSearch('')}>
                            <X />
                        </Button>
                    )}
                </form>
                <div className="flex gap-2">
                    {extra}
                    {filters && (
                        <Button
                            type="button"
                            variant="outline"
                            className={cn('relative h-11 gap-1.5', open && 'border-plum-700')}
                            aria-expanded={open}
                            onClick={() => setOpen(!open)}
                        >
                            <SlidersHorizontal /> <span className="max-sm:sr-only">فلاتر</span>
                            {activeFilters > 0 && (
                                <span className="bg-plum-700 absolute -end-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full text-[11px] text-white">{activeFilters}</span>
                            )}
                        </Button>
                    )}
                </div>
            </div>

            {filters && open && (
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        onApply?.();
                        setOpen(false);
                    }}
                    className="bg-card grid gap-3 rounded-xl border p-3.5 shadow-xs"
                >
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{filters}</div>
                    <div className="flex gap-2">
                        <Button type="submit" className="bg-plum-700 hover:bg-plum-800 flex-1 text-white md:flex-none md:px-8">
                            تطبيق
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                onReset?.();
                                setOpen(false);
                            }}
                        >
                            مسح الفلاتر
                        </Button>
                    </div>
                </form>
            )}
        </div>
    );
}

/** Horizontal scrolling chips (status tabs, quick flags). */
export function ChipRow({ children }: { children: ReactNode }) {
    return <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">{children}</div>;
}

export function Chip({ active, onClick, children, tone = 'plum' }: { active: boolean; onClick: () => void; children: ReactNode; tone?: 'plum' | 'amber' }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={cn(
                'shrink-0 rounded-full border px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors',
                tone === 'plum' && (active ? 'border-plum-700 bg-plum-700 text-white' : 'bg-background hover:border-plum-300'),
                tone === 'amber' && (active ? 'border-amber-600 bg-amber-600 text-white' : 'border-amber-300 bg-amber-50 text-amber-900 hover:border-amber-500'),
            )}
        >
            {children}
        </button>
    );
}
