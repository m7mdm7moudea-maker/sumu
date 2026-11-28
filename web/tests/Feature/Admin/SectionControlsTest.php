<?php

namespace Tests\Feature\Admin;

use App\Models\PageLayout;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Data the section controls (products / colours pickers) depend on, and that saved picks survive the round trip. */
class SectionControlsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function manager(): User
    {
        return tap(User::factory()->create()->assignRole('manager'), fn ($u) => $this->actingAs($u));
    }

    public function test_home_exposes_every_coloured_photo_and_picker_data_only_to_staff(): void
    {
        $this->get('/')->assertInertia(fn (Assert $p) => $p
            ->has('paletteAll')
            ->where('picker', null));

        $this->manager();
        $this->get('/')->assertInertia(fn (Assert $p) => $p
            ->has('picker.products.0', fn (Assert $x) => $x->hasAll(['id', 'slug', 'name', 'code', 'image', 'colors'])->etc()));
    }

    public function test_palette_all_has_one_entry_per_variant_with_product_context(): void
    {
        $all = $this->get('/')->viewData('page')['props']['paletteAll'];
        $this->assertNotEmpty($all);
        $this->assertSame(count($all), count(array_unique(array_column($all, 'variant'))));
        foreach ($all as $c) {
            $this->assertNotEmpty($c['image']);
            $this->assertNotEmpty($c['product_name']);
        }
        // the automatic strip is a unique-by-name subset of it
        $strip = $this->get('/')->viewData('page')['props']['palette'];
        $this->assertEmpty(array_diff(array_column($strip, 'variant'), array_column($all, 'variant')));
    }

    public function test_inactive_products_and_colours_are_never_resolvable(): void
    {
        $props = $this->get('/')->viewData('page')['props'];
        $victim = Product::whereIn('id', array_column($props['paletteAll'], 'variant') ? collect($props['products'])->pluck('id') : [])
            ->get()->first(fn ($p) => collect($props['paletteAll'])->contains('product', $p->slug));
        $this->assertNotNull($victim);

        $victim->update(['is_active' => false]);

        $after = $this->get('/')->viewData('page')['props'];
        $this->assertNotContains($victim->id, array_column($after['products'], 'id'));
        $this->assertNotContains($victim->slug, array_column($after['paletteAll'], 'product'));

        $this->manager();
        $staff = $this->get('/')->viewData('page')['props'];
        $this->assertNotContains($victim->id, array_column($staff['picker']['products'], 'id'));
    }

    public function test_a_single_inactive_colour_leaves_the_palette_but_not_the_product(): void
    {
        $props = $this->get('/')->viewData('page')['props'];
        $entry = $props['paletteAll'][0];
        \App\Models\ProductVariant::whereKey($entry['variant'])->update(['is_active' => false]);

        $after = $this->get('/')->viewData('page')['props'];
        $this->assertNotContains($entry['variant'], array_column($after['paletteAll'], 'variant'));
        $this->assertContains($entry['product'], array_column($after['products'], 'slug'));
    }

    public function test_picked_ids_keep_their_order_through_save_and_publish(): void
    {
        $props = $this->get('/')->viewData('page')['props'];
        $ids = array_reverse(array_slice(array_column($props['products'], 'id'), 0, 3));
        $variants = array_reverse(array_slice(array_column($props['paletteAll'], 'variant'), 0, 3));

        $this->manager();
        $sections = [
            ['id' => 'prods', 'type' => 'royal.products', 'props' => ['source' => 'picked', 'picked' => $ids, 'allHref' => '/offers', 'allText' => ['ar' => 'كل القطع']]],
            ['id' => 'cols', 'type' => 'royal.colors', 'props' => ['source' => 'picked', 'picked' => $variants, 'limit' => 0]],
        ];
        $this->put(route('admin.content.draft', ['home', 'royal']), ['sections' => $sections])->assertRedirect();
        $this->post(route('admin.content.publish', ['home', 'royal']))->assertRedirect();

        $saved = PageLayout::where(['page' => 'home', 'theme' => 'royal'])->firstOrFail()->published;
        $this->assertSame($ids, $saved[0]['props']['picked']);
        $this->assertSame($variants, $saved[1]['props']['picked']);
        $this->assertSame('/offers', $saved[0]['props']['allHref']);
    }

    public function test_hub_hands_the_pickers_the_catalog(): void
    {
        $this->manager();
        $this->get(route('admin.content.index'))->assertInertia(fn (Assert $p) => $p
            ->has('lookups.paletteAll')
            ->has('lookups.picker.products.0', fn (Assert $x) => $x->hasAll(['id', 'slug', 'name', 'code', 'image', 'colors'])->etc()));
    }

    public function test_unsafe_link_targets_in_the_new_link_fields_are_dropped(): void
    {
        $this->manager();
        $sections = [['id' => 'prods', 'type' => 'royal.products', 'props' => ['allHref' => 'javascript:alert(1)', 'logoImage' => 'https://evil.test/x.png']]];
        $this->put(route('admin.content.draft', ['home', 'royal']), ['sections' => $sections])->assertRedirect();
        $props = PageLayout::where(['page' => 'home', 'theme' => 'royal'])->firstOrFail()->draft[0]['props'];
        $this->assertSame('', $props['allHref']);
        $this->assertSame('', $props['logoImage']);
    }
}
