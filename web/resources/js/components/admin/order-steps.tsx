import { cairoDate } from '@/lib/admin';
import { cn } from '@/lib/utils';
import { Check, Undo2, X } from 'lucide-react';

const MAIN = ['new', 'contacted', 'confirmed', 'shipped', 'delivered', 'collected'] as const;
const RETURN = ['returned', 'return_received'] as const;

/**
 * Step tracker: new → contacted → confirmed → shipped → delivered → collected,
 * with the return branch (returned → return_received) when the parcel came back.
 * Dates come from the status log (first time each status was reached).
 */
export function OrderSteps({ status, reached, statuses }: { status: string; reached: Record<string, string>; statuses: Record<string, string> }) {
    const inReturn = RETURN.includes(status as (typeof RETURN)[number]);
    const cancelled = status === 'cancelled';
    const path: string[] = inReturn ? ['new', 'contacted', 'confirmed', 'shipped', ...RETURN] : [...MAIN];
    const currentIdx = path.indexOf(status);

    return (
        <div>
            {cancelled && (
                <p className="mb-3 flex items-center gap-2 rounded-lg bg-neutral-100 px-3 py-2 text-sm font-medium text-neutral-700">
                    <X className="size-4" /> الطلب ملغي {reached.cancelled && <span className="text-xs font-normal">· {cairoDate(reached.cancelled)}</span>}
                </p>
            )}
            <ol className="relative grid gap-0">
                {path.map((key, i) => {
                    const done = !cancelled && (i < currentIdx || (currentIdx >= 0 && i === currentIdx));
                    const current = !cancelled && i === currentIdx;
                    const isReturn = (RETURN as readonly string[]).includes(key);
                    return (
                        <li key={key} className="relative flex gap-3 pb-4 last:pb-0">
                            {i < path.length - 1 && <span aria-hidden className={cn('absolute start-[13px] top-7 -bottom-0 w-0.5', done && !current ? (isReturn ? 'bg-rose-300' : 'bg-emerald-300') : 'bg-border')} />}
                            <span
                                className={cn(
                                    'z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs',
                                    done ? (isReturn ? 'border-rose-500 bg-rose-500 text-white' : 'border-emerald-600 bg-emerald-600 text-white') : 'bg-background border-border text-muted-foreground',
                                    current && 'ring-plum-700/30 ring-4',
                                )}
                            >
                                {done ? isReturn ? <Undo2 className="size-3.5" /> : <Check className="size-3.5" /> : i + 1}
                            </span>
                            <div className={cn('pt-0.5 text-sm', !done && 'text-muted-foreground')}>
                                <p className={cn(current && 'font-bold')}>{statuses[key] ?? key}</p>
                                {reached[key] && <p className="text-muted-foreground text-xs">{cairoDate(reached[key])}</p>}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
