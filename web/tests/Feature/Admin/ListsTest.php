<?php

namespace Tests\Feature\Admin;

use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ListsTest extends TestCase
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

    private function customerWithOrders(string $name, string $phone, int $orders, int $returns = 0): Customer
    {
        $c = Customer::create(['name' => $name, 'phone' => $phone]);
        for ($i = 0; $i < $orders; $i++) {
            Order::create([
                'invoice_no' => (Order::max('invoice_no') ?? 1000) + 1,
                'customer_id' => $c->id,
                'status' => $i < $returns ? 'returned' : 'new',
                'customer_name' => $name,
                'phone' => $phone,
                'address' => 'عنوان',
                'subtotal' => 100,
                'total' => 100,
            ]);
        }

        return $c;
    }

    public function test_customers_sort_by_orders_count_and_risky_filter(): void
    {
        $this->customerWithOrders('قليلة', '01000000001', 1);
        $this->customerWithOrders('كتيرة', '01000000002', 3);
        $risky = $this->customerWithOrders('مرتجعة', '01000000003', 2, 2);
        $this->as('owner');

        $this->get(route('admin.customers.index', ['sort' => 'orders_count', 'dir' => 'desc']))->assertOk()->assertInertia(fn (Assert $p) => $p
            ->where('customers.data.0.name', 'كتيرة')
            ->where('sort', ['sort' => 'orders_count', 'dir' => 'desc'])
            ->has('governorates'));

        $this->get(route('admin.customers.index', ['sort' => 'orders_count', 'dir' => 'asc']))->assertInertia(fn (Assert $p) => $p
            ->where('customers.data.0.name', 'قليلة'));

        $this->get(route('admin.customers.index', ['risky' => 1]))->assertInertia(fn (Assert $p) => $p
            ->has('customers.data', 1)
            ->where('customers.data.0.id', $risky->id)
            ->where('customers.data.0.risky', true));
    }

    public function test_products_search_by_sku_and_low_stock_filter(): void
    {
        $this->as('owner');
        $variant = ProductVariant::orderBy('id')->firstOrFail();
        $other = ProductVariant::where('product_id', '!=', $variant->product_id)->firstOrFail();
        ProductVariant::query()->update(['stock' => 50]);
        $other->update(['stock' => null]);
        $variant->update(['stock' => 2]);

        $this->get(route('admin.products.index', ['q' => $variant->sku]))->assertOk()->assertInertia(fn (Assert $p) => $p
            ->has('products.data', 1)
            ->where('products.data.0.id', $variant->product_id));

        $this->get(route('admin.products.index', ['low' => 1]))->assertInertia(fn (Assert $p) => $p
            ->has('products.data', 1)
            ->where('products.data.0.id', $variant->product_id));
    }

    public function test_products_bulk_visibility(): void
    {
        $ids = Product::orderBy('id')->limit(2)->pluck('id')->all();

        $this->as('manager');
        $this->patch(route('admin.products.bulk-visibility'), ['ids' => $ids, 'is_active' => false])
            ->assertRedirect()->assertSessionHas('success');
        $this->assertSame(0, Product::whereIn('id', $ids)->where('is_active', true)->count());

        $this->patch(route('admin.products.bulk-visibility'), ['ids' => $ids, 'is_active' => true])->assertRedirect();
        $this->assertSame(2, Product::whereIn('id', $ids)->where('is_active', true)->count());

        $this->patch(route('admin.products.bulk-visibility'), ['ids' => [], 'is_active' => true])->assertSessionHasErrors('ids');
    }

    public function test_bulk_visibility_requires_products_manage(): void
    {
        $id = Product::where('is_active', true)->orderBy('id')->value('id');
        $this->as('data_entry');

        $this->patch(route('admin.products.bulk-visibility'), ['ids' => [$id], 'is_active' => false])->assertForbidden();
        $this->assertTrue(Product::findOrFail($id)->is_active);
    }

    public function test_users_role_filter(): void
    {
        $this->as('owner');
        User::factory()->create(['name' => 'منى'])->assignRole('data_entry');
        User::factory()->create(['name' => 'هالة'])->assignRole('manager');

        $this->get(route('admin.users.index', ['role' => 'data_entry']))->assertOk()->assertInertia(fn (Assert $p) => $p
            ->has('users.data', 1)
            ->where('users.data.0.name', 'منى')
            ->has('roles'));

        $this->get(route('admin.users.index', ['q' => 'هالة']))->assertInertia(fn (Assert $p) => $p->has('users.data', 1));
    }
}
