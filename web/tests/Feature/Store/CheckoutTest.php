<?php

namespace Tests\Feature\Store;

use App\Models\Customer;
use App\Models\Governorate;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusLog;
use App\Models\ProductVariant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class CheckoutTest extends TestCase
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

    private function payload(array $overrides = []): array
    {
        $v = $this->variants;

        return array_merge([
            'name' => 'منى أحمد',
            'phone' => '01012345678',
            'governorate_id' => $this->cairo->id,
            'address' => '12 شارع التحرير، الدقي',
            'payment_method' => 'cod',
            'items' => [
                ['variant_id' => $v[0]->id, 'qty' => 2],
                ['variant_id' => $v[1]->id, 'qty' => 1],
            ],
        ], $overrides);
    }

    private function place(array $overrides = [])
    {
        return $this->post(route('checkout.store'), $this->payload($overrides));
    }

    public function test_places_an_order_and_redirects_to_signed_thanks_url(): void
    {
        $v = $this->variants;
        $response = $this->place();

        $order = Order::firstOrFail();
        $response->assertRedirect();
        $url = $response->headers->get('Location');
        $this->assertStringContainsString("/order/{$order->invoice_no}/thanks", $url);
        $this->assertStringContainsString('signature=', $url);

        $subtotal = $v[0]->price * 2 + $v[1]->price;
        $this->assertSame(166, $order->invoice_no);
        $this->assertSame($subtotal, $order->subtotal);
        $this->assertSame((int) $this->cairo->shipping_fee, $order->shipping_fee);
        $this->assertSame($subtotal + (int) $this->cairo->shipping_fee, $order->total);
        $this->assertSame('new', $order->status);
        $this->assertSame('website', $order->source);

        $this->assertSame(2, OrderItem::count());
        $item = $order->items->firstWhere('product_variant_id', $v[0]->id);
        $this->assertSame(2, $item->qty);
        $this->assertSame($v[0]->price, $item->unit_price);
        $this->assertSame($v[0]->cost, $item->unit_cost);

        $this->assertSame(1, OrderStatusLog::count());
        $this->assertSame(1, Customer::count());

        $this->get($url)->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('store/thanks')->where('order.invoice_no', 166));
    }

    public function test_second_order_from_same_phone_reuses_customer(): void
    {
        $this->place();
        $this->place(['name' => 'منى أحمد علي']);

        $this->assertSame(1, Customer::count());
        $this->assertSame([166, 167], Order::orderBy('id')->pluck('invoice_no')->all());
        $this->assertCount(1, Order::pluck('customer_id')->unique());
    }

    public function test_client_sent_prices_are_ignored(): void
    {
        $v = $this->variants[0];
        $this->place([
            'items' => [['variant_id' => $v->id, 'qty' => 1, 'price' => 1, 'unit_price' => 1, 'cost' => 0]],
            'price' => 1, 'total' => 1, 'shipping_fee' => 0,
        ]);

        $order = Order::firstOrFail();
        $this->assertSame($v->price, $order->subtotal);
        $this->assertSame($v->price + (int) $this->cairo->shipping_fee, $order->total);
        $this->assertSame($v->price, $order->items->first()->unit_price);
    }

    public static function phoneInputs(): array
    {
        return [
            'arabic-indic' => ['٠١٠١٢٣٤٥٦٧٨'],
            'plus 20 with spaces' => ['+20 101 234 5678'],
        ];
    }

    #[DataProvider('phoneInputs')]
    public function test_phone_is_normalized(string $input): void
    {
        $this->place(['phone' => $input])->assertSessionHasNoErrors();

        $this->assertSame('01012345678', Order::firstOrFail()->phone);
        $this->assertSame('01012345678', Customer::firstOrFail()->phone);
    }

    public static function invalidInputs(): array
    {
        return [
            'missing name' => [['name' => ''], 'name'],
            'missing phone' => [['phone' => ''], 'phone'],
            'missing address' => [['address' => ''], 'address'],
            'missing governorate' => [['governorate_id' => null], 'governorate_id'],
            'invalid phone' => [['phone' => '0123'], 'phone'],
            'phone_alt same as phone' => [['phone_alt' => '01012345678'], 'phone_alt'],
            'empty items' => [['items' => []], 'items'],
            'honeypot filled' => [['website' => 'http://spam.test'], 'website'],
            'deposit without receipt' => [['payment_method' => 'deposit'], 'deposit_receipt'],
        ];
    }

    #[DataProvider('invalidInputs')]
    public function test_validation_errors(array $override, string $errorKey): void
    {
        $this->place($override)->assertSessionHasErrors($errorKey);
        $this->assertSame(0, Order::count());
    }

    public function test_qty_above_max_is_rejected(): void
    {
        $items = [['variant_id' => $this->variants[0]->id, 'qty' => config('store.max_qty') + 1]];
        $this->place(['items' => $items])->assertSessionHasErrors('items.0.qty');
        $this->assertSame(0, Order::count());
    }

    public function test_inactive_variant_is_rejected(): void
    {
        $v = $this->variants[0];
        $v->update(['is_active' => false]);

        $this->place(['items' => [['variant_id' => $v->id, 'qty' => 1]]])
            ->assertSessionHasErrors('items.0.variant_id');
        $this->assertSame(0, Order::count());
    }

    public function test_deposit_with_receipt_is_saved(): void
    {
        Storage::fake('local');

        $this->place([
            'payment_method' => 'deposit',
            // 1x1 PNG built from bytes so the test does not need the GD extension.
            'deposit_receipt' => UploadedFile::fake()->createWithContent('receipt.png', base64_decode(
                'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
            )),
        ])->assertSessionHasNoErrors();

        $order = Order::firstOrFail();
        $this->assertSame('deposit', $order->payment_method);
        $this->assertNotNull($order->deposit_receipt);
        Storage::disk('local')->assertExists($order->deposit_receipt);
    }

    public function test_non_image_receipt_is_rejected(): void
    {
        Storage::fake('local');

        $this->place([
            'payment_method' => 'deposit',
            'deposit_receipt' => UploadedFile::fake()->create('r.pdf', 10, 'application/pdf'),
        ])->assertSessionHasErrors('deposit_receipt');
    }

    public function test_qty_above_stock_is_rejected(): void
    {
        $v = $this->variants[0];
        $v->update(['stock' => 1]);

        $this->place(['items' => [['variant_id' => $v->id, 'qty' => 2]]])->assertSessionHasErrors('items');

        $this->assertSame(0, Order::count());
        $this->assertSame(1, $v->fresh()->stock);
    }

    public function test_stock_is_decremented_on_success(): void
    {
        $v = $this->variants[0];
        $v->update(['stock' => 3]);

        $this->place(['items' => [['variant_id' => $v->id, 'qty' => 2]]])->assertSessionHasNoErrors();

        $this->assertSame(1, $v->fresh()->stock);
    }

    public function test_duplicate_lines_are_merged(): void
    {
        $v = $this->variants[0];
        $this->place(['items' => [
            ['variant_id' => $v->id, 'qty' => 1],
            ['variant_id' => $v->id, 'qty' => 2],
        ]]);

        $order = Order::firstOrFail();
        $this->assertCount(1, $order->items);
        $this->assertSame(3, $order->items->first()->qty);
        $this->assertSame($v->price * 3, $order->subtotal);
    }

    public function test_thanks_page_requires_valid_signature(): void
    {
        $this->place();

        $this->get('/order/166/thanks')->assertForbidden();
        $this->get('/order/166/thanks?signature=bogus')->assertForbidden();
    }

    public function test_sixth_order_within_ten_minutes_is_rate_limited(): void
    {
        foreach (range(1, 5) as $ignored) {
            $this->place()->assertRedirect();
        }

        $this->place()->assertStatus(429);
        $this->assertSame(5, Order::count());
    }

    public function test_registration_is_disabled(): void
    {
        $this->get('/register')->assertNotFound();
    }
}
