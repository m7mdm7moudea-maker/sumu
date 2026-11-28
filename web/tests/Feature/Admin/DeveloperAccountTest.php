<?php

namespace Tests\Feature\Admin;

use App\Models\Customer;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** The developer / project owner account (OWNER_EMAIL) has full access but is invisible to the team. */
class DeveloperAccountTest extends TestCase
{
    use RefreshDatabase;

    private User $dev;

    private User $owner;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
        config(['store.developer_email' => 'dev@example.test']);
        $this->dev = User::factory()->create(['email' => 'Dev@Example.test', 'name' => 'المبرمج'])->assignRole('owner');
        $this->owner = User::factory()->create(['name' => 'صاحبة البراند'])->assignRole('owner');
    }

    public function test_developer_has_full_access(): void
    {
        $this->actingAs($this->dev)->get(route('admin.users.index'))->assertOk();
        $this->get(route('admin.settings.edit'))->assertOk();
    }

    public function test_hidden_from_users_list_and_role_counts(): void
    {
        $this->actingAs($this->owner);
        $this->get(route('admin.users.index'))->assertInertia(fn (Assert $p) => $p
            ->where('users.data', fn ($rows) => collect($rows)->doesntContain(fn ($r) => $r['id'] === $this->dev->id)));

        $ownerRole = collect($this->get(route('admin.roles.index'))->viewData('page')['props']['roles'])->firstWhere('name', 'owner');
        $this->assertSame(User::role('owner')->count() - 1, $ownerRole['users_count']);
    }

    public function test_team_cannot_open_edit_or_delete_it(): void
    {
        $this->actingAs($this->owner);
        $this->get(route('admin.users.edit', $this->dev))->assertNotFound();
        $this->delete(route('admin.users.destroy', $this->dev))->assertNotFound();
        $this->assertModelExists($this->dev);
    }

    public function test_its_actions_show_as_support_in_logs(): void
    {
        $order = Order::create([
            'invoice_no' => Order::nextInvoiceNo(), 'customer_id' => Customer::create(['name' => 'منى', 'phone' => '01112223334'])->id,
            'customer_name' => 'منى', 'phone' => '01112223334', 'address' => 'القاهرة', 'subtotal' => 100, 'total' => 100,
        ]);
        $order->statusLogs()->create(['user_id' => $this->dev->id, 'from_status' => 'new', 'to_status' => 'confirmed']);

        $props = json_encode($this->actingAs($this->owner)->get(route('admin.orders.show', $order))->viewData('page')['props'], JSON_UNESCAPED_UNICODE);
        $this->assertStringContainsString(User::DEVELOPER_LABEL, $props);
        $this->assertStringNotContainsString('المبرمج', $props);
    }

    public function test_the_brand_keeps_a_real_owner(): void
    {
        // the developer being an owner does not let the team delete the last real owner
        $other = User::factory()->create()->assignRole('owner');
        $this->actingAs($other)->delete(route('admin.users.destroy', $this->owner))->assertRedirect();
        $this->actingAs($this->owner->fresh() ?? $this->dev);
        $this->assertNotNull(User::visible()->role('owner')->first());
    }
}
