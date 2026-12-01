import { Field } from '@/components/admin/field';
import { Check, FormAlert, formGrid, FormSection, SaveBar } from '@/components/admin/form-kit';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { useForm } from '@inertiajs/react';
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

    const toggleRole = (name: string, on: boolean) =>
        form.setData('roles', on ? [...form.data.roles, name] : form.data.roles.filter((r) => r !== name));

    return (
        <AdminLayout title={user ? user.name : 'مستخدم جديد'} parents={[{ title: 'المستخدمين', href: route('admin.users.index', {}, false) }]}>
            <form onSubmit={submit} className={formGrid}>
                <FormAlert errors={errors} />

                <FormSection title="الدخول">
                    <Field label="الاسم" error={errors.name}>
                        <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} autoComplete="off" className="h-11" />
                    </Field>
                    <Field label="البريد الإلكتروني" error={errors.email}>
                        <Input
                            type="email"
                            dir="ltr"
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            autoComplete="off"
                            className="h-11"
                        />
                    </Field>
                    <Field label={user ? 'كلمة مرور جديدة (فاضية = زي ما هي)' : 'كلمة المرور'} error={errors.password}>
                        <Input
                            type="password"
                            dir="ltr"
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                            autoComplete="new-password"
                            className="h-11"
                        />
                    </Field>
                </FormSection>

                <FormSection title="الأدوار" description="كل دور معاه مجموعة صلاحيات جاهزة.">
                    <div className="grid gap-x-4 sm:grid-cols-2">
                        {roles.map((r) => (
                            <Check
                                key={r.name}
                                label={r.label}
                                checked={form.data.roles.includes(r.name)}
                                onChange={(on) => toggleRole(r.name, on)}
                            />
                        ))}
                    </div>
                    {errors.roles && <p className="text-destructive text-xs">{errors.roles}</p>}
                </FormSection>

                <details className="bg-card rounded-xl border p-4 shadow-xs lg:col-span-2" open={form.data.permissions.length > 0}>
                    <summary className="cursor-pointer font-semibold">صلاحيات زيادة (اختياري)</summary>
                    <p className="text-muted-foreground mt-1 mb-3 text-xs">بتتضاف فوق صلاحيات الأدوار.</p>
                    <PermissionGroups groups={permission_groups} value={form.data.permissions} onChange={(v) => form.setData('permissions', v)} />
                </details>

                <SaveBar processing={form.processing} label={user ? 'حفظ التعديلات' : 'إضافة المستخدم'} dirty={form.isDirty} />
            </form>
        </AdminLayout>
    );
}
