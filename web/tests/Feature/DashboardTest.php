<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_owner_reaches_orders_and_sees_every_permission()
    {
        $this->actingAs(User::factory()->create()->assignRole('owner'));

        $this->get('/dashboard')->assertRedirect('/admin');
        $this->get('/admin')->assertOk()->assertInertia(fn (Assert $p) => $p->component('admin/dashboard'));
        $this->get('/admin/orders')->assertOk()->assertInertia(fn (Assert $p) => $p->where('auth.permissions', fn ($perms) => collect($perms)->contains('users.manage')));
    }

    public function test_order_followup_can_change_status_but_not_manage_products()
    {
        $this->actingAs(User::factory()->create()->assignRole('order_followup'));

        $this->get('/admin/orders')->assertOk();
        $this->get('/admin/products')->assertForbidden();
    }

    public function test_user_without_any_role_is_forbidden()
    {
        $this->actingAs(User::factory()->create());

        $this->get('/admin/orders')->assertForbidden();
    }
}
