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

        foreach (Permissions::names() as $name) {
            Permission::findOrCreate($name, 'web');
        }

        foreach (Permissions::ROLES as $role => [, $perms]) {
            $r = Role::findOrCreate($role, 'web');
            if ($perms !== ['*'] && $r->wasRecentlyCreated) {
                $r->syncPermissions($perms);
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
