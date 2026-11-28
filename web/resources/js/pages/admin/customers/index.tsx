import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/utils';
import { Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface Props {
    customers: { data: { id: number; name: string; phone: string; orders_count: number; returns_count: number; risky: boolean }[]; links: { url: string | null; label: string; active: boolean }[] };
    filters: { q: string };
}

const pageLabel = (label: string) => (label.includes('laquo') ? 'السابق' : label.includes('raquo') ? 'التالي' : label);

export default function CustomersIndex({ customers, filters }: Props) {
    const [q, setQ] = useState(filters.q);
    const submit = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('admin.customers.index'), { q: q.trim() || undefined }, { preserveState: true });
    };

    return (
        <AdminLayout title="العملاء">
            <h1 className="text-xl font-bold">العملاء</h1>
            <form onSubmit={submit} className="flex gap-2">
                <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث بالاسم أو التليفون" className="h-11" />
                <Button type="submit" size="icon" className="size-11 shrink-0" aria-label="بحث">
                    <Search />
                </Button>
            </form>
            {customers.data.length === 0 && <p className="text-muted-foreground py-10 text-center text-sm">لا يوجد عملاء.</p>}
            <ul className="grid gap-2">
                {customers.data.map((c) => (
                    <li key={c.id}>
                        <Link href={route('admin.customers.show', c.id)} className="bg-card flex items-center justify-between gap-3 rounded-xl border p-3.5 shadow-xs">
                            <div className="min-w-0">
                                <p className="truncate font-semibold">{c.name}</p>
                                <p dir="ltr" className="text-muted-foreground text-start text-xs tabular-nums">
                                    {c.phone}
                                </p>
                            </div>
                            <div className="shrink-0 text-end text-xs">
                                <p>{c.orders_count.toLocaleString('ar-EG-u-nu-latn')} طلب</p>
                                {c.risky && <p className="mt-1 rounded-full bg-red-100 px-2 py-0.5 font-medium text-red-900">كتير المرتجع</p>}
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>
            {customers.links.length > 3 && (
                <nav className="flex flex-wrap justify-center gap-1.5" aria-label="الصفحات">
                    {customers.links.map((l, i) =>
                        l.url ? (
                            <Link key={i} href={l.url} className={cn('min-w-9 rounded-md border px-3 py-1.5 text-center text-sm', l.active && 'border-plum-700 bg-plum-700 text-white')}>
                                {pageLabel(l.label)}
                            </Link>
                        ) : null,
                    )}
                </nav>
            )}
        </AdminLayout>
    );
}
