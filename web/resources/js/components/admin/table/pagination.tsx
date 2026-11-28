import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';

export interface Paginated<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    total?: number;
    from?: number | null;
    to?: number | null;
}

const label = (l: string) => (l.includes('laquo') ? 'السابق' : l.includes('raquo') ? 'التالي' : l);
const n = (v: number) => v.toLocaleString('ar-EG-u-nu-latn');

export function Pagination({ page }: { page: Paginated<unknown> }) {
    return (
        <div className="grid justify-items-center gap-2">
            {page.total !== undefined && page.total > 0 && (
                <p className="text-muted-foreground text-xs">
                    {n(page.from ?? 0)}–{n(page.to ?? 0)} من {n(page.total)}
                </p>
            )}
            {page.links.length > 3 && (
                <nav className="flex flex-wrap justify-center gap-1.5" aria-label="الصفحات">
                    {page.links.map((l, i) =>
                        l.url ? (
                            <Link
                                key={i}
                                href={l.url}
                                preserveScroll
                                preserveState
                                aria-current={l.active ? 'page' : undefined}
                                className={cn('hover:border-plum-300 min-w-10 rounded-md border px-3 py-2 text-center text-sm', l.active && 'border-plum-700 bg-plum-700 text-white')}
                            >
                                {label(l.label)}
                            </Link>
                        ) : null,
                    )}
                </nav>
            )}
        </div>
    );
}
