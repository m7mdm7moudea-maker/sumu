import { SalesChart, type Day } from '@/components/admin/sales-chart';
import { StatusBadge } from '@/components/admin/status-badge';
import AdminLayout from '@/layouts/admin-layout';
import { cairoDate, money } from '@/lib/admin';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, CircleDollarSign, PackageX, ShoppingBag, Sparkles, Truck, type LucideIcon } from 'lucide-react';

interface Money {
    count: number;
    amount: number;
}

interface Stats {
    today?: Money;
    month?: Money;
    profit?: number;
    held?: Money;
    returns_pending?: number;
    queue?: { new: number; contacted: number; confirmed: number };
    chart?: Day[];
    top?: { name: string; color: string; qty: number; amount: number }[];
    latest?: { id: number; invoice_no: number; customer_name: string; governorate: string | null; total: number; status: string; created_at: string }[];
}

const n = (v: number) => v.toLocaleString('ar-EG-u-nu-latn');

function greeting() {
    const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: 'numeric', hour12: false }).format(new Date()));
    return h < 12 ? 'صباح الخير' : 'مساء الخير';
}

function Kpi({ icon: Icon, label, value, hint, href, tone = 'plum' }: { icon: LucideIcon; label: string; value: string; hint?: string; href?: string; tone?: 'plum' | 'gold' | 'amber' | 'rose' | 'emerald' }) {
    const body = (
        <>
            <div className="flex items-center justify-between gap-2">
                <p className="text-muted-foreground text-xs font-medium">{label}</p>
                <span
                    className={cn(
                        'flex size-8 items-center justify-center rounded-lg',
                        tone === 'plum' && 'bg-plum-50 text-plum-700 dark:bg-plum-950 dark:text-plum-300',
                        tone === 'gold' && 'bg-gold-100 text-gold-700',
                        tone === 'amber' && 'bg-amber-50 text-amber-700',
                        tone === 'rose' && 'bg-rose-50 text-rose-700',
                        tone === 'emerald' && 'bg-emerald-50 text-emerald-700',
                    )}
                >
                    <Icon className="size-4" />
                </span>
            </div>
            <p className="mt-2 text-xl font-bold tabular-nums md:text-2xl">{value}</p>
            {hint && <p className="text-muted-foreground mt-0.5 truncate text-xs">{hint}</p>}
        </>
    );
    const cls = 'bg-card block rounded-xl border p-3.5 shadow-xs';
    return href ? (
        <Link href={href} className={cn(cls, 'hover:border-plum-300 transition-colors')}>
            {body}
        </Link>
    ) : (
        <div className={cls}>{body}</div>
    );
}

function Panel({ title, action, children, className }: { title: string; action?: { href: string; label: string }; children: React.ReactNode; className?: string }) {
    return (
        <section className={cn('bg-card rounded-xl border p-4 shadow-xs', className)}>
            <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-semibold">{title}</h2>
                {action && (
                    <Link href={action.href} className="text-plum-700 dark:text-plum-300 inline-flex items-center gap-1 text-xs font-medium hover:underline">
                        {action.label} <ArrowLeft className="size-3.5" />
                    </Link>
                )}
            </div>
            {children}
        </section>
    );
}

export default function Dashboard({ stats, statuses }: { stats: Stats; statuses: Record<string, string> }) {
    const { auth } = usePage<SharedData>().props;
    const orders = (q: Record<string, string>) => route('admin.orders.index', q);
    const today = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
    const queueTotal = stats.queue ? stats.queue.new + stats.queue.contacted + stats.queue.confirmed : 0;
    const topMax = Math.max(1, ...(stats.top ?? []).map((t) => t.qty));

    return (
        <AdminLayout title="الرئيسية" wide>
            <div>
                <h1 className="text-xl font-bold md:text-2xl">
                    {greeting()}، {auth.user.name.split(' ')[0]}
                </h1>
                <p className="text-muted-foreground text-sm">{today}</p>
            </div>

            {/* headline numbers — each opens the matching filtered list */}
            <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3 xl:grid-cols-6">
                {stats.today && <Kpi icon={ShoppingBag} label="طلبات النهارده" value={n(stats.today.count)} hint={money(stats.today.amount)} href={orders({ status: 'all', from: new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }) })} />}
                {stats.month && <Kpi icon={CalendarDays} label="مبيعات الشهر" value={money(stats.month.amount)} hint={`${n(stats.month.count)} طلب`} tone="gold" />}
                {stats.profit !== undefined && <Kpi icon={Sparkles} label="صافي ربح الشهر" value={money(stats.profit)} hint="من الطلبات المتسلّمة" tone="emerald" />}
                {stats.held && <Kpi icon={Truck} label="فلوس عند شركة الشحن" value={money(stats.held.amount)} hint={`${n(stats.held.count)} طلب اتسلّم ولسه متحصّلش`} href={orders({ flag: 'unpaid' })} tone="amber" />}
                {stats.returns_pending !== undefined && <Kpi icon={PackageX} label="مرتجع لسه موصلش" value={n(stats.returns_pending)} hint="عند شركة الشحن" href={orders({ flag: 'return_pending' })} tone="rose" />}
                {stats.queue && <Kpi icon={CircleDollarSign} label="محتاجة متابعة" value={n(queueTotal)} hint="جديد + تواصل + متأكد" href={orders({ status: 'new' })} />}
            </div>

            <div className="grid gap-3 lg:grid-cols-3">
                {stats.chart && stats.chart.length > 0 && (
                    <div className="lg:col-span-2">
                        <SalesChart days={stats.chart} />
                    </div>
                )}

                {stats.queue && (
                    <Panel title="الخطوة الجاية" action={{ href: orders({ status: 'all' }), label: 'كل الطلبات' }}>
                        <ul className="grid gap-2">
                            {(
                                [
                                    ['new', 'طلبات جديدة — كلّميها وأكّدي'],
                                    ['contacted', 'اتواصلنا — مستنيين تأكيد'],
                                    ['confirmed', 'متأكدة — جهّزي للشحن'],
                                ] as const
                            ).map(([k, hint]) => (
                                <li key={k}>
                                    <Link href={orders({ status: k })} className="hover:bg-muted/60 flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors">
                                        <StatusBadge status={k} label={statuses[k]} />
                                        <span className="text-muted-foreground min-w-0 flex-1 truncate text-xs">{hint}</span>
                                        <span className="text-lg font-bold tabular-nums">{n(stats.queue![k])}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </Panel>
                )}
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
                {stats.top && (
                    <Panel title="الأكثر مبيعًا — آخر 30 يوم">
                        {stats.top.length === 0 ? (
                            <p className="text-muted-foreground py-6 text-center text-sm">لسه مفيش مبيعات في الفترة دي.</p>
                        ) : (
                            <ol className="grid gap-3">
                                {stats.top.map((t, i) => (
                                    <li key={`${t.name}-${t.color}`} className="grid gap-1">
                                        <div className="flex items-baseline justify-between gap-2 text-sm">
                                            <span className="min-w-0 truncate">
                                                <span className="text-muted-foreground me-1.5 tabular-nums">{n(i + 1)}.</span>
                                                {t.name} <span className="text-muted-foreground">— {t.color}</span>
                                            </span>
                                            <span className="shrink-0 font-semibold tabular-nums">{n(t.qty)} قطعة</span>
                                        </div>
                                        <div className="bg-muted h-1.5 overflow-hidden rounded-full">
                                            <div className="bg-gold-500 h-full rounded-full" style={{ width: `${(t.qty / topMax) * 100}%` }} />
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </Panel>
                )}

                {stats.latest && (
                    <Panel title="آخر الطلبات" action={{ href: orders({ status: 'all' }), label: 'عرض الكل' }}>
                        {stats.latest.length === 0 ? (
                            <p className="text-muted-foreground py-6 text-center text-sm">لسه مفيش طلبات.</p>
                        ) : (
                            <ul className="-mx-1 divide-y">
                                {stats.latest.map((o) => (
                                    <li key={o.id}>
                                        <Link href={route('admin.orders.show', o.id)} className="hover:bg-muted/50 flex items-center gap-3 rounded-lg px-1 py-2.5">
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium">{o.customer_name}</p>
                                                <p className="text-muted-foreground text-xs">
                                                    #{o.invoice_no} · {o.governorate ?? '—'} · {cairoDate(o.created_at)}
                                                </p>
                                            </div>
                                            <div className="grid shrink-0 justify-items-end gap-1">
                                                <span className="text-sm font-semibold tabular-nums">{money(o.total)}</span>
                                                <StatusBadge status={o.status} label={statuses[o.status] ?? o.status} />
                                            </div>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Panel>
                )}
            </div>
        </AdminLayout>
    );
}
