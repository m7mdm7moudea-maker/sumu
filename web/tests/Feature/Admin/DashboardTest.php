<?php

namespace Tests\Feature\Admin;

use App\Models\Governorate;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function as(string $role): User
    {
        $user = User::factory()->create()->assignRole($role);
        $this->actingAs($user);

        return $user;
    }

    private function order(string $status, int $qty = 1, int $deposit = 0): Order
    {
        $this->as('owner');
        $variant = ProductVariant::where('is_active', true)->orderBy('id')->firstOrFail();
        $this->post(route('admin.orders.store'), [
            'name' => 'سلمى علي',
            'phone' => '01112345678',
            'governorate_id' => Governorate::where('name', 'القاهرة')->value('id'),
            'address' => '5 شارع النصر',
            'payment_method' => $deposit ? 'deposit' : 'cod',
            'deposit' => $deposit,
            'source' => 'messenger',
            'items' => [['variant_id' => $variant->id, 'qty' => $qty]],
        ])->assertSessionHasNoErrors();
        $order = Order::latest('id')->firstOrFail();
        $order->update(['status' => $status]);

        return $order->load('items');
    }

    public function test_owner_sees_every_widget_with_correct_numbers(): void
    {
        $delivered = $this->order('delivered', 2, 100);
        $collected = $this->order('collected');
        $this->order('cancelled', 3);
        $this->order('returned');
        $this->order('new');

        $item = $delivered->items->first();
        $profit = ($item->unit_price - $item->unit_cost) * 2 - $delivered->discount
            + $collected->items->sum(fn ($i) => ($i->unit_price - $i->unit_cost) * $i->qty) - $collected->discount;

        $this->as('owner');
        $this->get(route('admin.home'))->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('admin/dashboard')
            ->where('stats.today.count', 3) // cancelled + returned are not sales
            ->where('stats.month.count', 3)
            ->where('stats.held.count', 1)
            ->where('stats.held.amount', $delivered->total - 100)
            ->where('stats.returns_pending', 1)
            ->where('stats.queue.new', 1)
            ->where('stats.profit', $profit)
            ->has('stats.chart', 30)
            ->where('stats.chart.29.count', 3)
            ->where('stats.top.0.qty', 4)
            ->has('stats.latest', 5));
    }

    public function test_widgets_follow_permissions(): void
    {
        $this->order('new');

        $this->as('order_followup');
        $this->get(route('admin.home'))->assertOk()->assertInertia(fn (Assert $p) => $p
            ->has('stats.today')->has('stats.queue')->missing('stats.month')->missing('stats.chart')->missing('stats.profit'));

        $this->as('manager'); // reports.view but no finance.costs
        $this->get(route('admin.home'))->assertOk()->assertInertia(fn (Assert $p) => $p
            ->has('stats.month')->has('stats.chart')->missing('stats.profit'));
    }

    public function test_catalogue_only_staff_are_sent_to_products(): void
    {
        $user = User::factory()->create();
        $user->givePermissionTo('products.view');
        $this->actingAs($user)->get(route('admin.home'))->assertRedirect(route('admin.products.index'));
    }

    public function test_global_search_finds_orders_customers_and_products_by_permission(): void
    {
        $order = $this->order('new');
        $sku = ProductVariant::where('is_active', true)->orderBy('id')->value('sku');

        $this->as('owner');
        $this->getJson(route('admin.search', ['q' => (string) $order->invoice_no]))->assertOk()
            ->assertJsonPath('orders.0.id', $order->id);
        $this->getJson(route('admin.search', ['q' => 'سلمى']))->assertOk()
            ->assertJsonPath('customers.0.title', 'سلمى علي');
        $this->assertNotEmpty($this->getJson(route('admin.search', ['q' => $sku]))->json('products'));
        $this->getJson(route('admin.search', ['q' => 'a']))->assertOk()->assertExactJson(['orders' => [], 'customers' => [], 'products' => []]);

        $this->as('order_followup'); // no products.view
        $this->getJson(route('admin.search', ['q' => $sku]))->assertOk()->assertJsonPath('products', []);
    }

    public function test_guests_cannot_search(): void
    {
        $this->getJson(route('admin.search', ['q' => 'سلمى']))->assertUnauthorized();
    }
}
