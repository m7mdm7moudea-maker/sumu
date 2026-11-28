<?php

namespace Tests\Feature\Store;

use App\Models\Customer;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\URL;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CustomerAccountTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function order(Customer $c, array $attrs = []): Order
    {
        return Order::create($attrs + [
            'invoice_no' => Order::nextInvoiceNo(),
            'customer_id' => $c->id,
            'status' => 'new',
            'customer_name' => $c->name,
            'phone' => $c->phone,
            'address' => 'شارع التحرير، الدقي',
            'subtotal' => 360,
            'total' => 430,
            'shipping_fee' => 70,
        ]);
    }

    private function staff(string $role): User
    {
        return User::factory()->create()->assignRole($role);
    }

    public function test_register_creates_account_with_hashed_password_and_logs_in(): void
    {
        $this->post(route('account.store'), ['name' => 'سارة أحمد', 'phone' => '+20 100 123 4567', 'password' => 'secret12'])
            ->assertRedirect(route('account.home'));

        $c = Customer::where('phone', '01001234567')->firstOrFail();
        $this->assertTrue(Hash::check('secret12', $c->password));
        $this->assertNotSame('secret12', $c->getRawOriginal('password'));
        $this->assertNotNull($c->registered_at);
        $this->assertMatchesRegularExpression('/^\d{6}$/', $c->verify_code);
        $this->assertAuthenticatedAs($c, 'customer');
        $this->assertGuest('web'); // never a dashboard user
    }

    public function test_guest_customer_claims_her_row_but_old_orders_wait_for_verification(): void
    {
        $c = Customer::create(['name' => 'منى', 'phone' => '01112223334']);
        $old = $this->order($c, ['created_at' => now()->subWeek()]);

        $this->post(route('account.store'), ['name' => 'منى', 'phone' => '01112223334', 'password' => 'secret12'])->assertRedirect();
        $this->assertSame(1, Customer::where('phone', '01112223334')->count());

        $this->get(route('account.home'))->assertInertia(fn (Assert $p) => $p->component('store/account/index')
            ->where('customer.verified', false)
            ->has('orders', 0)
            ->where('hidden_orders', 1));

        $c->refresh()->forceFill(['phone_verified_at' => now()])->save();

        $this->actingAs($c->fresh(), 'customer')->get(route('account.home'))->assertInertia(fn (Assert $p) => $p
            ->has('orders', 1)
            ->where('orders.0.invoice_no', $old->invoice_no)
            ->where('customer.verify_code', null)
            ->missing('orders.0.address'));
    }

    public function test_register_rejects_a_number_that_already_has_an_account(): void
    {
        Customer::create(['name' => 'هدى', 'phone' => '01223334445', 'password' => 'first123']);

        $this->post(route('account.store'), ['name' => 'حد تاني', 'phone' => '01223334445', 'password' => 'hacker12'])
            ->assertSessionHasErrors('phone');
        $this->assertTrue(Hash::check('first123', Customer::where('phone', '01223334445')->value('password')));
    }

    public function test_login_logout_and_guest_records_cannot_log_in(): void
    {
        Customer::create(['name' => 'ضيفة', 'phone' => '01550001112']); // no password
        $c = Customer::create(['name' => 'ريم', 'phone' => '01003334445', 'password' => 'secret12']);

        $this->post(route('account.authenticate'), ['phone' => '01550001112', 'password' => ''])->assertSessionHasErrors('password');
        $this->post(route('account.authenticate'), ['phone' => '01550001112', 'password' => 'anything'])->assertSessionHasErrors('phone');
        $this->assertGuest('customer');

        $this->post(route('account.authenticate'), ['phone' => '٠١٠٠٣٣٣٤٤٤٥', 'password' => 'secret12'])->assertRedirect(route('account.home'));
        $this->assertAuthenticatedAs($c, 'customer');
        $this->assertNotNull($c->fresh()->last_login_at);

        $this->post(route('account.logout'))->assertRedirect(route('home'));
        $this->assertGuest('customer');
    }

    public function test_login_is_rate_limited_per_number(): void
    {
        Customer::create(['name' => 'ريم', 'phone' => '01003334445', 'password' => 'secret12']);
        for ($i = 0; $i < 5; $i++) {
            $this->post(route('account.authenticate'), ['phone' => '01003334445', 'password' => 'wrong'.$i]);
        }
        $this->post(route('account.authenticate'), ['phone' => '01003334445', 'password' => 'secret12'])
            ->assertSessionHasErrors('phone');
        $this->assertStringStartsWith('محاولات كتير', session('errors')->first('phone'));
        $this->assertGuest('customer');
    }

    public function test_account_pages_need_customer_login_and_admin_login_is_not_enough(): void
    {
        $this->get(route('account.home'))->assertRedirect(route('account.login'));
        $this->actingAs($this->staff('owner'));
        $this->get(route('account.home'))->assertRedirect(route('account.login'));
    }

    public function test_signed_in_customer_is_sent_from_login_to_her_account(): void
    {
        $c = Customer::create(['name' => 'ريم', 'phone' => '01003334445', 'password' => 'secret12']);
        $this->actingAs($c, 'customer')->get(route('account.login'))->assertRedirect(route('account.home'));
    }

    public function test_change_password_requires_current_one(): void
    {
        $c = Customer::create(['name' => 'ريم', 'phone' => '01003334445', 'password' => 'secret12', 'password_is_temporary' => true]);
        $this->actingAs($c, 'customer');

        $this->put(route('account.password'), ['current_password' => 'nope', 'password' => 'newpass1'])->assertSessionHasErrors('current_password');
        $this->put(route('account.password'), ['current_password' => 'secret12', 'password' => 'newpass1'])->assertSessionHasNoErrors();

        $c->refresh();
        $this->assertTrue(Hash::check('newpass1', $c->password));
        $this->assertFalse($c->password_is_temporary);
    }

    public function test_staff_sets_temporary_password_and_gets_whatsapp_link_to_the_same_number(): void
    {
        $c = Customer::create(['name' => 'ريم', 'phone' => '01003334445', 'password' => 'secret12']);
        $this->actingAs($this->staff('order_followup'));

        $this->post(route('admin.customers.temporary-password', $c))->assertRedirect()->assertSessionHas('account_message');
        $msg = session('account_message');

        $c->refresh();
        $this->assertTrue($c->password_is_temporary);
        $this->assertTrue(Hash::check($msg['password'], $c->password));
        $this->assertStringStartsWith('https://wa.me/201003334445?text=', $msg['url']);
        $this->assertStringContainsString($msg['password'], urldecode($msg['url']));

        // the old password no longer works, the temporary one does
        auth()->guard('web')->logout();
        $this->post(route('account.authenticate'), ['phone' => '01003334445', 'password' => 'secret12'])->assertSessionHasErrors('phone');
        $this->post(route('account.authenticate'), ['phone' => '01003334445', 'password' => $msg['password']])->assertRedirect(route('account.home'));
    }

    public function test_staff_can_create_an_account_for_a_guest_and_confirm_the_number(): void
    {
        $c = Customer::create(['name' => 'منى', 'phone' => '01112223334']);
        $this->actingAs($this->staff('manager'));

        $this->post(route('admin.customers.temporary-password', $c))->assertRedirect();
        $this->assertTrue($c->fresh()->hasAccount());

        $this->patch(route('admin.customers.verification', $c), ['verified' => true])->assertRedirect();
        $this->assertTrue($c->fresh()->isVerified());

        $this->get(route('admin.customers.show', $c))->assertInertia(fn (Assert $p) => $p
            ->where('account.exists', true)
            ->where('account.can_manage', true)
            ->whereNot('account.verified_at', null));
    }

    public function test_account_actions_need_the_accounts_permission(): void
    {
        $c = Customer::create(['name' => 'منى', 'phone' => '01112223334', 'password' => 'secret12', 'verify_code' => '123456']);
        $this->actingAs($this->staff('data_entry'));

        $this->post(route('admin.customers.temporary-password', $c))->assertForbidden();
        $this->patch(route('admin.customers.verification', $c), ['verified' => true])->assertForbidden();
        $this->get(route('admin.customers.show', $c))->assertInertia(fn (Assert $p) => $p
            ->where('account.verify_code', null)
            ->where('account.can_manage', false));
        $this->assertTrue(Hash::check('secret12', $c->fresh()->password));
    }

    public function test_checkout_is_prefilled_for_a_signed_in_customer_and_thanks_offers_an_account(): void
    {
        $c = Customer::create(['name' => 'ريم', 'phone' => '01003334445', 'password' => 'secret12', 'address' => 'المعادي']);
        $this->actingAs($c, 'customer')->get(route('checkout'))
            ->assertInertia(fn (Assert $p) => $p->where('saved.phone', '01003334445')->where('saved.address', 'المعادي')->missing('saved.password'));

        auth()->guard('customer')->logout();
        $order = $this->order(Customer::create(['name' => 'منى', 'phone' => '01112223334']));
        $url = URL::temporarySignedRoute('order.thanks', now()->addDay(), ['order' => $order->invoice_no]);
        $this->get($url)->assertInertia(fn (Assert $p) => $p->where('account.exists', false)->where('account.phone', '01112223334'));
    }

    public function test_account_home_lists_orders_with_tracking_and_reorder_data(): void
    {
        $c = Customer::create(['name' => 'ريم', 'phone' => '01003334445', 'password' => 'secret12', 'phone_verified_at' => now()]);
        $order = $this->order($c, ['status' => 'shipped']);
        $order->statusLogs()->create(['to_status' => 'new']);
        $order->statusLogs()->create(['from_status' => 'new', 'to_status' => 'confirmed']);
        $order->statusLogs()->create(['from_status' => 'confirmed', 'to_status' => 'shipped']);
        $variant = ProductVariant::whereHas('product', fn ($q) => $q->where('is_active', true))->firstOrFail();
        $order->items()->create(['product_variant_id' => $variant->id, 'sku' => $variant->sku, 'product_name' => 'x', 'color' => $variant->color, 'qty' => 2, 'unit_price' => 180]);

        $this->actingAs($c, 'customer')->get(route('account.home'))->assertInertia(fn (Assert $p) => $p
            ->where('orders.0.status_label', 'في الطريق')
            ->has('orders.0.reached.confirmed')
            ->has('orders.0.reached.shipped')
            ->where('orders.0.items.0.variant_id', $variant->id)
            ->where('orders.0.items.0.available', true)
            ->where('orders.0.track_url', fn ($u) => str_contains($u, '/t/'.$order->id) && str_contains($u, 'signature=')));
    }
}
