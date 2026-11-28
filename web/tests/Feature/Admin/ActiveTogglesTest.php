<?php

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Every dashboard item can be switched off from its list without deleting it. */
class ActiveTogglesTest extends TestCase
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

    private function productWithImages(): Product
    {
        $product = Product::where('is_active', true)->whereHas('category', fn ($q) => $q->where('is_active', true))->firstOrFail();
        $product->allImages()->delete();
        $product->allImages()->create(['path' => 'media/a.webp', 'sort' => 1]);
        $product->allImages()->create(['path' => 'media/b.webp', 'sort' => 2]);

        return $product;
    }

    public function test_a_hidden_image_stays_in_the_dashboard_but_leaves_the_storefront(): void
    {
        $product = $this->productWithImages();
        $first = $product->allImages()->first();
        $this->as('manager');

        $this->patch(route('admin.products.images.active', $first), ['is_active' => false])->assertSessionHasNoErrors();
        $this->assertFalse($first->fresh()->is_active);

        $this->get(route('admin.products.edit', $product))->assertInertia(fn (Assert $p) => $p->has('product.images', 2)->where('product.images.0.is_active', false));
        $this->get(route('product', $product->slug))->assertInertia(fn (Assert $p) => $p->has('product.images', 1));
    }

    public function test_a_hidden_category_hides_its_page_and_its_products(): void
    {
        $product = $this->productWithImages();
        $category = Category::findOrFail($product->category_id);
        $this->as('manager');

        $this->patch(route('admin.categories.active', $category), ['is_active' => false])->assertSessionHasNoErrors();
        $this->assertFalse($category->fresh()->is_active);

        auth()->logout();
        $this->get(route('category', $category->slug))->assertNotFound();
        $this->get(route('product', $product->slug))->assertNotFound();
    }

    public function test_toggles_need_the_manage_permission(): void
    {
        $image = $this->productWithImages()->allImages()->first();
        $this->as('data_entry');
        $this->patch(route('admin.products.images.active', $image), ['is_active' => false])->assertForbidden();
        $this->patch(route('admin.categories.active', Category::first()), ['is_active' => false])->assertForbidden();
        $this->patch(route('admin.users.active', User::factory()->create()), ['is_active' => false])->assertForbidden();
    }

    public function test_a_switched_off_user_cannot_sign_in_and_is_signed_out(): void
    {
        $staff = User::factory()->create(['password' => 'password'])->assignRole('data_entry');
        $this->as('owner');
        $this->patch(route('admin.users.active', $staff), ['is_active' => false])->assertSessionHasNoErrors();
        $this->assertFalse($staff->fresh()->is_active);

        // already signed in somewhere: thrown out on the next request
        $this->actingAs($staff->fresh())->get(route('admin.home'))->assertRedirect(route('login'));
        $this->assertGuest();

        // and can't sign in again
        $this->post(route('login'), ['email' => $staff->email, 'password' => 'password'])->assertSessionHasErrors('email');
        $this->assertGuest();

        // back on: can sign in
        $this->as('owner');
        $this->patch(route('admin.users.active', $staff), ['is_active' => true]);
        auth()->logout();
        $this->post(route('login'), ['email' => $staff->email, 'password' => 'password']);
        $this->assertAuthenticatedAs($staff->fresh());
    }

    public function test_you_cannot_switch_off_yourself_or_the_last_owner(): void
    {
        $owner = $this->as('owner');
        $this->patch(route('admin.users.active', $owner), ['is_active' => false])->assertSessionHasErrors('general');
        $this->assertTrue($owner->fresh()->is_active);

        // another owner exists only switched off → this one is the last active owner
        $other = User::factory()->create()->assignRole('owner');
        $this->patch(route('admin.users.active', $other), ['is_active' => false])->assertSessionHasNoErrors();
        $manager = User::factory()->create()->assignRole('owner');
        $this->actingAs($manager);
        $this->patch(route('admin.users.active', $owner), ['is_active' => false])->assertSessionHasNoErrors(); // $manager still active
        $this->patch(route('admin.users.active', $manager), ['is_active' => false])->assertSessionHasErrors('general'); // self
    }
}
