import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { ReactNode } from 'react';

export interface Column<T> {
    key: string;
    header: string;
    cell: (row: T) => ReactNode;
    /** server sort key; makes the header clickable */
    sort?: string;
    className?: string;
}

export interface SortState {
    sort: string;
    dir: 'asc' | 'desc';
}

interface Props<T extends { id: number }> {
    rows: T[];
    columns: Column<T>[];
    /** card used under md (the audience is ~all mobile) */
    card: (row: T) => ReactNode;
    href?: (row: T) => string;
    sort?: SortState;
    onSort?: (key: string) => void;
    selectable?: boolean;
    selected?: number[];
    onSelectedChange?: (ids: number[]) => void;
    empty?: string;
    rowLabel?: (row: T) => string;
}

/**
 * One list component for the whole dashboard: cards on phones, a real table from md up.
 * Sorting/filtering/paging happen on the server; this only renders and reports intent.
 */
export function DataTable<T extends { id: number }>({ rows, columns, card, href, sort, onSort, selectable, selected = [], onSelectedChange, empty = 'لا توجد نتائج.', rowLabel }: Props<T>) {
    const allOnPage = rows.length > 0 && rows.every((r) => selected.includes(r.id));
    const toggle = (id: number) => onSelectedChange?.(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
    const toggleAll = (on: boolean) => onSelectedChange?.(on ? [...new Set([...selected, ...rows.map((r) => r.id)])] : selected.filter((id) => !rows.some((r) => r.id === id)));

    if (rows.length === 0) {
        return <p className="text-muted-foreground rounded-xl border border-dashed py-12 text-center text-sm">{empty}</p>;
    }

    return (
        <>
            {/* phones */}
            <div className="grid gap-2.5 md:hidden">
                {selectable && (
                    <label className="text-muted-foreground flex items-center gap-2 px-1 text-xs">
                        <Checkbox checked={allOnPage} onCheckedChange={(c) => toggleAll(!!c)} aria-label="تحديد كل الصفحة" />
                        تحديد كل الصفحة
                    </label>
                )}
                <ul className="grid gap-2.5">
                    {rows.map((row) => {
                        const isSel = selected.includes(row.id);
                        return (
                            <li key={row.id} className={cn('bg-card relative rounded-xl border shadow-xs', isSel && 'border-plum-700 ring-plum-700/25 ring-2')}>
                                <div className="flex items-start gap-3 p-3.5">
                                    {selectable && (
                                        <Checkbox checked={isSel} onCheckedChange={() => toggle(row.id)} aria-label={rowLabel ? `تحديد ${rowLabel(row)}` : 'تحديد'} className="relative z-[1] mt-1" />
                                    )}
                                    <div className="min-w-0 flex-1">{card(row)}</div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>

            {/* tablets & desktop */}
            <div className="bg-card hidden overflow-x-auto rounded-xl border shadow-xs md:block">
                <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-muted-foreground text-xs">
                        <tr>
                            {selectable && (
                                <th className="w-10 px-3 py-2.5">
                                    <Checkbox checked={allOnPage} onCheckedChange={(c) => toggleAll(!!c)} aria-label="تحديد كل الصفحة" />
                                </th>
                            )}
                            {columns.map((c) => (
                                <th key={c.key} scope="col" className={cn('px-3 py-2.5 text-start font-medium whitespace-nowrap', c.className)} aria-sort={sort?.sort === c.sort ? (sort?.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
                                    {c.sort && onSort ? (
                                        <button type="button" onClick={() => onSort(c.sort!)} className="hover:text-foreground inline-flex items-center gap-1">
                                            {c.header}
                                            {sort?.sort === c.sort ? sort.dir === 'asc' ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" /> : <ArrowUpDown className="size-3.5 opacity-40" />}
                                        </button>
                                    ) : (
                                        c.header
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {rows.map((row) => {
                            const isSel = selected.includes(row.id);
                            return (
                                <tr key={row.id} className={cn('hover:bg-muted/40 transition-colors', isSel && 'bg-plum-50 dark:bg-plum-950/40')}>
                                    {selectable && (
                                        <td className="px-3 py-2.5">
                                            <Checkbox checked={isSel} onCheckedChange={() => toggle(row.id)} aria-label={rowLabel ? `تحديد ${rowLabel(row)}` : 'تحديد'} />
                                        </td>
                                    )}
                                    {columns.map((c, i) => (
                                        <td key={c.key} className={cn('px-3 py-2.5 align-middle', c.className)}>
                                            {i === 0 && href ? (
                                                <Link href={href(row)} className="hover:text-plum-700 font-medium hover:underline">
                                                    {c.cell(row)}
                                                </Link>
                                            ) : (
                                                c.cell(row)
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </>
    );
}

/** Sort control for phones (headers are hidden there). */
export function SortSelect({ options, sort, onChange }: { options: Record<string, string>; sort: SortState; onChange: (s: SortState) => void }) {
    const value = `${sort.sort}:${sort.dir}`;
    return (
        <select
            value={value}
            onChange={(e) => {
                const [s, d] = e.target.value.split(':');
                onChange({ sort: s, dir: d as 'asc' | 'desc' });
            }}
            aria-label="الترتيب"
            className="border-input bg-background h-11 max-w-40 rounded-md border px-2 text-sm md:hidden"
        >
            {Object.entries(options).flatMap(([k, label]) => [
                <option key={`${k}:desc`} value={`${k}:desc`}>
                    {label} ↓
                </option>,
                <option key={`${k}:asc`} value={`${k}:asc`}>
                    {label} ↑
                </option>,
            ])}
        </select>
    );
}
