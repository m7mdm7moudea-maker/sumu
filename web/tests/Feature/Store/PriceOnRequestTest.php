<?php

namespace Tests\Feature\Store;

use App\Models\Governorate;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Price 0 = "price on request": visible and browsable, but never orderable from the website. */
class PriceOnRequestTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function asked(): Product
    {
        return Product::where('code', 'HRM')->firstOrFail();
    }

    public function test_seeded_price_zero_products_are_active_and_flagged(): void
    {
        $codes = ['HRM', 'FRS', 'NQT', 'SKR', 'ACW', 'ACG'];
        $this->assertSame(6, Product::whereIn('code', $codes)->where('is_active', true)->where('price', 0)->count());

        $this->get('/p/'.$this->asked()->slug)->assertOk()->assertInertia(fn (Assert $p) => $p
            ->where('product.price_on_request', true)
            ->where('product.price', 0)
            ->where('product.variants.0.price_on_request', true)
            ->missing('meta.price'));
    }

    public function test_priced_product_is_not_flagged(): void
    {
        $slug = Product::where('price', '>', 0)->where('is_active', true)->value('slug');

        $this->get('/p/'.$slug)->assertOk()->assertInertia(fn (Assert $p) => $p
            ->where('product.price_on_request', false)
            ->has('meta.price'));
    }

    public function test_model_helpers(): void
    {
        $this->assertTrue($this->asked()->priceOnRequest());
        $this->assertTrue($this->asked()->variants->first()->priceOnRequest());
        $this->assertFalse(ProductVariant::where('price', '>', 0)->first()->priceOnRequest());
    }

    public function test_category_pages_list_them_and_hidden_categories_appear(): void
    {
        foreach (['skirts', 'accessories'] as $slug) {
            $this->get("/c/$slug")->assertOk()->assertInertia(fn (Assert $p) => $p
                ->where('products.0.price_on_request', true));
        }

        $this->get('/')->assertInertia(fn (Assert $p) => $p
            ->where('store.categories', fn ($cats) => collect($cats)->pluck('slug')->contains('skirts') && collect($cats)->pluck('slug')->contains('accessories')));
    }

    public function test_price_sorting_puts_them_last_in_both_directions(): void
    {
        foreach (['price_asc', 'price_desc'] as $sort) {
            $this->get("/c/khimar?sort=$sort")->assertOk()->assertInertia(function (Assert $p) {
                $flags = array_column($p->toArray()['props']['products'], 'price_on_request');
                $this->assertContains(true, $flags);
                $this->assertSame([true], array_values(array_unique(array_slice($flags, array_search(true, $flags)))), 'asked items are contiguous at the end');
            });
        }
    }

    public function test_cannot_be_checked_out_and_bag_marks_it_unavailable(): void
    {
        $variant = $this->asked()->variants->first();

        $this->post(route('checkout.store'), [
            'name' => 'منى أحمد', 'phone' => '01012345678', 'governorate_id' => Governorate::first()->id,
            'address' => '12 شارع التحرير، الدقي', 'payment_method' => 'cod',
            'items' => [['variant_id' => $variant->id, 'qty' => 1]],
        ])->assertSessionHasErrors(['items' => 'المنتج ده سعره عند الطلب — اسألي عنه على واتساب']);
        $this->assertDatabaseCount('orders', 0);

        $this->getJson(route('bag', ['ids' => $variant->id]))->assertOk()
            ->assertJsonPath('0.available', false)
            ->assertJsonPath('0.price_on_request', true);
    }

    public function test_labels_are_overridable_from_settings(): void
    {
        $this->get('/')->assertInertia(fn (Assert $p) => $p
            ->where('store.labels.price_on_request', 'السعر عند الطلب')
            ->where('store.labels.ask_price', 'اسألي عن السعر على واتساب')
            ->where('store.labels.offer', 'عرض خاص')
            ->where('store.labels.sold_out', 'نفدت الكمية'));

        Setting::put('store_texts', [
            'price_on_request' => ['ar' => 'اتصلي بنا للسعر', 'en' => 'Call for price'],
            'badge_offer' => ['ar' => 'تخفيض', 'en' => ''],
        ]);

        $this->get('/')->assertInertia(fn (Assert $p) => $p
            ->where('store.labels.price_on_request', 'اتصلي بنا للسعر')
            ->where('store.labels.offer', 'تخفيض'));
        $this->get('/?lang=en')->assertInertia(fn (Assert $p) => $p
            ->where('store.labels.price_on_request', 'Call for price')
            ->where('store.labels.sold_out', 'Sold out'));
    }
}
