<?php

namespace Tests\Feature\Store;

use App\Models\ProductVariant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StorefrontTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_home_page(): void
    {
        $this->get('/')->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('store/home')
            ->has('categories')->has('offers')->has('products'));
    }

    public function test_category_page(): void
    {
        $this->get('/c/khimar')->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('store/category')
            ->where('category.slug', 'khimar')
            ->has('products'));
    }

    public function test_offers_page(): void
    {
        $this->get('/offers')->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('store/category')
            ->where('category.slug', 'offers')
            ->has('products'));
    }

    public function test_unknown_category_or_product_is_404(): void
    {
        $this->get('/c/nope')->assertNotFound();
        $this->get('/p/nope')->assertNotFound();
    }

    public function test_product_page_does_not_expose_cost(): void
    {
        $response = $this->get('/p/khimar-round')->assertOk();

        $response->assertInertia(fn (Assert $p) => $p
            ->component('store/product')
            ->where('product.slug', 'khimar-round')
            ->has('product.variants')
            ->has('related'));

        $page = $response->viewData('page');
        $this->assertStringNotContainsString('cost', json_encode($page['props'], JSON_UNESCAPED_UNICODE));
    }

    public function test_bag_returns_variants_without_cost(): void
    {
        $ids = ProductVariant::orderBy('id')->limit(2)->pluck('id');

        $response = $this->getJson('/bag?ids='.$ids->implode(','))->assertOk();

        $this->assertCount(2, $response->json());
        $this->assertSame($ids->all(), collect($response->json())->pluck('id')->sort()->values()->all());
        $this->assertStringNotContainsString('cost', $response->getContent());
    }
}
