import { Field } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { Link, useForm } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { FormEvent } from 'react';
import PermissionGroups, { PermissionGroup } from '../roles/permission-groups';

interface Props {
    user: { id: number; name: string; email: string; roles: string[]; permissions: string[]; is_self: boolean } | null;
    roles: { name: string; label: string }[];
    permission_groups: PermissionGroup[];
}

export default function UserForm({ user, roles, permission_groups }: Props) {
    const form = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        password: '',
        roles: user?.roles ?? ([] as string[]),
        permissions: user?.permissions ?? ([] as string[]),
    });
    const errors = form.errors as Record<string, string>;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (user) form.put(route('admin.users.update', user.id));
        else form.post(route('admin.users.store'));
    };

    const toggleRole = (name: string, on: boolean) => form.setData('roles', on ? [...form.data.roles, name] : form.data.roles.filter((r) => r !== name));

    return (
        <AdminLayout
            title={user ? 'تعديل مستخدم' : 'مستخدم جديد'}
            breadcrumbs={[
                { title: 'المستخدمين', href: route('admin.users.index', {}, false) },
                { title: user ? user.name : 'مستخدم جديد', href: '#' },
            ]}
        >
            <Link href={route('admin.users.index')} className="text-muted-foreground flex items-center gap-1 text-sm">
                <ArrowRight className="size-4" />
                المستخدمين
            </Link>
            <h1 className="text-xl font-bold">{user ? user.name : 'مستخدم جديد'}</h1>

            <form onSubmit={submit} className="grid gap-4">
                {errors.general && (
                    <p role="alert" className="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm">
                        {errors.general}
                    </p>
                )}

                <section className="bg-card grid gap-4 rounded-xl border p-4 shadow-xs">
                    <Field label="الاسم" error={errors.name}>
                        <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} autoComplete="off" />
                    </Field>
                    <Field label="البريد الإلكتروني" error={errors.email}>
                        <Input type="email" dir="ltr" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} autoComplete="off" />
                    </Field>
                    <Field label={user ? 'كلمة مرور جديدة (اتركيها فاضية لو مش هتغيريها)' : 'كلمة المرور'} error={errors.password}>
                        <Input
                            type="password"
                            dir="ltr"
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                            autoComplete="new-password"
                        />
                    </Field>
                </section>

                <section className="bg-card rounded-xl border p-4 shadow-xs">
                    <h2 className="mb-2 font-semibold">الأدوار</h2>
                    {roles.map((r) => (
                        <label key={r.name} className="flex min-h-10 items-center gap-2.5 text-sm">
                            <input
                                type="checkbox"
                                checked={form.data.roles.includes(r.name)}
                                onChange={(e) => toggleRole(r.name, e.target.checked)}
                                className="accent-plum-700 size-5"
                            />
                            {r.label}
                        </label>
                    ))}
                    {errors.roles && <p className="text-destructive mt-1 text-xs">{errors.roles}</p>}
                </section>

                <details className="bg-card rounded-xl border p-4 shadow-xs" open={form.data.permissions.length > 0}>
                    <summary className="cursor-pointer font-semibold">صلاحيات إضافية لهذا المستخدم (اختياري)</summary>
                    <p className="text-muted-foreground mt-1 mb-3 text-xs">بتتضاف فوق صلاحيات أدواره.</p>
                    <PermissionGroups groups={permission_groups} value={form.data.permissions} onChange={(v) => form.setData('permissions', v)} />
                </details>

                <Button type="submit" disabled={form.processing} className="h-11">
                    {user ? 'حفظ' : 'إضافة المستخدم'}
                </Button>
            </form>
        </AdminLayout>
    );
}
