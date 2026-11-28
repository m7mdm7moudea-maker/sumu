<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Users\UserRequest;
use App\Models\User;
use App\Support\TableSort;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/** Blocked actions come back as a `general` validation error (the shared flash only carries `success`). */
class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));
        $role = (string) $request->query('role', '');

        $query = User::visible()->with('roles:id,name')
            ->when($q !== '', function ($query) use ($q) {
                $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $q).'%';
                $query->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('email', 'like', $like));
            })
            ->when($role !== '', fn ($query) => $query->whereHas('roles', fn ($r) => $r->where('name', $role)));

        $sort = TableSort::apply($query, $request, ['name' => 'name', 'created_at' => 'created_at'], 'created_at', 'desc');

        return Inertia::render('admin/users/index', [
            'users' => $query->paginate(20)->withQueryString()->through(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'roles' => $u->roles->map(fn ($r) => RoleController::label($r->name))->values(),
                'is_self' => $u->is(auth()->user()),
                'is_active' => $u->is_active,
            ]),
            'filters' => ['q' => $q, 'role' => $role],
            'sort' => $sort,
            'roles' => Role::orderBy('id')->get()->map(fn ($r) => ['name' => $r->name, 'label' => RoleController::label($r->name)]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/users/form', ['user' => null] + $this->options());
    }

    public function store(UserRequest $request): RedirectResponse
    {
        $user = new User($request->only('name', 'email', 'password'));
        $user->save();
        $user->syncRoles($request->input('roles', []));
        $user->syncPermissions($request->input('permissions', []));

        return to_route('admin.users.index')->with('success', 'تم إضافة المستخدم.');
    }

    public function edit(User $user): Response
    {
        $this->guardDeveloper($user);

        return Inertia::render('admin/users/form', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->roles->pluck('name')->values(),
                'permissions' => $user->getDirectPermissions()->pluck('name')->values(),
                'is_self' => $user->is(auth()->user()),
            ],
        ] + $this->options());
    }

    public function update(UserRequest $request, User $user): RedirectResponse
    {
        $this->guardDeveloper($user);
        $roles = $request->input('roles', []);
        $perms = $request->input('permissions', []);

        // never remove the last owner, nor your own ability to manage users
        if ($user->hasRole('owner') && ! in_array('owner', $roles) && $this->ownerCount() <= 1) {
            return back()->withErrors(['general' => 'لازم يفضل صاحب براند واحد على الأقل.']);
        }
        if ($user->is($request->user()) && ! $this->keepsUserManagement($roles, $perms)) {
            return back()->withErrors(['general' => 'مينفعش تشيلي صلاحية إدارة المستخدمين من نفسك.']);
        }

        DB::transaction(function () use ($request, $user, $roles, $perms) {
            $user->fill($request->only('name', 'email'));
            if ($request->filled('password')) {
                $user->password = $request->input('password');
            }
            $user->save();
            $user->syncRoles($roles);
            $user->syncPermissions($perms);
        });

        return to_route('admin.users.index')->with('success', 'تم حفظ المستخدم.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        $this->guardDeveloper($user);
        if ($user->is($request->user())) {
            return back()->withErrors(['general' => 'مينفعش تمسحي حسابك.']);
        }
        if ($user->hasRole('owner') && $this->ownerCount() <= 1) {
            return back()->withErrors(['general' => 'مينفعش تمسحي آخر صاحب براند.']);
        }
        $user->delete();

        return to_route('admin.users.index')->with('success', 'تم حذف المستخدم.');
    }

    /** Switch a staff account off (can't sign in, signed out at once) or back on. Never yourself or the last active owner. */
    public function toggle(Request $request, User $user): RedirectResponse
    {
        $this->guardDeveloper($user);
        $on = (bool) $request->validate(['is_active' => ['required', 'boolean']])['is_active'];

        if (! $on && $user->is($request->user())) {
            return back()->withErrors(['general' => 'مينفعش توقفي حسابك.']);
        }
        if (! $on && $user->hasRole('owner') && User::visible()->role('owner')->where('is_active', true)->count() <= 1) {
            return back()->withErrors(['general' => 'لازم يفضل صاحب براند واحد على الأقل شغّال.']);
        }

        $user->forceFill(['is_active' => $on])->save();
        if (! $on && config('session.driver') === 'database') {
            // end their open sessions now; with other drivers EnsureUserIsActive signs them out on their next request
            DB::table(config('session.table', 'sessions'))->where('user_id', $user->id)->delete();
        }

        return back()->with('success', $on ? "حساب {$user->name} اتفعّل." : "حساب {$user->name} اتوقف.");
    }

    /** The developer account does not exist as far as the team is concerned. */
    private function guardDeveloper(User $user): void
    {
        abort_if($user->isDeveloper() && ! $user->is(auth()->user()), 404);
    }

    private function ownerCount(): int
    {
        return User::visible()->role('owner')->count(); // the brand must always keep a real owner
    }

    private function keepsUserManagement(array $roles, array $perms): bool
    {
        if (in_array('owner', $roles) || in_array('users.manage', $perms)) {
            return true;
        }

        return Role::whereIn('name', $roles)->get()->contains(fn (Role $r) => $r->hasPermissionTo('users.manage'));
    }

    private function options(): array
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        return [
            'roles' => Role::orderBy('id')->get()->map(fn ($r) => ['name' => $r->name, 'label' => RoleController::label($r->name)]),
            'permission_groups' => RoleController::groups(),
        ];
    }
}
