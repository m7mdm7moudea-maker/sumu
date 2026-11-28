<?php

namespace Tests\Feature\Store;

use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SortingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function cards(string $url): array
    {
        $out = [];
        $this->get($url)->assertOk()->assertInertia(function (Assert $p) use (&$out) {
            $out = $p->toArray()['props'];
        });

        return $out;
    }

    private function ids(string $url): array
    {
        return array_column($this->cards($url)['products'], 'id');
    }

    private function sell(Product $product, int $qty, string $status = 'new'): void
    {
        static $n = 9000;
        $customer = Customer::create(['name' => 'س', 'phone' => '010'.(++$n).'000']);
        $order = Order::create([
            'invoice_no' => Order::nextInvoiceNo(), 'customer_id' => $customer->id, 'status' => $status,
            'customer_name' => 'س', 'phone' => $customer->phone, 'address' => 'x',
            'subtotal' => 100, 'total' => 100,
        ]);
        $variant = $product->variants()->firstOrFail();
        OrderItem::create([
            'order_id' => $order->id, 'product_variant_id' => $variant->id, 'sku' => $variant->sku,
            'product_name' => 'x', 'color' => 'x', 'qty' => $qty, 'unit_price' => 100,
        ]);
    }

    public function test_price_sorting(): void
    {
        // price-on-request items are pushed to the end, so only the priced ones are compared
        $priced = fn (string $url) => array_column(array_filter($this->cards($url)['products'], fn ($c) => ! $c['price_on_request']), 'price');
        $asc = $priced('/c/khimar?sort=price_asc');
        $desc = $priced('/c/khimar?sort=price_desc');

        $sorted = $asc;
        sort($sorted);
        $this->assertSame($sorted, $asc);
        $this->assertSame(array_reverse($sorted), $desc);
        $this->assertGreaterThan(1, count($asc));
    }

    public function test_popular_uses_sold_quantities_and_ignores_cancelled(): void
    {
        $ids = $this->ids('/c/khimar');
        $this->assertGreaterThan(1, count($ids));
        $first = Product::findOrFail($ids[0]);
        $last = Product::findOrFail(end($ids));

        // the featured-first product only has cancelled / returned sales; the last one has real sales
        $this->sell($first, 50, 'cancelled');
        $this->sell($first, 50, 'return_received');
        $this->sell($last, 3);

        $popular = $this->ids('/c/khimar?sort=popular');
        $this->assertSame($last->id, $popular[0]);
        // everything else keeps featured order after the sold one
        $this->assertSame(array_values(array_diff($ids, [$last->id])), array_slice($popular, 1));
        $this->assertSame('popular', $this->cards('/c/khimar?sort=popular')['sort']);
    }

    public function test_newest_sorts_by_created_at(): void
    {
        $ids = $this->ids('/c/khimar');
        Product::whereKey($ids[1])->update(['created_at' => now()->addDay()]);

        $this->assertSame($ids[1], $this->ids('/c/khimar?sort=newest')[0]);
    }

    public function test_invalid_sort_falls_back_to_featured(): void
    {
        $featured = $this->ids('/c/khimar');

        $this->assertSame($featured, $this->ids('/c/khimar?sort=hax;drop'));
        $this->assertSame($featured, $this->ids('/c/khimar?sort[]=price_asc'));
        $this->assertSame('featured', $this->cards('/c/khimar?sort=nope')['sort']);
    }

    public function test_offers_page_accepts_sort(): void
    {
        $this->get('/offers?sort=price_desc')->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('store/category')
            ->where('sort', 'price_desc')
            ->has('products'));

        $prices = array_column($this->cards('/offers?sort=price_desc')['products'], 'price');
        $sorted = $prices;
        rsort($sorted);
        $this->assertSame($sorted, $prices);
    }
}
