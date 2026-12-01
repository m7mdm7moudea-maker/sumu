import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useEffect, useState, type ReactNode } from 'react';

/**
 * The one set of building blocks every dashboard add / edit screen uses (see docs/ADMIN-PATTERNS.md).
 * Change a piece here and every form follows.
 */

export const textareaClass =
    'border-input bg-background focus-visible:ring-ring w-full rounded-md border p-3 text-base focus-visible:ring-2 focus-visible:outline-hidden md:text-sm';

/**
 * The page body of a form: one column on phones, two columns of cards from `lg` so a desktop screen is used
 * instead of a narrow strip. A card that needs the whole row (a long text, a list) passes `full` to FormSection;
 * FormAlert and SaveBar always take the whole row.
 */
export const formGrid = 'grid items-start gap-4 lg:grid-cols-2';

/**
 * A titled group of fields. The title names the group ("التسعير", "التواصل"), never the page's own subject again
 * ("بيانات المنتج" on the product page is a repeat). Leave the title off when the page has one group.
 */
export function FormSection({
    title,
    description,
    actions,
    children,
    className,
    id,
    full = false,
}: {
    title?: string;
    description?: ReactNode;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
    id?: string;
    /** Take the whole row in a two-column `formGrid`. */
    full?: boolean;
}) {
    return (
        <section id={id} className={cn('bg-card min-w-0 scroll-mt-28 rounded-xl border p-4 shadow-xs', full && 'lg:col-span-2', className)}>
            {(title || actions) && (
                <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        {title && <h2 className="font-semibold">{title}</h2>}
                        {description && <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">{description}</p>}
                    </div>
                    {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
                </div>
            )}
            {!title && description && <p className="text-muted-foreground mb-3 text-xs leading-relaxed">{description}</p>}
            <div className="grid gap-3">{children}</div>
        </section>
    );
}

/** A checkbox row with a 40px touch target. */
export function Check({
    label,
    checked,
    onChange,
    disabled,
}: {
    label: ReactNode;
    checked: boolean;
    onChange: (v: boolean) => void;
    disabled?: boolean;
}) {
    return (
        <label className={cn('flex min-h-10 items-center gap-2.5 text-sm', disabled && 'opacity-50')}>
            <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={(e) => onChange(e.target.checked)}
                className="accent-plum-700 size-5 shrink-0"
            />
            {label}
        </label>
    );
}

/**
 * The form's save button, stuck to the bottom of the screen so it is always one tap away (no scrolling down to save).
 * Pass `dirty` (add and edit pages alike): the page bar only appears once something was typed or changed, and leaves
 * again when there is nothing left to save. `inCard` bars (a card or sheet) always show, save off until a change.
 * Phones: summary, then a full-width button. Desktop: one slim row, the note on one side and the buttons on the other.
 */
export function SaveBar({
    processing,
    label,
    dirty,
    hint,
    summary,
    secondary,
    disabled,
    inCard = false,
}: {
    processing: boolean;
    label: string;
    dirty?: boolean;
    hint?: ReactNode;
    /** Live figures shown above the button (e.g. the order total). */
    summary?: ReactNode;
    /** A button beside save (cancel / delete). */
    secondary?: ReactNode;
    disabled?: boolean;
    /** Inside a padded card or sheet (p-4) rather than directly on the page. */
    inCard?: boolean;
}) {
    // page bar: nothing typed or changed yet → no bar (it slides in with the first change).
    // In a card / sheet the bar stays (it holds the cancel button), with save off until something changes.
    if (dirty === false && !processing && !inCard) return null;
    const note = hint ?? (dirty ? 'فيه تعديلات لسه متحفظتش' : null);
    return (
        <div
            className={cn(
                'bg-background/95 supports-[backdrop-filter]:bg-background/80 animate-in fade-in slide-in-from-bottom-2 sticky bottom-0 z-20 col-span-full -mx-4 mt-1 grid gap-2 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur duration-200',
                inCard ? '-mb-4 rounded-b-xl' : 'md:-mx-6 md:flex md:items-center md:gap-4 md:px-6 md:py-2.5',
            )}
        >
            {(summary || note) && (
                <div className={cn('grid min-w-0 gap-1 text-sm', !inCard && 'md:flex-1')}>
                    {summary}
                    {note && (
                        <p
                            className={cn(
                                'text-xs',
                                dirty ? 'text-gold-700 font-medium' : 'text-muted-foreground',
                                summary ? '' : 'max-md:order-last max-md:text-center',
                            )}
                        >
                            {note}
                        </p>
                    )}
                </div>
            )}
            <div className={cn('flex items-center gap-2', !inCard && 'md:shrink-0')}>
                {secondary}
                <Button
                    type="submit"
                    disabled={processing || disabled || dirty === false}
                    className={cn(
                        'bg-plum-700 hover:bg-plum-800 h-12 flex-1 text-base text-white',
                        !inCard && 'md:h-10 md:min-w-44 md:flex-none md:text-sm',
                    )}
                >
                    {processing ? 'جاري الحفظ…' : label}
                </Button>
            </div>
        </div>
    );
}

export type SectionTab = { id: string; label: string; count?: number; error?: boolean };

/**
 * Tabs for a long form, so each part fits on a phone screen instead of one long scroll.
 * Sticks under the top bar; the open tab lives in the URL hash (#photos) so a reload or a shared link keeps it.
 */
export function SectionTabs({ tabs, value, onChange }: { tabs: SectionTab[]; value: string; onChange: (id: string) => void }) {
    return (
        <div className="bg-background/95 sticky top-14 z-20 -mx-4 px-4 py-2 backdrop-blur md:top-16 md:-mx-6 md:px-6">
            <div role="tablist" className="bg-muted flex gap-1 overflow-x-auto rounded-xl p-1 md:w-fit">
                {tabs.map((t) => (
                    <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={value === t.id}
                        onClick={() => onChange(t.id)}
                        className={cn(
                            'relative flex h-10 min-w-0 flex-1 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors md:flex-none md:px-5',
                            value === t.id ? 'bg-background text-plum-800 shadow-sm' : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {t.label}
                        {t.count !== undefined && (
                            <span className="bg-plum-100 text-plum-800 rounded-full px-1.5 text-[11px] leading-5 tabular-nums">{t.count}</span>
                        )}
                        {t.error && <span className="bg-destructive absolute end-1.5 top-1.5 size-2 rounded-full" aria-label="فيه خطأ هنا" />}
                    </button>
                ))}
            </div>
        </div>
    );
}

/** The open tab, kept in the URL hash. */
export function useHashTab(ids: string[], fallback = ids[0]): [string, (id: string) => void] {
    const read = () => {
        const h = typeof window === 'undefined' ? '' : window.location.hash.slice(1);
        return ids.includes(h) ? h : fallback;
    };
    const [tab, setTab] = useState(read);
    useEffect(() => {
        const onHash = () => setTab(read());
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ids.join()]);
    const change = (id: string) => {
        setTab(id);
        history.replaceState(history.state, '', `${window.location.pathname}${window.location.search}#${id}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    return [tab, change];
}

/**
 * عربي | English switch for a field that has both languages: one editor on screen instead of two stacked.
 * A red dot marks the language whose field failed validation.
 */
export function LangSwitch({
    value,
    onChange,
    errors,
}: {
    value: 'ar' | 'en';
    onChange: (v: 'ar' | 'en') => void;
    errors?: { ar?: boolean; en?: boolean };
}) {
    return (
        <div role="tablist" aria-label="اللغة" className="bg-muted flex rounded-lg p-0.5">
            {(['ar', 'en'] as const).map((l) => (
                <button
                    key={l}
                    type="button"
                    role="tab"
                    aria-selected={value === l}
                    onClick={() => onChange(l)}
                    className={cn(
                        'relative h-9 rounded-md px-3 text-xs font-medium',
                        value === l ? 'bg-background text-plum-800 shadow-sm' : 'text-muted-foreground',
                    )}
                >
                    {l === 'ar' ? 'عربي' : 'English'}
                    {errors?.[l] && <span className="bg-destructive absolute end-1 top-1 size-1.5 rounded-full" />}
                </button>
            ))}
        </div>
    );
}

/** True when any error key starts with one of the prefixes (to flag the tab that holds a failed field). */
export const hasErrorIn = (errors: Record<string, string>, prefixes: string[]) =>
    Object.keys(errors).some((k) => prefixes.some((p) => k === p || k.startsWith(`${p}.`)));

/** Shown above a form when the server rejected it, so an error in a hidden tab or far below isn't missed. */
export function FormAlert({ errors }: { errors: Record<string, string> }) {
    const n = Object.keys(errors).length;
    if (!n) return null;
    return (
        <p role="alert" className="bg-destructive/10 text-destructive col-span-full rounded-lg px-3 py-2 text-sm">
            {errors.general ??
                (n === 1
                    ? 'فيه خانة محتاجة تتصلّح.'
                    : n === 2
                      ? 'فيه خانتين محتاجين يتصلّحوا.'
                      : `فيه ${n} ${n <= 10 ? 'خانات' : 'خانة'} محتاجة تتصلّح.`)}
        </p>
    );
}
