<?php

namespace Tests\Feature\Admin;

use App\Models\Customer;
use App\Models\Governorate;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OrdersAdminTest extends TestCase
{
    use RefreshDatabase;

    private Governorate $cairo;

    /** @var \Illuminate\Support\Collection<int, ProductVariant> */
    private $variants;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
        $this->cairo = Governorate::where('name', 'القاهرة')->firstOrFail();
        $this->variants = ProductVariant::where('is_active', true)->orderBy('id')->limit(3)->get();
    }

    private function as(string $role): User
    {
        $user = User::factory()->create()->assignRole($role);
        $this->actingAs($user);

        return $user;
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'سلمى علي',
            'phone' => '01112345678',
            'governorate_id' => $this->cairo->id,
            'address' => '5 شارع النصر، مدينة نصر',
            'payment_method' => 'cod',
            'source' => 'messenger',
            'items' => [
                ['variant_id' => $this->variants[0]->id, 'qty' => 2],
                ['variant_id' => $this->variants[1]->id, 'qty' => 1],
            ],
        ], $overrides);
    }

    private function makeOrder(array $overrides = []): Order
    {
        $this->as('owner');
        $this->post(route('admin.orders.store'), $this->payload($overrides))->assertSessionHasNoErrors();

        return Order::latest('id')->firstOrFail();
    }

    public function test_manual_order_recomputes_totals_on_the_server_and_ignores_client_prices(): void
    {
        $this->as('data_entry');
        $v = $this->variants;
        $before = Order::max('invoice_no') ?? 0;

        $this->post(route('admin.orders.store'), $this->payload([
            'discount' => 30,
            'deposit' => 100,
            'items' => [
                ['variant_id' => $v[0]->id, 'qty' => 2, 'unit_price' => 1, 'price' => 1],
                ['variant_id' => $v[1]->id, 'qty' => 1, 'unit_price' => 1],
            ],
            'total' => 5,
        ]))->assertRedirect();

        $order = Order::latest('id')->firstOrFail();
        $subtotal = $v[0]->price * 2 + $v[1]->price;
        $this->assertSame(max(Order::FIRST_INVOICE_NO, $before + 1), $order->invoice_no);
        $this->assertSame('messenger', $order->source);
        $this->assertSame('new', $order->status);
        $this->assertSame($subtotal, $order->subtotal);
        $this->assertSame($subtotal - 30 + $this->cairo->shipping_fee, $order->total);
        $this->assertSame(100, $order->deposit);
        $this->assertSame($v[0]->price, $order->items->firstWhere('product_variant_id', $v[0]->id)->unit_price);
        $this->assertSame($v[0]->cost, $order->items->firstWhere('product_variant_id', $v[0]->id)->unit_cost);
        $this->assertDatabaseHas('customers', ['phone' => '01112345678']);
        $this->assertSame(1, $order->statusLogs()->count());
    }

    public function test_shipping_fee_override_and_phone_normalisation(): void
    {
        $order = $this->makeOrder(['phone' => '٠١١١٢٣٤٥٦٧٨', 'shipping_fee' => 15]);
        $this->assertSame('01112345678', $order->phone);
        $this->assertSame(15, $order->shipping_fee);
    }

    public function test_customer_lookup_returns_existing_customer(): void
    {
        $this->makeOrder();
        $this->getJson(route('admin.orders.lookup', ['phone' => '01112345678']))
            ->assertOk()->assertJsonPath('customer.name', 'سلمى علي')->assertJsonPath('customer.orders_count', 1);
        $this->getJson(route('admin.orders.lookup', ['phone' => '01000000000']))->assertOk()->assertJsonPath('customer', null);
    }

    public function test_edit_recomputes_totals_keeps_snapshot_and_writes_a_log(): void
    {
        $order = $this->makeOrder();
        $v = $this->variants;
        $first = $order->items->firstWhere('product_variant_id', $v[0]->id);
        $second = $order->items->firstWhere('product_variant_id', $v[1]->id);
        // catalog price changes later must not touch an existing line
        $v[0]->update(['price' => $v[0]->price + 500]);

        $this->put(route('admin.orders.update', $order), $this->payload([
            'items' => [
                ['id' => $first->id, 'variant_id' => $v[0]->id, 'qty' => 3],
                ['variant_id' => $v[2]->id, 'qty' => 1],
            ],
            'discount' => 50,
            'deposit' => 20,
            'shipping_fee' => 40,
            'shipping_company' => 'بوسطة',
            'notes' => 'اتصلي قبل الوصول',
        ]))->assertRedirect(route('admin.orders.show', $order));

        $order->refresh()->load('items');
        $oldPrice = $first->unit_price;
        $subtotal = $oldPrice * 3 + $v[2]->price;
        $this->assertCount(2, $order->items);
        $this->assertDatabaseMissing('order_items', ['id' => $second->id]);
        $this->assertSame($oldPrice, $order->items->firstWhere('id', $first->id)->unit_price);
        $this->assertSame($subtotal, $order->subtotal);
        $this->assertSame($subtotal - 50 + 40, $order->total);
        $this->assertSame('بوسطة', $order->shipping_company);
        $log = $order->statusLogs()->reorder('id', 'desc')->first();
        $this->assertSame($order->status, $log->to_status);
        $this->assertStringContainsString('تعديل الطلب', $log->note);
        $this->assertSame(2, $order->statusLogs()->count());
    }

    public function test_bulk_status_changes_every_selected_order_and_logs_it(): void
    {
        $a = $this->makeOrder();
        $b = $this->makeOrder(['phone' => '01222222222']);
        $c = $this->makeOrder(['phone' => '01233333333']);

        $this->patch(route('admin.orders.bulk-status'), ['ids' => [$a->id, $b->id], 'status' => 'shipped'])->assertRedirect();

        $this->assertSame('shipped', $a->fresh()->status);
        $this->assertSame('shipped', $b->fresh()->status);
        $this->assertSame('new', $c->fresh()->status);
        $this->assertDatabaseHas('order_status_logs', ['order_id' => $b->id, 'from_status' => 'new', 'to_status' => 'shipped']);
    }

    public function test_per_item_status_for_partial_returns(): void
    {
        $order = $this->makeOrder();
        $item = $order->items->first();

        $this->patch(route('admin.orders.items.status', [$order, $item]), ['status' => 'returned'])->assertRedirect();
        $this->assertSame('returned', $item->fresh()->status);
        $this->patch(route('admin.orders.items.status', [$order, $item]), ['status' => 'bogus'])->assertSessionHasErrors('status');

        $this->get(route('admin.orders.show', $order))->assertInertia(fn (Assert $p) => $p
            ->where('order.returned_value', $item->unit_price * $item->qty));

        $other = $this->makeOrder(['phone' => '01044444444']);
        $this->patch(route('admin.orders.items.status', [$order, $other->items->first()]), ['status' => 'returned'])->assertNotFound();
    }

    public function test_filters_unpaid_delivered_pending_returns_and_company(): void
    {
        $delivered = $this->makeOrder(['phone' => '01500000001']);
        $delivered->update(['status' => 'delivered', 'shipping_company' => 'بوسطة']);
        $collected = $this->makeOrder(['phone' => '01500000002']);
        $collected->update(['status' => 'collected']);
        $returned = $this->makeOrder(['phone' => '01500000003']);
        $returned->update(['status' => 'returned', 'shipping_company' => 'أرامكس']);

        $ids = fn ($response) => collect($response->viewData('page')['props']['orders']['data'])->pluck('id')->all();

        $this->assertSame([$delivered->id], $ids($this->get(route('admin.orders.index', ['flag' => 'unpaid']))));
        $this->assertSame([$returned->id], $ids($this->get(route('admin.orders.index', ['flag' => 'return_pending']))));
        $this->assertSame([$returned->id], $ids($this->get(route('admin.orders.index', ['status' => 'all', 'company' => 'أرامكس']))));
        $this->assertSame([$collected->id], $ids($this->get(route('admin.orders.index', ['status' => 'collected', 'governorate_id' => $this->cairo->id]))));
        $this->assertSame([], $ids($this->get(route('admin.orders.index', ['status' => 'all', 'from' => now()->addDay()->toDateString()]))));
        $this->assertSame([$collected->id], $ids($this->get(route('admin.orders.index', ['status' => 'all', 'q' => '01500000002']))));

        $this->get(route('admin.orders.index', ['status' => 'all']))->assertInertia(fn (Assert $p) => $p
            ->where('counts.delivered', 1)->where('counts.returned', 1));
    }

    public function test_csv_export_has_bom_headers_and_respects_filters(): void
    {
        $order = $this->makeOrder();
        $this->makeOrder(['phone' => '01000000016'])->update(['status' => 'delivered']);

        $response = $this->get(route('admin.orders.export', ['status' => 'new']));
        $response->assertOk();
        $this->assertStringContainsString('text/csv', $response->headers->get('content-type'));
        $csv = $response->streamedContent();
        $this->assertStringStartsWith("\xEF\xBB\xBF", $csv);
        $this->assertStringContainsString('رقم الفاتورة', $csv);
        $this->assertStringContainsString('الربح', $csv); // owner has finance.costs
        $this->assertStringContainsString($order->customer_name, $csv);
        $this->assertStringNotContainsString('01000000016', $csv);

        $this->as('order_followup');
        $this->assertStringNotContainsString('الربح', $this->get(route('admin.orders.export'))->streamedContent());
    }

    public function test_costs_are_hidden_without_finance_permission(): void
    {
        $order = $this->makeOrder();
        $this->get(route('admin.orders.show', $order))->assertInertia(fn (Assert $p) => $p->where('order.profit', fn ($v) => $v !== null));

        $this->as('manager');
        $this->get(route('admin.orders.show', $order))->assertInertia(fn (Assert $p) => $p
            ->where('order.profit', null)->where('order.cost', null)->where('order.items.0.unit_cost', null));
    }

    public function test_invoice_pages_render_single_and_bulk(): void
    {
        $a = $this->makeOrder(['deposit' => 100]);
        $b = $this->makeOrder(['phone' => '01000000017']);

        $this->get(route('admin.orders.invoice', $a))->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('admin/orders/invoice')->has('orders', 1)->where('orders.0.cod_amount', $a->total - 100));
        $this->get(route('admin.orders.print', ['ids' => "{$a->id},{$b->id}"]))->assertOk()->assertInertia(fn (Assert $p) => $p->has('orders', 2));
        $this->get(route('admin.orders.print'))->assertNotFound();
    }

    public function test_permissions_data_entry_cannot_change_status_or_delete(): void
    {
        $order = $this->makeOrder();
        $this->as('data_entry');

        $this->patch(route('admin.orders.status', $order), ['status' => 'confirmed'])->assertForbidden();
        $this->patch(route('admin.orders.bulk-status'), ['ids' => [$order->id], 'status' => 'confirmed'])->assertForbidden();
        $this->patch(route('admin.orders.items.status', [$order, $order->items->first()]), ['status' => 'returned'])->assertForbidden();
        $this->delete(route('admin.orders.destroy', $order))->assertForbidden();
        $this->get(route('admin.orders.create'))->assertOk();
        $this->assertSame('new', $order->fresh()->status);
    }

    public function test_permissions_followup_cannot_create_or_edit(): void
    {
        $order = $this->makeOrder();
        $this->as('order_followup');

        $this->get(route('admin.orders.create'))->assertForbidden();
        $this->post(route('admin.orders.store'), $this->payload())->assertForbidden();
        $this->get(route('admin.orders.edit', $order))->assertForbidden();
        $this->put(route('admin.orders.update', $order), $this->payload())->assertForbidden();
        $this->patch(route('admin.orders.status', $order), ['status' => 'confirmed'])->assertRedirect();
        $this->assertSame('confirmed', $order->fresh()->status);
    }

    public function test_duplicate_and_risky_customer_warnings(): void
    {
        $first = $this->makeOrder();
        $second = $this->makeOrder(); // same phone, same day
        $this->get(route('admin.orders.show', $second))->assertInertia(fn (Assert $p) => $p
            ->has('warnings.duplicates', 1)->where('warnings.duplicates.0.id', $first->id)->where('warnings.risky', false));

        // an old order from the same phone is not a duplicate
        $first->forceFill(['created_at' => now()->subDays(10)])->save();
        $this->get(route('admin.orders.show', $second))->assertInertia(fn (Assert $p) => $p->has('warnings.duplicates', 0));

        // two returns → flagged
        $first->update(['status' => 'returned']);
        $second->update(['status' => 'return_received']);
        $this->get(route('admin.orders.show', $second))->assertInertia(fn (Assert $p) => $p
            ->where('warnings.risky', true)->where('warnings.returns_count', 2));
        $this->getJson(route('admin.orders.lookup', ['phone' => $first->phone]))->assertJsonPath('customer.risky', true);
    }

    public function test_customer_profile_and_notes(): void
    {
        $order = $this->makeOrder();
        $customer = Customer::findOrFail($order->customer_id);

        $this->get(route('admin.customers.show', $customer))->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('admin/customers/show')->where('stats.orders_count', 1)->has('orders', 1));
        $this->patch(route('admin.customers.notes', $customer), ['notes' => 'بتحب الألوان الغامقة'])->assertRedirect();
        $this->assertSame('بتحب الألوان الغامقة', $customer->fresh()->notes);
        $this->get(route('admin.customers.index', ['q' => 'سلمى']))->assertOk()->assertInertia(fn (Assert $p) => $p->has('customers.data', 1));
    }

    public function test_customer_contact_data_can_be_edited_and_a_new_number_unconfirms_the_account(): void
    {
        $order = $this->makeOrder();
        $customer = Customer::findOrFail($order->customer_id);
        $customer->forceFill(['phone_verified_at' => now(), 'verify_code' => '123456'])->save();
        $other = Customer::create(['name' => 'منى', 'phone' => '01099999999']);

        $data = ['name' => 'سلمى علي حسن', 'phone' => '01112345678', 'phone_alt' => '', 'governorate_id' => $this->cairo->id, 'address' => 'التجمع الخامس'];
        $this->put(route('admin.customers.update', $customer), $data)->assertSessionHasNoErrors();
        $customer->refresh();
        $this->assertSame('سلمى علي حسن', $customer->name);
        $this->assertNotNull($customer->phone_verified_at, 'same number keeps the confirmation');

        $this->put(route('admin.customers.update', $customer), [...$data, 'phone' => $other->phone])->assertSessionHasErrors('phone');
        $this->put(route('admin.customers.update', $customer), [...$data, 'phone' => '+20 122 000 1111'])->assertSessionHasNoErrors();
        $customer->refresh();
        $this->assertSame('01220001111', $customer->phone);
        $this->assertNull($customer->phone_verified_at);
        $this->assertNull($customer->verify_code);

        $this->as('data_entry');
        $this->put(route('admin.customers.update', $customer), $data)->assertForbidden();
    }

    public function test_customer_can_be_added_by_hand_with_a_unique_normalised_phone(): void
    {
        $this->as('data_entry');
        $this->get(route('admin.customers.create'))->assertOk()->assertInertia(fn (Assert $p) => $p->component('admin/customers/create'));

        $data = ['name' => 'هالة محمود', 'phone' => '+20 100 555 6677', 'phone_alt' => '', 'governorate_id' => $this->cairo->id, 'address' => 'مدينة نصر', 'notes' => 'جت من ماسنجر'];
        $res = $this->post(route('admin.customers.store'), $data)->assertSessionHasNoErrors();
        $customer = Customer::where('phone', '01005556677')->firstOrFail();
        $res->assertRedirect(route('admin.customers.show', $customer));
        $this->assertSame('هالة محمود', $customer->name);
        $this->assertSame('جت من ماسنجر', $customer->notes);
        $this->assertFalse($customer->hasAccount(), 'added by staff = no storefront account yet');

        // same number again: refused, and the error names who owns it
        $this->post(route('admin.customers.store'), [...$data, 'name' => 'حد تاني'])->assertSessionHasErrors(['phone' => 'الرقم ده مسجّل باسم «هالة محمود».']);
        $this->post(route('admin.customers.store'), [...$data, 'phone' => '123'])->assertSessionHasErrors('phone');
        $this->assertSame(1, Customer::where('name', 'like', 'هالة%')->count());

        $this->as('order_followup'); // views customers but can't enter orders
        $this->get(route('admin.customers.create'))->assertForbidden();
        $this->post(route('admin.customers.store'), [...$data, 'phone' => '01005556688'])->assertForbidden();
    }

    public function test_customer_paid_total_counts_collected_orders_and_live_deposits_only(): void
    {
        $collected = $this->makeOrder();
        $collected->update(['status' => 'collected']);
        $live = $this->makeOrder(['payment_method' => 'deposit', 'deposit' => 100]);
        $returned = $this->makeOrder(['payment_method' => 'deposit', 'deposit' => 50]);
        $returned->update(['status' => 'returned']);
        $cancelled = $this->makeOrder(['payment_method' => 'deposit', 'deposit' => 70]);
        $cancelled->update(['status' => 'cancelled']);

        $this->assertSame($collected->customer_id, $live->customer_id);
        $this->get(route('admin.customers.show', $collected->customer_id))->assertOk()
            ->assertInertia(fn (Assert $p) => $p->where('stats.spent', $collected->total + 100));
    }

    public function test_delete_restores_stock_for_tracked_variants(): void
    {
        $v = $this->variants;
        $v[0]->update(['stock' => 10]);
        $v[1]->update(['stock' => null]);

        $order = $this->makeOrder(); // 2 × v0, 1 × v1
        $this->assertSame(8, $v[0]->fresh()->stock);
        $this->assertNull($v[1]->fresh()->stock);

        $this->delete(route('admin.orders.destroy', $order))->assertRedirect(route('admin.orders.index'));

        $this->assertSame(10, $v[0]->fresh()->stock);
        $this->assertNull($v[1]->fresh()->stock);
        $this->assertDatabaseMissing('orders', ['id' => $order->id]);
        $this->assertDatabaseMissing('order_items', ['order_id' => $order->id]);
    }

    public function test_edit_adjusts_stock_and_blocks_overselling(): void
    {
        $v = $this->variants;
        $v[0]->update(['stock' => 5]);
        $order = $this->makeOrder(['items' => [['variant_id' => $v[0]->id, 'qty' => 2]]]);
        $item = $order->items->first();
        $this->assertSame(3, $v[0]->fresh()->stock);

        $this->put(route('admin.orders.update', $order), $this->payload(['items' => [['id' => $item->id, 'variant_id' => $v[0]->id, 'qty' => 6]]]))
            ->assertSessionHasErrors('items');
        $this->assertSame(3, $v[0]->fresh()->stock);

        $this->put(route('admin.orders.update', $order), $this->payload(['items' => [['id' => $item->id, 'variant_id' => $v[0]->id, 'qty' => 1]]]))
            ->assertSessionHasNoErrors();
        $this->assertSame(4, $v[0]->fresh()->stock);
    }
}
