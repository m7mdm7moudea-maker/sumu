<?php

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CatalogAdminTest extends TestCase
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

    private function png(string $name): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, base64_decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="));
    }

    private function payload(array $over = []): array
    {
        return array_merge([
            'category_id' => Category::first()->id,
            'name' => 'حجاب جديد',
            'name_en' => 'Brand New Scarf',
            'code' => 'NEW-S',
            'price' => 250,
            'compare_at_price' => 300,
            'is_active' => false,
            'variants' => [
                ['color' => 'أسود', 'color_en' => 'Black', 'color_hex' => '#000000', 'cost' => 100, 'stock' => 5, 'is_active' => true],
                ['color' => 'بيج', 'price' => 260, 'is_active' => true],
            ],
        ], $over);
    }

    public function test_create_product_with_colours_generates_unique_slug_and_skus(): void
    {
        $this->as('owner');
        Setting::put('product_code_mode', 'manual');

        $res = $this->post(route('admin.products.store'), $this->payload());
        $product = Product::where('name', 'حجاب جديد')->firstOrFail();
        $res->assertRedirect(route('admin.products.edit', $product));

        $this->assertSame('brand-new-scarf', $product->slug);
        $this->assertFalse($product->is_active);
        $this->assertEquals(['NEW-S-001', 'NEW-S-002'], $product->variants()->orderBy('id')->pluck('sku')->all());
        $this->assertSame(250, $product->variants()->where('color', 'أسود')->first()->price); // defaults to product price
        $this->assertSame(260, $product->variants()->where('color', 'بيج')->first()->price);
        $this->assertNull($product->variants()->where('color', 'بيج')->first()->stock);

        // same English name + same prefix again: slug and SKUs stay unique
        $this->post(route('admin.products.store'), $this->payload(['name' => 'حجاب تاني', 'code' => 'NEW-S2']))->assertSessionHasNoErrors();
        $second = Product::where('name', 'حجاب تاني')->firstOrFail();
        $this->assertSame('brand-new-scarf-2', $second->slug);
        $this->assertEmpty(array_intersect($product->variants->pluck('sku')->all(), $second->variants->pluck('sku')->all()));
        $this->assertSame(ProductVariant::count(), ProductVariant::distinct('sku')->count('sku'));
    }

    public function test_arabic_only_name_falls_back_to_id_slug(): void
    {
        $this->as('manager');

        $this->post(route('admin.products.store'), $this->payload(['name_en' => null]))->assertSessionHasNoErrors();
        $product = Product::where('name', 'حجاب جديد')->firstOrFail();

        $this->assertSame('p-'.$product->id, $product->slug);
        $this->assertSame($product->code.'-001', $product->variants()->orderBy('id')->first()->sku);
    }

    public function test_create_requires_a_colour_and_valid_category(): void
    {
        $this->as('owner');

        $this->post(route('admin.products.store'), $this->payload(['variants' => []]))->assertSessionHasErrors('variants');
        $this->post(route('admin.products.store'), $this->payload(['category_id' => 99999]))->assertSessionHasErrors('category_id');
    }

    public function test_non_owner_cannot_set_cost(): void
    {
        $this->as('manager');

        $this->post(route('admin.products.store'), $this->payload())->assertSessionHasNoErrors();

        $this->assertSame(0, (int) Product::where('name', 'حجاب جديد')->first()->variants()->max('cost'));
    }

    public function test_add_colour_to_existing_product(): void
    {
        $this->as('owner');
        $product = Product::has('variants')->firstOrFail();
        $before = $product->variants()->count();

        $this->post(route('admin.products.variants.store', $product), ['color' => 'لون جديد', 'color_hex' => '#112233', 'stock' => 4, 'is_active' => true])
            ->assertSessionHasNoErrors();

        $v = $product->variants()->where('color', 'لون جديد')->firstOrFail();
        $this->assertSame($before + 1, $product->variants()->count());
        $this->assertSame($product->price, $v->price);
        $this->assertSame(4, $v->stock);
        $this->assertSame(ProductVariant::count(), ProductVariant::distinct('sku')->count('sku'));
    }

    public function test_remove_colour_unlinks_images_and_is_blocked_when_ordered(): void
    {
        $this->as('owner');
        $product = Product::has('variants', '>=', 2)->firstOrFail();
        [$keep, $free] = $product->variants;

        $image = ProductImage::create(['product_id' => $product->id, 'product_variant_id' => $free->id, 'path' => 'products/x.jpg', 'sort' => 1]);
        $this->delete(route('admin.products.variants.destroy', $free))->assertSessionHasNoErrors();
        $this->assertModelMissing($free);
        $this->assertNull($image->fresh()->product_variant_id);

        // ordered colour: blocked, still there
        $customer = Customer::create(['name' => 'س', 'phone' => '01000000000']);
        $order = Order::create(['invoice_no' => 9001, 'customer_id' => $customer->id, 'status' => 'new', 'customer_name' => 'س', 'phone' => '01000000000', 'address' => 'ع', 'subtotal' => 100, 'total' => 100]);
        OrderItem::create(['order_id' => $order->id, 'product_variant_id' => $keep->id, 'sku' => $keep->sku, 'product_name' => $product->name, 'color' => $keep->color, 'qty' => 1, 'unit_price' => 100]);
        $this->delete(route('admin.products.variants.destroy', $keep))->assertSessionHasErrors('variant');
        $this->assertModelExists($keep);
    }

    public function test_cannot_remove_the_last_colour(): void
    {
        $this->as('owner');
        $product = Product::has('variants', '>=', 1)->firstOrFail();
        $product->variants()->orderBy('id')->get()->slice(1)->each->delete();

        $this->delete(route('admin.products.variants.destroy', $product->variants()->first()))->assertSessionHasErrors('variant');
        $this->assertSame(1, $product->variants()->count());
    }

    public function test_change_product_category(): void
    {
        $this->as('manager');
        $product = Product::with('variants')->firstOrFail();
        $other = Category::where('id', '!=', $product->category_id)->firstOrFail();

        $this->put(route('admin.products.update', $product), [
            'category_id' => $other->id,
            'code' => $product->code,
            'name' => $product->name,
            'name_en' => 'Changed',
            'price' => $product->price,
            'variants' => $product->variants->map(fn ($v) => ['id' => $v->id, 'color' => $v->color, 'price' => $v->price, 'is_active' => true])->all(),
        ])->assertSessionHasNoErrors();

        $this->assertSame($other->id, $product->fresh()->category_id);
        $this->assertSame('Changed', $product->fresh()->name_en);
    }

    public function test_category_crud_with_image(): void
    {
        Storage::fake('public');
        $this->as('owner');

        $this->get(route('admin.categories.index'))->assertOk();

        $this->post(route('admin.categories.store'), [
            'name' => 'قسم جديد', 'name_en' => 'New Section', 'image' => $this->png('c.png'), 'is_active' => true,
        ])->assertSessionHasNoErrors();
        $cat = Category::where('name', 'قسم جديد')->firstOrFail();
        $this->assertSame('new-section', $cat->slug);
        Storage::disk('public')->assertExists($cat->image);

        $old = $cat->image;
        $this->post(route('admin.categories.update', $cat), [
            '_method' => 'put', 'name' => 'قسم معدل', 'slug' => 'custom-slug', 'sort' => 9, 'is_active' => false, 'image' => $this->png('d.png'),
        ])->assertSessionHasNoErrors();
        $cat->refresh();
        $this->assertSame('custom-slug', $cat->slug);
        $this->assertFalse($cat->is_active);
        $this->assertSame(9, $cat->sort);
        Storage::disk('public')->assertMissing($old);
        Storage::disk('public')->assertExists($cat->image);

        // duplicate slug rejected, non-image rejected
        $this->post(route('admin.categories.store'), ['name' => 'تاني', 'slug' => 'custom-slug'])->assertSessionHasErrors('slug');
        $this->post(route('admin.categories.store'), ['name' => 'تالت', 'image' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf')])->assertSessionHasErrors('image');

        $this->delete(route('admin.categories.destroy', $cat))->assertSessionHasNoErrors();
        $this->assertModelMissing($cat);
    }

    public function test_category_with_products_cannot_be_deleted(): void
    {
        $this->as('owner');
        $cat = Product::firstOrFail()->category;

        $this->delete(route('admin.categories.destroy', $cat))->assertSessionHasErrors('category');
        $this->assertModelExists($cat);
    }

    public function test_data_entry_can_view_but_not_manage(): void
    {
        $this->as('data_entry');
        $product = Product::firstOrFail();
        $cat = Category::firstOrFail();

        $this->get(route('admin.categories.index'))->assertOk();
        $this->get(route('admin.products.create'))->assertForbidden();
        $this->post(route('admin.products.store'), $this->payload())->assertForbidden();
        $this->post(route('admin.products.variants.store', $product), ['color' => 'x'])->assertForbidden();
        $this->delete(route('admin.products.variants.destroy', $product->variants()->firstOrFail()))->assertForbidden();
        $this->post(route('admin.categories.store'), ['name' => 'x'])->assertForbidden();
        $this->put(route('admin.categories.update', $cat), ['name' => 'x'])->assertForbidden();
        $this->delete(route('admin.categories.destroy', $cat))->assertForbidden();
    }

    public function test_order_followup_cannot_even_view_categories(): void
    {
        $this->as('order_followup');

        $this->get(route('admin.categories.index'))->assertForbidden();
    }
}
