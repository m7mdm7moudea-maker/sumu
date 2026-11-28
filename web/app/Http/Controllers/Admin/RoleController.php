<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Users\RoleRequest;
use App\Support\Permissions;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    public static function label(string $name): string
    {
        return Permissions::ROLES[$name][0] ?? $name;
    }

    /** [{group, items: [{name, label}]}] */
    public static function groups(): array
    {
        $groups = [];
        foreach (Permissions::ALL as $name => [$group, $label]) {
            $groups[$group][] = ['name' => $name, 'label' => $label];
        }

        return collect($groups)->map(fn ($items, $group) => ['group' => $group, 'items' => $items])->values()->all();
    }

    public function index(): Response
    {
        return Inertia::render('admin/roles/index', [
            'roles' => Role::with('permissions:id,name')->withCount(['users' => fn ($q) => $q->visible()])->orderBy('id')->get()->map(fn (Role $r) => [
                'id' => $r->id,
                'name' => $r->name,
                'label' => self::label($r->name),
                'is_owner' => $r->name === 'owner',
                'is_default' => isset(Permissions::ROLES[$r->name]),
                'users_count' => $r->users_count,
                'permissions' => $r->permissions->pluck('name')->values(),
            ]),
            'permission_groups' => self::groups(),
        ]);
    }

    public function store(RoleRequest $request): RedirectResponse
    {
        $role = Role::create(['name' => $request->input('name'), 'guard_name' => 'web']);
        $role->syncPermissions($request->input('permissions', []));

        return back()->with('success', 'تم إضافة الدور.');
    }

    public function update(RoleRequest $request, Role $role): RedirectResponse
    {
        if ($role->name === 'owner') {
            return back()->withErrors(['general' => 'دور صاحبة البراند ليه كل الصلاحيات ومينفعش يتعدل.']);
        }

        // don't let an admin strip users.manage from the only thing that gives it to them
        $perms = $request->input('permissions', []);
        $me = $request->user();
        if ($me->hasRole($role->name) && ! in_array('users.manage', $perms) && ! $me->hasRole('owner')
            && ! $me->getDirectPermissions()->contains('name', 'users.manage')
            && ! $me->roles->where('id', '!=', $role->id)->contains(fn ($r) => $r->hasPermissionTo('users.manage'))) {
            return back()->withErrors(['general' => 'مينفعش تشيلي صلاحية إدارة المستخدمين من نفسك.']);
        }

        if (! isset(Permissions::ROLES[$role->name]) && $request->filled('name')) {
            $role->update(['name' => $request->input('name')]);
        }
        $role->syncPermissions($perms);

        return back()->with('success', 'تم حفظ الدور.');
    }

    public function destroy(Role $role): RedirectResponse
    {
        if (isset(Permissions::ROLES[$role->name])) {
            return back()->withErrors(['general' => 'الأدوار الأساسية مينفعش تتمسح.']);
        }
        if ($role->users()->exists()) {
            return back()->withErrors(['general' => 'الدور ده متسجل لمستخدمين، شيليه منهم الأول.']);
        }
        $role->delete();

        return back()->with('success', 'تم حذف الدور.');
    }
}
