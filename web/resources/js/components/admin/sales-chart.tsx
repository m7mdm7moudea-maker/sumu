import { money } from '@/lib/admin';
import { cn } from '@/lib/utils';
import { useMemo, useState } from 'react';

export interface Day {
    date: string;
    count: number;
    amount: number;
}

const n = (v: number) => v.toLocaleString('ar-EG-u-nu-latn');
const dayLabel = (d: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'UTC', ...opts }).format(new Date(`${d}T00:00:00Z`));

/**
 * 30-day sales as thin single-hue bars (one series → no legend; the title names it).
 * Tap/hover a day for its tooltip; a visually hidden table carries the same data for screen readers.
 */
export function SalesChart({ days }: { days: Day[] }) {
    const [metric, setMetric] = useState<'amount' | 'count'>('amount');
    const [hover, setHover] = useState<number | null>(null);

    const values = days.map((d) => d[metric]);
    const max = Math.max(1, ...values);
    const total = values.reduce((a, b) => a + b, 0);
    const fmt = (v: number) => (metric === 'amount' ? money(v) : `${n(v)} طلب`);

    // nice round top for the single gridline
    const top = useMemo(() => {
        const p = 10 ** Math.floor(Math.log10(max));
        return Math.ceil(max / p) * p;
    }, [max]);

    const W = 600;
    const H = 180;
    const slot = W / days.length;
    const bar = Math.max(3, slot - 4); // 2px surface gap each side
    const focus = hover ?? days.length - 1;
    const f = days[focus];

    return (
        <section className="bg-card rounded-xl border p-4 shadow-xs" aria-labelledby="sales-chart-title">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <h2 id="sales-chart-title" className="font-semibold">
                        المبيعات — آخر 30 يوم
                    </h2>
                    <p className="text-muted-foreground text-xs">الإجمالي {fmt(total)} · من غير الملغي والمرتجع</p>
                </div>
                <div className="bg-muted flex rounded-lg p-0.5 text-xs" role="group" aria-label="المقياس">
                    {(
                        [
                            ['amount', 'المبلغ'],
                            ['count', 'عدد الطلبات'],
                        ] as const
                    ).map(([k, label]) => (
                        <button
                            key={k}
                            type="button"
                            aria-pressed={metric === k}
                            onClick={() => setMetric(k)}
                            className={cn('rounded-md px-3 py-1.5', metric === k ? 'bg-background font-medium shadow-xs' : 'text-muted-foreground')}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {/* readout of the focused day (last day by default) — doubles as the tooltip on touch */}
            <p className="mt-3 text-sm" aria-live="polite">
                <span className="text-muted-foreground">{dayLabel(f.date, { weekday: 'long', day: 'numeric', month: 'long' })}: </span>
                <span className="font-semibold tabular-nums">{fmt(f[metric])}</span>
                {metric === 'amount' && <span className="text-muted-foreground"> · {n(f.count)} طلب</span>}
            </p>

            <div className="relative mt-2" dir="ltr">
                <svg viewBox={`0 0 ${W} ${H + 18}`} className="h-44 w-full md:h-52" preserveAspectRatio="none" aria-hidden="true" onMouseLeave={() => setHover(null)}>
                    <line x1="0" x2={W} y1="1" y2="1" className="stroke-border" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
                    <line x1="0" x2={W} y1={H} y2={H} className="stroke-border" vectorEffect="non-scaling-stroke" />
                    {days.map((d, i) => {
                        const h = d[metric] === 0 ? 0 : Math.max(3, (d[metric] / top) * (H - 4));
                        const x = i * slot + (slot - bar) / 2;
                        return (
                            <g key={d.date}>
                                <path
                                    d={h === 0 ? '' : `M${x},${H} v${-(h - 4)} q0,-4 4,-4 h${bar - 8} q4,0 4,4 v${h - 4} z`}
                                    className={cn('transition-colors', i === focus ? 'fill-plum-700 dark:fill-plum-300' : 'fill-plum-300 dark:fill-plum-600')}
                                />
                                {/* hit target: whole column, bigger than the mark */}
                                <rect x={i * slot} y="0" width={slot} height={H + 18} fill="transparent" onMouseEnter={() => setHover(i)} onClick={() => setHover(i)} />
                            </g>
                        );
                    })}
                </svg>
                <span className="text-muted-foreground absolute top-0 right-0 -translate-y-1/2 bg-card ps-1 text-[10px] tabular-nums">{n(top)}</span>
                <div className="text-muted-foreground mt-1 flex justify-between text-[10px] tabular-nums">
                    <span>{dayLabel(days[0].date, { day: 'numeric', month: 'short' })}</span>
                    <span>{dayLabel(days[Math.floor(days.length / 2)].date, { day: 'numeric', month: 'short' })}</span>
                    <span>{dayLabel(days[days.length - 1].date, { day: 'numeric', month: 'short' })}</span>
                </div>
            </div>

            <table className="sr-only">
                <caption>المبيعات اليومية</caption>
                <thead>
                    <tr>
                        <th>اليوم</th>
                        <th>عدد الطلبات</th>
                        <th>المبلغ</th>
                    </tr>
                </thead>
                <tbody>
                    {days.map((d) => (
                        <tr key={d.date}>
                            <td>{d.date}</td>
                            <td>{d.count}</td>
                            <td>{d.amount}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}
