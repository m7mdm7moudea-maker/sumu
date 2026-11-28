<?php

namespace Database\Seeders;

use App\Models\User;
use App\Support\Permissions;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/** Creates the permission list and default roles; safe to re-run (never removes custom grants). */
class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $added = [];
        foreach (Permissions::names() as $name) {
            $existed = Permission::where(['name' => $name, 'guard_name' => 'web'])->exists();
            Permission::findOrCreate($name, 'web');
            if (! $existed) {
                $added[] = $name;
            }
        }

        foreach (Permissions::ROLES as $role => [, $perms]) {
            $r = Role::findOrCreate($role, 'web');
            if ($perms === ['*']) {
                continue;
            }
            if ($r->wasRecentlyCreated) {
                $r->syncPermissions($perms);
            } elseif ($new = array_intersect($perms, $added)) {
                // a permission introduced after the store went live joins the default roles that list it
                $r->givePermissionTo($new);
            }
        }

        // carry over the phase-1 users.role column
        User::all()->each(function (User $u) {
            if ($u->roles()->exists()) {
                return;
            }
            $u->assignRole($u->role === 'owner' ? 'owner' : 'order_followup');
        });
    }
}
