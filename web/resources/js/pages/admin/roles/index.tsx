import { Field } from '@/components/admin/field';
import { SaveBar } from '@/components/admin/form-kit';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { router, useForm, usePage } from '@inertiajs/react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import PermissionGroups, { PermissionGroup } from './permission-groups';

interface Role {
    id: number;
    name: string;
    label: string;
    is_owner: boolean;
    is_default: boolean;
    users_count: number;
    permissions: string[];
}

function RoleEditor({ role, groups }: { role: Role; groups: PermissionGroup[] }) {
    const form = useForm({ name: role.is_default ? '' : role.name, permissions: role.permissions });
    const errors = form.errors as Record<string, string>;

    const save = (e: FormEvent) => {
        e.preventDefault();
        form.put(route('admin.roles.update', role.id), { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };
    const remove = () => {
        if (confirm(`حذف الدور "${role.label}"؟`)) router.delete(route('admin.roles.destroy', role.id), { preserveScroll: true });
    };

    return (
        <form onSubmit={save} className="grid gap-4 border-t p-4">
            {!role.is_default && (
                <Field label="اسم الدور" error={errors.name}>
                    <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                </Field>
            )}
            <PermissionGroups groups={groups} value={form.data.permissions} onChange={(v) => form.setData('permissions', v)} />
            <SaveBar
                processing={form.processing}
                label="حفظ الصلاحيات"
                dirty={form.isDirty}
                inCard
                secondary={
                    !role.is_default && (
                        <Button
                            type="button"
                            variant="outline"
                            className="text-destructive h-12"
                            onClick={remove}
                            disabled={role.users_count > 0}
                            aria-label="حذف الدور"
                        >
                            <Trash2 />
                        </Button>
                    )
                }
            />
            {!role.is_default && role.users_count > 0 && <p className="text-muted-foreground text-xs">مينفعش تمسحي دور فيه مستخدمين.</p>}
        </form>
    );
}

function NewRole({ groups, onClose }: { groups: PermissionGroup[]; onClose: () => void }) {
    const form = useForm({ name: '', permissions: [] as string[] });
    const errors = form.errors as Record<string, string>;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.roles.store'), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose();
            },
        });
    };

    return (
        <form onSubmit={submit} className="bg-card grid gap-4 rounded-xl border p-4 shadow-xs">
            <h2 className="font-semibold">دور جديد</h2>
            <Field label="اسم الدور" error={errors.name}>
                <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className="h-11" autoFocus />
            </Field>
            <PermissionGroups groups={groups} value={form.data.permissions} onChange={(v) => form.setData('permissions', v)} />
            <SaveBar
                processing={form.processing}
                label="إضافة الدور"
                inCard
                secondary={
                    <Button type="button" variant="ghost" className="h-12" onClick={onClose}>
                        إلغاء
                    </Button>
                }
            />
        </form>
    );
}

export default function RolesIndex({ roles, permission_groups }: { roles: Role[]; permission_groups: PermissionGroup[] }) {
    const general = (usePage().props.errors as Record<string, string>)?.general;
    const [openId, setOpenId] = useState<number | null>(null);
    const [adding, setAdding] = useState(false);

    return (
        <AdminLayout
            title="الأدوار والصلاحيات"
            description="اضغطي على أي دور عشان تعدّلي صلاحياته."
            parents={[{ title: 'المستخدمين', href: route('admin.users.index', {}, false) }]}
            actions={
                !adding && (
                    <Button onClick={() => setAdding(true)} className="bg-plum-700 hover:bg-plum-800 h-10 text-white">
                        <Plus /> دور جديد
                    </Button>
                )
            }
        >
            {adding && <NewRole groups={permission_groups} onClose={() => setAdding(false)} />}

            {general && (
                <p role="alert" className="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm">
                    {general}
                </p>
            )}

            <ul className="grid gap-3">
                {roles.map((r) => (
                    <li key={r.id} className="bg-card rounded-xl border shadow-xs">
                        {r.is_owner ? (
                            <div className="flex items-center justify-between gap-2 p-4">
                                <p className="font-semibold">{r.label}</p>
                                <Badge>كل الصلاحيات</Badge>
                            </div>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setOpenId(openId === r.id ? null : r.id)}
                                    aria-expanded={openId === r.id}
                                    className="flex min-h-14 w-full items-center justify-between gap-2 p-4 text-start"
                                >
                                    <span>
                                        <span className="block font-semibold">{r.label}</span>
                                        <span className="text-muted-foreground text-xs">
                                            {r.permissions.length} صلاحية · {r.users_count} مستخدم
                                        </span>
                                    </span>
                                    <ChevronDown
                                        className={`text-muted-foreground size-5 transition-transform ${openId === r.id ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                {openId === r.id && <RoleEditor role={r} groups={permission_groups} />}
                            </>
                        )}
                    </li>
                ))}
            </ul>
        </AdminLayout>
    );
}
