<?php

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Setting;
use App\Models\User;
use App\Support\ProductCodes;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductCodesTest extends TestCase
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

    private function payload(array $over = []): array
    {
        return array_merge([
            'category_id' => Category::where('code_prefix', 'KHM')->firstOrFail()->id,
            'name' => 'حجاب كودات',
            'price' => 250,
            'variants' => [['color' => 'أسود', 'is_active' => true], ['color' => 'بيج', 'is_active' => true]],
        ], $over);
    }

    private function updatePayload(Product $product, array $over = []): array
    {
        return array_merge([
            'category_id' => $product->category_id,
            'code' => $product->code,
            'name' => $product->name,
            'price' => $product->price,
        ], $over);
    }

    public function test_auto_mode_generates_category_code_and_colour_skus(): void
    {
        $this->as('owner');
        $cat = Category::where('code_prefix', 'KHM')->firstOrFail();
        $expected = ProductCodes::next($cat);

        // a client-supplied code is ignored in auto mode
        $this->post(route('admin.products.store'), $this->payload(['code' => 'HACK-1']))->assertSessionHasNoErrors();
        $product = Product::where('name', 'حجاب كودات')->firstOrFail();

        $this->assertSame($expected, $product->code);
        $this->assertMatchesRegularExpression('/^KHM-\d{3}$/', $product->code);
        $this->assertSame([$expected.'-001', $expected.'-002'], $product->variants()->orderBy('id')->pluck('sku')->all());

        $this->post(route('admin.products.store'), $this->payload(['name' => 'حجاب تاني']))->assertSessionHasNoErrors();
        $this->assertNotSame($expected, Product::where('name', 'حجاب تاني')->value('code'));
    }

    public function test_create_page_suggests_codes_per_category(): void
    {
        $this->as('owner');
        $cat = Category::where('code_prefix', 'KHM')->firstOrFail();

        $this->get(route('admin.products.create'))->assertInertia(fn ($page) => $page
            ->where('code_mode', 'auto')
            ->where('code_suggestions.'.$cat->id, ProductCodes::next($cat)));
    }

    public function test_manual_mode_requires_a_unique_well_formed_code(): void
    {
        $this->as('owner');
        Setting::put('product_code_mode', 'manual');

        $this->post(route('admin.products.store'), $this->payload())->assertSessionHasErrors('code');
        $this->post(route('admin.products.store'), $this->payload(['code' => 'bad code!']))->assertSessionHasErrors('code');

        $this->post(route('admin.products.store'), $this->payload(['code' => ' khm-r1 ']))->assertSessionHasNoErrors();
        $product = Product::where('name', 'حجاب كودات')->firstOrFail();
        $this->assertSame('KHM-R1', $product->code);
        $this->assertSame('KHM-R1-001', $product->variants()->orderBy('id')->value('sku'));

        $this->post(route('admin.products.store'), $this->payload(['name' => 'مكرر', 'code' => 'KHM-R1']))->assertSessionHasErrors('code');
        $this->assertDatabaseMissing('products', ['name' => 'مكرر']);
    }

    public function test_changing_code_mode_needs_products_manage(): void
    {
        $this->as('data_entry');
        $this->patch(route('admin.products.code-mode'), ['mode' => 'manual'])->assertForbidden();
        $this->assertSame('auto', ProductCodes::mode());

        $this->as('owner');
        $this->patch(route('admin.products.code-mode'), ['mode' => 'manual'])->assertSessionHasNoErrors();
        $this->assertSame('manual', ProductCodes::mode());
        $this->patch(route('admin.products.code-mode'), ['mode' => 'nope'])->assertSessionHasErrors('mode');
        $this->get(route('admin.categories.index'))->assertInertia(fn ($page) => $page->where('code_mode', 'manual'));
    }

    public function test_category_prefix_is_saved_uppercase_and_validated(): void
    {
        $this->as('owner');

        $this->post(route('admin.categories.store'), ['name' => 'قسم', 'code_prefix' => ' ab1 '])->assertSessionHasNoErrors();
        $this->assertSame('AB1', Category::where('name', 'قسم')->value('code_prefix'));

        $this->post(route('admin.categories.store'), ['name' => 'قسم ٢', 'code_prefix' => 'TOOLONGPFX'])->assertSessionHasErrors('code_prefix');
        $this->post(route('admin.categories.store'), ['name' => 'قسم ٣', 'code_prefix' => 'A-B'])->assertSessionHasErrors('code_prefix');

        $cat = Category::where('name', 'قسم')->firstOrFail();
        $this->put(route('admin.categories.update', $cat), ['name' => 'قسم', 'code_prefix' => 'zz'])->assertSessionHasNoErrors();
        $this->assertSame('ZZ', $cat->fresh()->code_prefix);

        // the new prefix drives the next automatic code
        $this->assertSame('ZZ-001', ProductCodes::next($cat->fresh()));
    }

    public function test_edit_code_must_stay_unique_and_can_rename_unordered_skus(): void
    {
        $this->as('owner');
        $products = Product::with('variants')->take(2)->get();
        [$a, $b] = [$products[0], $products[1]];

        $this->put(route('admin.products.update', $a), $this->updatePayload($a, ['code' => $b->code]))->assertSessionHasErrors('code');

        $old = $a->variants->pluck('sku')->all();
        $this->put(route('admin.products.update', $a), $this->updatePayload($a, ['code' => 'newc-9']))->assertSessionHasNoErrors();
        $this->assertSame('NEWC-9', $a->fresh()->code);
        $this->assertSame($old, $a->variants()->orderBy('id')->pluck('sku')->all(), 'SKUs untouched without the checkbox');

        $this->put(route('admin.products.update', $a), $this->updatePayload($a, ['code' => 'NEWC-10', 'rename_skus' => true]))->assertSessionHasNoErrors();
        $skus = $a->variants()->orderBy('id')->pluck('sku')->all();
        $this->assertSame(array_map(fn ($i) => sprintf('NEWC-10-%03d', $i + 1), array_keys($skus)), $skus);
    }

    public function test_ordered_variants_keep_their_skus_when_code_changes(): void
    {
        $this->as('owner');
        $product = Product::with('variants')->firstOrFail();
        $variant = $product->variants->first();
        $order = Order::create([
            'invoice_no' => 999001, 'customer_id' => Customer::create(['name' => 'س', 'phone' => '01000000000'])->id,
            'customer_name' => 'س', 'phone' => '01000000000', 'address' => 'x', 'status' => 'new', 'source' => 'whatsapp',
            'subtotal' => 100, 'total' => 100,
        ]);
        OrderItem::create([
            'order_id' => $order->id, 'product_variant_id' => $variant->id, 'product_name' => $product->name,
            'color' => $variant->color, 'sku' => $variant->sku, 'qty' => 1, 'unit_price' => 100, 'unit_cost' => 50,
        ]);
        $old = $product->variants->pluck('sku')->all();

        $this->put(route('admin.products.update', $product), $this->updatePayload($product, ['code' => 'ORD-1', 'rename_skus' => true]))->assertSessionHasNoErrors();

        $this->assertSame('ORD-1', $product->fresh()->code);
        $this->assertSame($old, $product->variants()->orderBy('id')->pluck('sku')->all());
    }

    public function test_search_finds_products_by_code(): void
    {
        $this->as('owner');
        $product = Product::firstOrFail();
        $product->update(['code' => 'ZQX-777']);

        $this->getJson(route('admin.search', ['q' => 'zqx-7']))->assertJsonPath('products.0.subtitle', 'ZQX-777');
        $this->get(route('admin.products.index', ['q' => 'ZQX-777']))
            ->assertInertia(fn ($page) => $page->has('products.data', 1)->where('products.data.0.code', 'ZQX-777'));
    }
}
