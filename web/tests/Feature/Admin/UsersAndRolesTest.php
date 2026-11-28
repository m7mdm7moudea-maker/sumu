<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class UsersAndRolesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    private function owner(): User
    {
        return User::factory()->create()->assignRole('owner');
    }

    public function test_owner_creates_data_entry_user_with_limited_access(): void
    {
        $this->seed(CatalogSeeder::class);
        $productId = \App\Models\Product::query()->value('id');

        $this->actingAs($this->owner())->post('/admin/users', [
            'name' => 'منى', 'email' => 'mona@sumu.test', 'password' => 'secret-pass-1', 'roles' => ['data_entry'],
        ])->assertRedirect('/admin/users');

        $mona = User::where('email', 'mona@sumu.test')->firstOrFail();
        $this->assertNotSame('secret-pass-1', $mona->password);
        $this->assertTrue($mona->hasRole('data_entry'));

        $this->actingAs($mona);
        $this->get('/admin/orders')->assertOk();
        $this->put("/admin/products/{$productId}", ['name' => 'x'])->assertForbidden();
        $this->get('/admin/users')->assertForbidden();
        $this->get('/admin/roles')->assertForbidden();
    }

    public function test_user_without_manage_permission_gets_403_everywhere(): void
    {
        $this->actingAs(User::factory()->create()->assignRole('manager'));

        $this->get('/admin/users')->assertForbidden();
        $this->get('/admin/users/create')->assertForbidden();
        $this->post('/admin/users', [])->assertForbidden();
        $this->post('/admin/roles', ['name' => 'x'])->assertForbidden();
    }

    public function test_validation_and_update_with_optional_password(): void
    {
        $owner = $this->owner();
        $u = User::factory()->create()->assignRole('data_entry');
        $hash = $u->password;

        $this->actingAs($owner)->post('/admin/users', ['name' => '', 'email' => 'bad'])->assertSessionHasErrors(['name', 'email', 'password']);

        $this->put("/admin/users/{$u->id}", ['name' => 'جديد', 'email' => $u->email, 'roles' => ['order_followup'], 'permissions' => ['finance.costs']])
            ->assertRedirect('/admin/users');
        $u->refresh();
        $this->assertSame($hash, $u->password);
        $this->assertTrue($u->hasRole('order_followup') && ! $u->hasRole('data_entry'));
        $this->assertTrue($u->can('finance.costs'));
    }

    public function test_cannot_delete_self_or_last_owner(): void
    {
        $owner = $this->owner();
        $this->actingAs($owner)->delete("/admin/users/{$owner->id}")->assertSessionHasErrors('general');
        $this->assertModelExists($owner);

        // a non-owner admin cannot delete the only owner
        $admin = User::factory()->create()->assignRole('manager')->givePermissionTo('users.manage');
        $this->actingAs($admin)->delete("/admin/users/{$owner->id}")->assertSessionHasErrors('general');
        $this->assertModelExists($owner);

        // with a second owner the first can go
        $this->owner();
        $this->actingAs($admin)->delete("/admin/users/{$owner->id}")->assertRedirect('/admin/users');
        $this->assertModelMissing($owner);
    }

    public function test_cannot_strip_own_user_management_or_last_owner_role(): void
    {
        $owner = $this->owner();
        $this->actingAs($owner)->put("/admin/users/{$owner->id}", ['name' => 'a', 'email' => $owner->email, 'roles' => ['manager']])
            ->assertSessionHasErrors('general');
        $this->assertTrue($owner->fresh()->hasRole('owner'));
    }

    public function test_role_permissions_sync_and_custom_roles(): void
    {
        $this->actingAs($this->owner());
        $role = Role::findByName('data_entry');

        $this->put("/admin/roles/{$role->id}", ['permissions' => ['orders.view', 'reports.view']])->assertRedirect();
        $this->assertEqualsCanonicalizing(['orders.view', 'reports.view'], $role->fresh()->permissions->pluck('name')->all());

        $this->post('/admin/roles', ['name' => 'محاسبة', 'permissions' => ['finance.costs']])->assertRedirect();
        $custom = Role::findByName('محاسبة');
        $this->assertTrue($custom->hasPermissionTo('finance.costs'));

        $this->post('/admin/roles', ['name' => 'محاسبة'])->assertSessionHasErrors('name');
        $this->post('/admin/roles', ['name' => 'manager'])->assertSessionHasErrors('name');

        $this->delete("/admin/roles/{$role->id}")->assertSessionHasErrors('general');
        User::factory()->create()->assignRole($custom);
        $this->delete("/admin/roles/{$custom->id}")->assertSessionHasErrors('general');
        $custom->users()->detach();
        $this->delete("/admin/roles/{$custom->id}")->assertRedirect();
        $this->assertModelMissing($custom);
    }

    public function test_owner_role_is_not_editable_or_deletable(): void
    {
        $this->actingAs($this->owner());
        $owner = Role::findByName('owner');

        $this->put("/admin/roles/{$owner->id}", ['permissions' => ['orders.view']])->assertSessionHasErrors('general');
        $this->delete("/admin/roles/{$owner->id}")->assertSessionHasErrors('general');
        $this->assertModelExists($owner);
        $this->assertCount(0, $owner->fresh()->permissions);
    }
}
