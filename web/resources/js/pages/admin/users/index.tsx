import { ActiveSwitch } from '@/components/admin/active-switch';
import { Field, nativeSelectClass } from '@/components/admin/field';
import { DataTable, ListToolbar, Pagination, SortSelect, useListQuery, type Paginated, type SortState } from '@/components/admin/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AdminLayout from '@/layouts/admin-layout';
import { Link, router, usePage } from '@inertiajs/react';
import { ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
    roles: string[];
    is_self: boolean;
    is_active: boolean;
}

interface Props {
    users: Paginated<User>;
    filters: { q: string; role: string };
    sort: SortState;
    roles: { name: string; label: string }[];
}

const SORTS = { created_at: 'الأحدث', name: 'الاسم' };

const RoleBadges = ({ u }: { u: User }) => (
    <div className="flex flex-wrap gap-1.5">{u.roles.length ? u.roles.map((r) => <Badge key={r}>{r}</Badge>) : <Badge variant="secondary">بدون دور</Badge>}</div>
);
const Me = ({ u }: { u: User }) => (u.is_self ? <span className="text-muted-foreground text-xs font-normal">(أنتِ)</span> : null);

export default function UsersIndex({ users, filters, sort, roles }: Props) {
    const general = (usePage().props.errors as Record<string, string>)?.general;
    const { go, sortBy } = useListQuery('admin.users.index', { ...filters, sort: sort.sort, dir: sort.dir } as Record<string, string | number | boolean>, { sort: 'created_at', dir: 'desc' });
    const [role, setRole] = useState(filters.role);

    const remove = (u: User) => {
        if (confirm(`حذف المستخدم "${u.name}"؟`)) router.delete(route('admin.users.destroy', u.id), { preserveScroll: true });
    };

    return (
        <AdminLayout title="المستخدمين والصلاحيات" wide>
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

            <ListToolbar
                q={filters.q}
                onSearch={(q) => go({ q })}
                placeholder="بحث بالاسم أو الإيميل"
                activeFilters={filters.role ? 1 : 0}
                onApply={() => go({ role })}
                onReset={() => {
                    setRole('');
                    go({ role: '' });
                }}
                extra={<SortSelect options={SORTS} sort={sort} onChange={(s) => go({ sort: s.sort, dir: s.dir })} />}
                filters={
                    <Field label="الدور">
                        <select className={nativeSelectClass} value={role} onChange={(e) => setRole(e.target.value)}>
                            <option value="">كل الأدوار</option>
                            {roles.map((r) => (
                                <option key={r.name} value={r.name}>
                                    {r.label}
                                </option>
                            ))}
                        </select>
                    </Field>
                }
            />

            <DataTable
                rows={users.data}
                sort={sort}
                onSort={(k) => sortBy(k, k === 'name' ? 'asc' : 'desc')}
                empty="لا يوجد مستخدمين."
                href={(u) => route('admin.users.edit', u.id)}
                columns={[
                    {
                        key: 'name',
                        header: 'الاسم',
                        sort: 'name',
                        cell: (u) => (
                            <>
                                {u.name} <Me u={u} />
                            </>
                        ),
                    },
                    {
                        key: 'email',
                        header: 'الإيميل',
                        cell: (u) => (
                            <span dir="ltr" className="inline-block">
                                {u.email}
                            </span>
                        ),
                    },
                    { key: 'roles', header: 'الدور', cell: (u) => <RoleBadges u={u} /> },
                    {
                        key: 'active',
                        header: 'الحساب',
                        cell: (u) => <ActiveSwitch value={u.is_active} url={route('admin.users.active', u.id)} onLabel="شغّال" offLabel="متوقف" disabled={u.is_self} name={u.name} />,
                    },
                    {
                        key: 'actions',
                        header: '',
                        className: 'w-12',
                        cell: (u) =>
                            u.is_self ? null : (
                                <Button variant="ghost" size="icon" onClick={() => remove(u)} aria-label={`حذف ${u.name}`}>
                                    <Trash2 className="text-destructive size-4" />
                                </Button>
                            ),
                    },
                ]}
                card={(u) => (
                    <div className="flex items-center gap-2">
                        <Link href={route('admin.users.edit', u.id)} className="flex min-w-0 flex-1 items-center gap-3">
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold">
                                    {u.name} <Me u={u} />
                                </p>
                                <p className="text-muted-foreground truncate text-xs" dir="ltr" style={{ textAlign: 'start' }}>
                                    {u.email}
                                </p>
                                <div className="mt-1.5">
                                    <RoleBadges u={u} />
                                </div>
                            </div>
                        </Link>
                        <ActiveSwitch value={u.is_active} url={route('admin.users.active', u.id)} onLabel="شغّال" offLabel="متوقف" disabled={u.is_self} showLabel={false} name={u.name} />
                        {!u.is_self && (
                            <Button variant="ghost" size="icon" onClick={() => remove(u)} aria-label={`حذف ${u.name}`}>
                                <Trash2 className="text-destructive size-4" />
                            </Button>
                        )}
                    </div>
                )}
            />

            <Pagination page={users} />
        </AdminLayout>
    );
}
