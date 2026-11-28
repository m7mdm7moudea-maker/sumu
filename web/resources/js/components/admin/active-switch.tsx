import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

/**
 * On/off switch used on every dashboard list: flips instantly (optimistic), sends a PATCH with
 * `{ [field]: next, ...extra }`, and rolls back if the server refuses (its message shows as the flash/error).
 * 44px tall touch target; the label tells staff what "on" means for that item (ظاهر / منشور / شغّال).
 */
export function ActiveSwitch({
    value,
    url,
    field = 'is_active',
    extra,
    body,
    onLabel = 'ظاهر',
    offLabel = 'مخفي',
    disabled,
    showLabel = true,
    name,
    className,
}: {
    value: boolean;
    url: string;
    field?: string;
    extra?: Record<string, unknown>;
    /** custom request body for endpoints that don't take a boolean field (e.g. a bulk "publish"/"hide" action) */
    body?: (next: boolean) => Record<string, unknown>;
    onLabel?: string;
    offLabel?: string;
    disabled?: boolean;
    showLabel?: boolean;
    /** what the switch belongs to, for screen readers ("خمار أسود") */
    name?: string;
    className?: string;
}) {
    const [on, setOn] = useState(value);
    const [busy, setBusy] = useState(false);
    useEffect(() => setOn(value), [value]);

    const flip = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation(); // switches sit inside clickable cards/rows
        if (busy || disabled) return;
        const next = !on;
        setOn(next);
        router.patch(url, (body ? body(next) : { ...extra, [field]: next }) as never, {
            preserveScroll: true,
            preserveState: true,
            onStart: () => setBusy(true),
            onFinish: () => setBusy(false),
            onError: () => setOn(!next),
        });
    };

    return (
        <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label={name ? `${name}: ${on ? onLabel : offLabel}` : on ? onLabel : offLabel}
            onClick={flip}
            disabled={disabled}
            className={cn('inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-1 text-xs font-medium disabled:opacity-50', className)}
        >
            <span className={cn('relative h-6 w-10 rounded-full transition-colors duration-200', on ? 'bg-emerald-600' : 'bg-neutral-300', busy && 'opacity-70')}>
                <span className={cn('absolute top-0.5 size-5 rounded-full bg-white shadow transition-[inset-inline-start] duration-200', on ? 'start-[1.125rem]' : 'start-0.5')} />
            </span>
            {showLabel && <span className={on ? 'text-emerald-800' : 'text-muted-foreground'}>{on ? onLabel : offLabel}</span>}
        </button>
    );
}
