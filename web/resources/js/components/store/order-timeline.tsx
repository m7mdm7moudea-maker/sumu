import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Check, Truck, Undo2, X } from 'lucide-react';

export type TimelineState = 'done' | 'current' | 'pending';

export interface TimelineStep {
    key: string;
    label: string;
    /** ISO date the step was reached (omitted for steps that have no moment of their own, e.g. "on the way"). */
    date?: string | null;
    state: TimelineState;
}

export interface TimelineEnd {
    kind: 'cancelled' | 'returned';
    label: string;
    date?: string | null;
}

/** How far along the happy path each status is (0 = still being reviewed). */
const RANK: Record<string, number> = { new: 0, contacted: 0, confirmed: 1, shipped: 2, delivered: 3, collected: 3 };

/**
 * Customer-facing steps: اتأكد ← اتشحن ← في الطريق ← اتسلّم, built from the order status and `reached`
 * (first time each status was reached, from order_status_logs). A cancelled / returned order ends in a distinct state
 * and only keeps the steps it really went through.
 */
export function buildOrderTimeline(status: string, reached: Record<string, string>, t: (key: string) => string): { steps: TimelineStep[]; end: TimelineEnd | null } {
    const rank = RANK[status] ?? 0;
    const end: TimelineEnd | null =
        status === 'cancelled'
            ? { kind: 'cancelled', label: t('اتلغى الطلب'), date: reached.cancelled }
            : status === 'returned' || status === 'return_received'
              ? { kind: 'returned', label: status === 'return_received' ? t('المرتجع رجع لينا') : t('رجع الطلب لشركة الشحن'), date: reached[status] ?? reached.returned }
              : null;

    const base: { key: string; label: string; need: number; date?: string }[] = [
        { key: 'confirmed', label: t('اتأكد'), need: 1, date: reached.confirmed },
        { key: 'shipped', label: t('اتشحن'), need: 2, date: reached.shipped },
        { key: 'transit', label: t('في الطريق'), need: 3 },
        { key: 'delivered', label: t('اتسلّم'), need: 3, date: reached.delivered },
    ];

    if (end) {
        // keep only what actually happened before the order stopped
        const steps = base.filter((s) => s.key !== 'transit' && s.date).map((s): TimelineStep => ({ key: s.key, label: s.label, date: s.date, state: 'done' }));
        return { steps, end };
    }

    let currentTaken = false;
    const steps = base.map((s): TimelineStep => {
        const done = rank >= s.need;
        const state: TimelineState = done ? 'done' : currentTaken ? 'pending' : 'current';
        if (!done) currentTaken = true;
        return { key: s.key, label: s.label, date: s.date, state };
    });
    return { steps, end: null };
}

const fmtDate = (iso: string, locale: string) =>
    new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

/**
 * Vertical order timeline. Pure and reusable (tracking page, customer orders list):
 *   <OrderTimeline status={order.status} reached={order.reached} />
 * or pass already-built `steps` / `end` to control it completely.
 */
export function OrderTimeline({
    status,
    reached = {},
    steps,
    end,
    className,
}: {
    status: string;
    reached?: Record<string, string>;
    steps?: TimelineStep[];
    end?: TimelineEnd | null;
    className?: string;
}) {
    const { t, locale } = useI18n();
    const built = steps ? { steps, end: end ?? null } : buildOrderTimeline(status, reached, t);
    const nodes = [...built.steps.map((s) => ({ ...s, kind: 'step' as const })), ...(built.end ? [{ key: 'end', label: built.end.label, date: built.end.date, state: 'done' as const, kind: built.end.kind }] : [])];

    return (
        <ol className={cn('relative', className)} aria-label={t('مسار الطلب')}>
            {nodes.map((n, i) => {
                const last = i === nodes.length - 1;
                const isEnd = n.kind !== 'step';
                const bad = n.kind === 'cancelled';
                const returned = n.kind === 'returned';
                return (
                    <li key={n.key} className="relative flex gap-3.5 pb-6 last:pb-0" aria-current={n.state === 'current' ? 'step' : undefined}>
                        {!last && <span aria-hidden className={cn('absolute start-[15px] top-8 -bottom-0 w-0.5 rounded-full', n.state === 'done' ? (isEnd ? 'bg-rose-300' : 'bg-plum-600') : 'bg-plum-100')} />}
                        <span
                            className={cn(
                                'relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs transition',
                                n.state === 'done' && !isEnd && 'border-plum-700 bg-plum-700 text-white',
                                bad && 'border-neutral-500 bg-neutral-500 text-white',
                                returned && 'border-rose-500 bg-rose-500 text-white',
                                n.state === 'current' && 'border-plum-600 bg-card text-plum-700 ring-4 ring-plum-600/20',
                                n.state === 'pending' && 'border-plum-100 bg-card text-plum-300',
                            )}
                        >
                            {bad ? <X className="size-4" /> : returned ? <Undo2 className="size-4" /> : n.state === 'done' ? <Check className="size-4" /> : n.key === 'transit' ? <Truck className="size-4" /> : <span className="size-2 rounded-full bg-current" />}
                        </span>
                        <div className="min-w-0 pt-1">
                            <p className={cn('text-[15px] leading-tight', n.state === 'current' ? 'font-bold text-plum-900' : n.state === 'pending' ? 'text-muted-foreground' : 'font-semibold text-plum-900', bad && 'text-neutral-700', returned && 'text-rose-800')}>{n.label}</p>
                            {n.date && <p className="text-muted-foreground mt-1 text-xs tabular-nums">{fmtDate(n.date, locale)}</p>}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}
