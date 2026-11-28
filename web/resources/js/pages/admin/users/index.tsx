import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AdminLayout from '@/layouts/admin-layout';
import { Link, router, usePage } from '@inertiajs/react';
import { ChevronLeft, ShieldCheck, Trash2, UserPlus } from 'lucide-react';

interface User {
    id: number;
    name: string;
    email: string;
    roles: string[];
    is_self: boolean;
}

export default function UsersIndex({ users }: { users: User[] }) {
    const general = (usePage().props.errors as Record<string, string>)?.general;

    const remove = (u: User) => {
        if (confirm(`حذف المستخدم "${u.name}"؟`)) router.delete(route('admin.users.destroy', u.id), { preserveScroll: true });
    };

    return (
        <AdminLayout title="المستخدمين والصلاحيات">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-xl font-bold">المستخدمين</h1>
                <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm">
                        <Link href={route('admin.roles.index')}>
                            <ShieldCheck className="size-4" />
                            الأدوار والصلاحيات
                        </Link>
                    </Button>
                    <Button asChild size="sm">
                        <Link href={route('admin.users.create')}>
                            <UserPlus className="size-4" />
                            مستخدم جديد
                        </Link>
                    </Button>
                </div>
            </div>

            {general && (
                <p role="alert" className="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm">
                    {general}
                </p>
            )}

            <ul className="grid gap-3">
                {users.map((u) => (
                    <li key={u.id} className="bg-card flex items-center gap-2 rounded-xl border p-3 shadow-xs">
                        <Link href={route('admin.users.edit', u.id)} className="flex min-w-0 flex-1 items-center gap-3">
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold">
                                    {u.name} {u.is_self && <span className="text-muted-foreground text-xs font-normal">(أنتِ)</span>}
                                </p>
                                <p className="text-muted-foreground truncate text-xs" dir="ltr" style={{ textAlign: 'start' }}>
                                    {u.email}
                                </p>
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                    {u.roles.length ? u.roles.map((r) => <Badge key={r}>{r}</Badge>) : <Badge variant="secondary">بدون دور</Badge>}
                                </div>
                            </div>
                            <ChevronLeft className="text-muted-foreground size-5 shrink-0" />
                        </Link>
                        {!u.is_self && (
                            <Button variant="ghost" size="icon" onClick={() => remove(u)} aria-label={`حذف ${u.name}`}>
                                <Trash2 className="text-destructive size-4" />
                            </Button>
                        )}
                    </li>
                ))}
            </ul>
        </AdminLayout>
    );
}
