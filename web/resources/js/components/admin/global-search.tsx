import { StatusBadge } from '@/components/admin/status-badge';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { money } from '@/lib/admin';
import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { Contact, Loader2, Package, Search, ShoppingBag } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface Hit {
    id: number;
    title: string;
    subtitle?: string;
    status?: string;
    status_label?: string;
    total?: number;
    orders_count?: number;
    url: string;
}
type Groups = { orders: Hit[]; customers: Hit[]; products: Hit[] };

const EMPTY: Groups = { orders: [], customers: [], products: [] };
const GROUPS = [
    ['orders', 'الطلبات', ShoppingBag],
    ['customers', 'العملاء', Contact],
    ['products', 'المنتجات', Package],
] as const;

/**
 * Header search across orders, customers and products (⌘K / Ctrl+K, or the search button).
 * Debounced, cancels stale requests, full keyboard navigation; a full-screen sheet on phones.
 */
export function GlobalSearch() {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState('');
    const [results, setResults] = useState<Groups>(EMPTY);
    const [loading, setLoading] = useState(false);
    const [active, setActive] = useState(0);
    const abort = useRef<AbortController | null>(null);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setOpen((o) => !o);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    useEffect(() => {
        const term = q.trim();
        if (term.length < 2 && !/^\d+$/.test(term)) {
            setResults(EMPTY);
            setLoading(false);
            return;
        }
        setLoading(true);
        const t = setTimeout(() => {
            abort.current?.abort();
            const ctrl = new AbortController();
            abort.current = ctrl;
            fetch(route('admin.search', { q: term }), { headers: { Accept: 'application/json' }, signal: ctrl.signal, credentials: 'same-origin' })
                .then((r) => (r.ok ? r.json() : EMPTY))
                .then((data: Groups) => {
                    setResults({ ...EMPTY, ...data });
                    setActive(0);
                    setLoading(false);
                })
                .catch((e) => e.name !== 'AbortError' && setLoading(false));
        }, 220);
        return () => clearTimeout(t);
    }, [q]);

    const flat = useMemo(() => GROUPS.flatMap(([key]) => results[key]), [results]);

    const go = (hit?: Hit) => {
        if (!hit) return;
        setOpen(false);
        setQ('');
        router.visit(hit.url);
    };

    const onKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, flat.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            go(flat[active]);
        }
    };

    let index = -1;
    const term = q.trim();

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="border-input bg-background text-muted-foreground hover:border-plum-300 flex h-10 items-center gap-2 rounded-lg border px-3 text-sm transition-colors max-sm:w-10 max-sm:justify-center max-sm:px-0 sm:w-64 lg:w-80"
                aria-label="بحث في الطلبات والعملاء والمنتجات"
            >
                <Search className="size-4 shrink-0" />
                <span className="truncate max-sm:hidden">ابحثي برقم فاتورة، اسم، تليفون…</span>
                <kbd className="bg-muted ms-auto rounded px-1.5 py-0.5 font-sans text-[10px] max-lg:hidden" dir="ltr">
                    Ctrl K
                </kbd>
            </button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="top-0 max-w-none translate-y-0 content-start gap-0 overflow-hidden rounded-none p-0 max-sm:h-dvh sm:top-[12%] sm:max-w-xl sm:rounded-xl [&>button:last-child]:hidden">
                    <DialogTitle className="sr-only">بحث</DialogTitle>
                    <DialogDescription className="sr-only">ابحثي في الطلبات والعملاء والمنتجات</DialogDescription>
                    <div className="flex items-center gap-2 border-b px-3">
                        {loading ? <Loader2 className="text-muted-foreground size-5 shrink-0 animate-spin" /> : <Search className="text-muted-foreground size-5 shrink-0" />}
                        <input
                            autoFocus
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            onKeyDown={onKeyDown}
                            placeholder="رقم فاتورة، اسم، تليفون، منتج أو كود"
                            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none"
                            role="combobox"
                            aria-expanded={flat.length > 0}
                            aria-controls="global-search-results"
                            aria-activedescendant={flat[active] ? `gs-${active}` : undefined}
                        />
                        <button type="button" onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground rounded px-2 py-1 text-sm">
                            إغلاق
                        </button>
                    </div>

                    <div id="global-search-results" role="listbox" className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto p-2 sm:max-h-[60vh]">
                        {term.length === 0 && <p className="text-muted-foreground px-3 py-8 text-center text-sm">اكتبي حرفين على الأقل أو رقم الفاتورة.</p>}
                        {term.length > 0 && !loading && flat.length === 0 && (term.length >= 2 || /^\d+$/.test(term)) && (
                            <p className="text-muted-foreground px-3 py-8 text-center text-sm">مفيش نتايج لـ «{term}».</p>
                        )}
                        {GROUPS.map(([key, label, Icon]) =>
                            results[key].length === 0 ? null : (
                                <div key={key} className="mb-2">
                                    <p className="text-muted-foreground px-3 py-1.5 text-xs font-medium">{label}</p>
                                    {results[key].map((hit) => {
                                        index++;
                                        const i = index;
                                        return (
                                            <button
                                                key={`${key}-${hit.id}`}
                                                id={`gs-${i}`}
                                                role="option"
                                                aria-selected={i === active}
                                                type="button"
                                                onMouseEnter={() => setActive(i)}
                                                onClick={() => go(hit)}
                                                className={cn('flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start', i === active && 'bg-plum-50 dark:bg-plum-950/50')}
                                            >
                                                <Icon className="text-plum-700 size-4 shrink-0" />
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-medium">{hit.title}</span>
                                                    {hit.subtitle && (
                                                        <span dir="ltr" className="text-muted-foreground block text-start text-xs tabular-nums">
                                                            {hit.subtitle}
                                                        </span>
                                                    )}
                                                </span>
                                                {hit.status && <StatusBadge status={hit.status} label={hit.status_label ?? hit.status} />}
                                                {hit.orders_count !== undefined && <span className="text-muted-foreground shrink-0 text-xs">{hit.orders_count.toLocaleString('ar-EG-u-nu-latn')} طلب</span>}
                                                {hit.total !== undefined && !hit.status && <span className="text-muted-foreground shrink-0 text-xs">{money(hit.total)}</span>}
                                            </button>
                                        );
                                    })}
                                </div>
                            ),
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
