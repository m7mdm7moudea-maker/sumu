<?php

namespace Tests\Feature\Admin;

use App\Models\Product;
use App\Models\Review;
use App\Models\User;
use Database\Seeders\ReviewsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReviewsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function manager(): User
    {
        return User::factory()->create()->assignRole('manager'); // manager has content.manage
    }

    private function payload(array $over = []): array
    {
        return array_merge([
            'kind' => 'text', 'name' => 'منى أحمد', 'name_en' => 'Mona Ahmed', 'city' => 'القاهرة', 'city_en' => 'Cairo',
            'body' => 'الخامة ناعمة جدًا', 'body_en' => 'Very soft fabric', 'rating' => 5, 'product_id' => null,
            'is_published' => true, 'is_featured' => true,
        ], $over);
    }

    public function test_seeder_adds_the_six_screenshots_and_is_idempotent(): void
    {
        $this->assertSame(6, Review::count());
        $first = Review::ordered()->first();
        $this->assertSame('screenshot', $first->kind);
        $this->assertSame('/media/review-1-800.webp', $first->image_url);
        $this->assertSame(6, Review::published()->featured()->count());

        Review::whereKey($first->id)->update(['is_published' => false]);
        $this->seed(ReviewsSeeder::class);
        $this->assertSame(6, Review::count());
        $this->assertFalse($first->fresh()->is_published);
    }

    public function test_everything_needs_content_manage(): void
    {
        $review = Review::first();
        $this->get(route('admin.reviews.index'))->assertRedirect();

        $this->actingAs(User::factory()->create()); // no role
        $this->get(route('admin.reviews.index'))->assertForbidden();
        $this->get(route('admin.reviews.create'))->assertForbidden();
        $this->post(route('admin.reviews.store'), $this->payload())->assertForbidden();
        $this->put(route('admin.reviews.update', $review), $this->payload())->assertForbidden();
        $this->patch(route('admin.reviews.bulk'), ['ids' => [$review->id], 'action' => 'hide'])->assertForbidden();
        $this->patch(route('admin.reviews.move', $review), ['direction' => 'down'])->assertForbidden();
        $this->delete(route('admin.reviews.destroy', $review))->assertForbidden();
        $this->assertSame(6, Review::count());
        $this->assertTrue($review->fresh()->is_published);
    }

    public function test_crud(): void
    {
        $this->actingAs($this->manager());
        $this->get(route('admin.reviews.index'))->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('admin/reviews/index')->has('reviews.data', 6)->where('featured_count', 6));
        $this->get(route('admin.reviews.create'))->assertOk()->assertInertia(fn (Assert $p) => $p->component('admin/reviews/form'));

        $product = Product::first();
        $this->post(route('admin.reviews.store'), $this->payload(['product_id' => $product->id]))->assertRedirect(route('admin.reviews.index'));
        $review = Review::where('name', 'منى أحمد')->firstOrFail();
        $this->assertSame('sumu', $review->site);
        $this->assertSame(7, $review->sort); // appended after the seeded six
        $this->assertSame($product->id, $review->product_id);

        $this->get(route('admin.reviews.edit', $review))->assertOk()->assertInertia(fn (Assert $p) => $p->where('review.body', 'الخامة ناعمة جدًا'));
        $this->put(route('admin.reviews.update', $review), $this->payload(['body' => 'معدّل', 'rating' => 4]))->assertRedirect();
        $this->assertSame('معدّل', $review->fresh()->body);
        $this->assertSame(4, $review->fresh()->rating);

        $this->delete(route('admin.reviews.destroy', $review))->assertRedirect();
        $this->assertModelMissing($review);
    }

    public function test_validation_per_kind(): void
    {
        $this->actingAs($this->manager());

        // a written review needs a name and a body; rating must be 1-5
        $this->post(route('admin.reviews.store'), $this->payload(['name' => '', 'body' => '', 'rating' => 9]))
            ->assertSessionHasErrors(['name', 'body', 'rating']);
        // a screenshot needs a picture
        $this->post(route('admin.reviews.store'), ['kind' => 'screenshot', 'image' => ''])->assertSessionHasErrors('image');
        $this->post(route('admin.reviews.store'), ['kind' => 'weird'])->assertSessionHasErrors('kind');
        $this->post(route('admin.reviews.store'), $this->payload(['product_id' => 999999]))->assertSessionHasErrors('product_id');

        // pictures must come from our own folders: no external URLs, traversal or other paths
        foreach (['https://evil.test/x.png', '/storage/content/../../.env', '/etc/passwd', 'javascript:alert(1)'] as $bad) {
            $this->post(route('admin.reviews.store'), ['kind' => 'screenshot', 'image' => $bad])->assertSessionHasErrors('image');
        }
        $this->assertSame(6, Review::count());

        // a screenshot stores only the picture
        $this->post(route('admin.reviews.store'), ['kind' => 'screenshot', 'image' => '/storage/content/2026/12/abc-1000.webp', 'name' => 'x', 'body' => 'y', 'rating' => 3, 'is_published' => true])
            ->assertSessionHasNoErrors();
        $shot = Review::latest('id')->first();
        $this->assertNull($shot->name);
        $this->assertNull($shot->body);
        $this->assertNull($shot->rating);
        $this->assertSame('/storage/content/2026/12/abc-1000.webp', $shot->image_url);
    }

    public function test_upload_endpoint_accepts_real_images_only(): void
    {
        Storage::fake('public');
        $this->actingAs($this->manager());

        $fake = fn () => array_map(fn ($w) => UploadedFile::fake()->createWithContent("r-$w.jpg", 'this is not an image'), [500, 1000, 1600]);
        $this->postJson(route('admin.content.upload'), ['files' => $fake()])->assertUnprocessable();

        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='); // 1x1 PNG (no GD needed)
        $real = array_map(fn ($w) => UploadedFile::fake()->createWithContent("r-$w.png", $png), [500, 1000, 1600]);
        $src = $this->postJson(route('admin.content.upload'), ['files' => $real])->assertOk()->json('src');

        $this->post(route('admin.reviews.store'), ['kind' => 'screenshot', 'image' => $src, 'is_published' => true])->assertSessionHasNoErrors();
        $this->assertTrue(Review::where('image', $src)->exists());
    }

    public function test_filters_and_search(): void
    {
        $this->actingAs($this->manager());
        $this->post(route('admin.reviews.store'), $this->payload(['name' => 'سارة', 'body' => 'تغليف شيك', 'is_featured' => false, 'is_published' => false]));

        $count = fn (array $q) => $this->get(route('admin.reviews.index', $q))->viewData('page')['props']['reviews']['data'];

        $this->assertCount(1, $count(['kind' => 'text']));
        $this->assertCount(6, $count(['kind' => 'screenshot']));
        $this->assertCount(1, $count(['published' => 'no']));
        $this->assertCount(6, $count(['featured' => 'yes']));
        $this->assertCount(1, $count(['q' => 'تغليف']));
        $this->assertCount(1, $count(['q' => 'سارة', 'featured' => 'no']));
        $this->assertCount(0, $count(['q' => 'سارة', 'featured' => 'yes']));

        $product = Product::first();
        Review::where('name', 'سارة')->update(['product_id' => $product->id]);
        $this->assertCount(1, $count(['product_id' => $product->id]));
    }

    public function test_bulk_actions(): void
    {
        $this->actingAs($this->manager());
        $ids = Review::ordered()->limit(3)->pluck('id')->all();

        $this->patch(route('admin.reviews.bulk'), ['ids' => $ids, 'action' => 'hide'])->assertRedirect();
        $this->assertSame(3, Review::where('is_published', false)->count());
        $this->patch(route('admin.reviews.bulk'), ['ids' => $ids, 'action' => 'publish'])->assertRedirect();
        $this->assertSame(0, Review::where('is_published', false)->count());
        $this->patch(route('admin.reviews.bulk'), ['ids' => $ids, 'action' => 'unfeature'])->assertRedirect();
        $this->assertSame(3, Review::featured()->count());
        $this->patch(route('admin.reviews.bulk'), ['ids' => $ids, 'action' => 'feature'])->assertRedirect();
        $this->assertSame(6, Review::featured()->count());

        $this->patch(route('admin.reviews.bulk'), ['ids' => [], 'action' => 'hide'])->assertSessionHasErrors('ids');
        $this->patch(route('admin.reviews.bulk'), ['ids' => $ids, 'action' => 'nuke'])->assertSessionHasErrors('action');
    }

    public function test_reorder_moves_one_step_and_survives_equal_sorts(): void
    {
        $this->actingAs($this->manager());
        Review::query()->update(['sort' => 0]); // worst case: everything tied
        $order = fn () => Review::ordered()->pluck('id')->all();
        [$a, $b, $c] = array_slice($order(), 0, 3);

        $this->patch(route('admin.reviews.move', $b), ['direction' => 'up'])->assertRedirect();
        $this->assertSame([$b, $a, $c], array_slice($order(), 0, 3));
        $this->patch(route('admin.reviews.move', $b), ['direction' => 'down'])->assertRedirect();
        $this->assertSame([$a, $b, $c], array_slice($order(), 0, 3));

        // the edges are a no-op
        $this->patch(route('admin.reviews.move', $a), ['direction' => 'up'])->assertRedirect();
        $this->assertSame($a, $order()[0]);
        $this->patch(route('admin.reviews.move', $a), ['direction' => 'sideways'])->assertSessionHasErrors('direction');
    }

    public function test_home_gets_only_published_featured_reviews_in_sort_order(): void
    {
        Review::query()->delete();
        $mk = fn (array $a) => Review::create($a + ['kind' => 'text', 'name' => 'ن', 'body' => 'نص', 'is_published' => true, 'is_featured' => true]);
        $second = $mk(['body' => 'التاني', 'sort' => 2]);
        $first = $mk(['body' => 'الأول', 'sort' => 1]);
        $mk(['body' => 'مخفي', 'sort' => 0, 'is_published' => false]);
        $mk(['body' => 'مش مميز', 'sort' => 0, 'is_featured' => false]);

        $this->get(route('home'))->assertInertia(fn (Assert $p) => $p
            ->has('reviews', 2)
            ->where('reviews.0.id', $first->id)->where('reviews.0.body', 'الأول')
            ->where('reviews.1.id', $second->id));

        // never more than the home limit
        foreach (range(1, 15) as $i) {
            $mk(['body' => "r$i", 'sort' => 10 + $i]);
        }
        $this->get(route('home'))->assertInertia(fn (Assert $p) => $p->has('reviews', Review::HOME_LIMIT));

        // nothing to show: an empty list (the section hides itself)
        Review::query()->delete();
        $this->get(route('home'))->assertInertia(fn (Assert $p) => $p->has('reviews', 0));
    }

    public function test_product_page_gets_only_its_published_reviews(): void
    {
        [$a, $b] = Product::active()->orderBy('id')->limit(2)->get();
        $mk = fn (array $x) => Review::create($x + ['kind' => 'text', 'name' => 'ن', 'body' => 'نص', 'is_published' => true, 'is_featured' => false]);
        $mk(['product_id' => $a->id, 'body' => 'عن أ', 'sort' => 1]);
        $mk(['product_id' => $a->id, 'body' => 'مخفي', 'is_published' => false]);
        $mk(['product_id' => $b->id, 'body' => 'عن ب']);
        $mk(['product_id' => null, 'body' => 'عام']);

        $this->get(route('product', $a->slug))->assertInertia(fn (Assert $p) => $p
            ->has('reviews', 1)->where('reviews.0.body', 'عن أ')->where('reviews.0.product.slug', $a->slug));
        $this->get(route('product', $b->slug))->assertInertia(fn (Assert $p) => $p->has('reviews', 1)->where('reviews.0.body', 'عن ب'));

        // an inactive product keeps its review but exposes no link on the card
        $this->get(route('home'))->assertInertia(fn (Assert $p) => $p->has('reviews', 6));
        $mk(['product_id' => $b->id, 'body' => 'مميز', 'is_featured' => true, 'sort' => 99]);
        $b->update(['is_active' => false]);
        $this->get(route('home'))->assertInertia(fn (Assert $p) => $p->where('reviews.6.product', null));
    }

    public function test_english_uses_translations_and_falls_back_to_arabic(): void
    {
        Review::query()->delete();
        $product = Product::first();
        Review::create(['kind' => 'text', 'name' => 'منى', 'name_en' => 'Mona', 'city' => 'القاهرة', 'city_en' => 'Cairo', 'body' => 'رائع', 'body_en' => 'Lovely',
            'rating' => 5, 'product_id' => $product->id, 'is_published' => true, 'is_featured' => true, 'sort' => 1]);
        Review::create(['kind' => 'text', 'name' => 'سارة', 'city' => 'طنطا', 'body' => 'جميل', 'is_published' => true, 'is_featured' => true, 'sort' => 2]);

        $this->get(route('home'))->assertInertia(fn (Assert $p) => $p
            ->where('reviews.0.name', 'منى')->where('reviews.0.body', 'رائع')->where('reviews.0.city', 'القاهرة'));

        $this->get(route('home', ['lang' => 'en']))->assertInertia(fn (Assert $p) => $p
            ->where('reviews.0.name', 'Mona')->where('reviews.0.body', 'Lovely')->where('reviews.0.city', 'Cairo')
            ->where('reviews.0.product.name', $product->name_en ?: $product->name)
            // nothing translated: the Arabic text is shown
            ->where('reviews.1.name', 'سارة')->where('reviews.1.body', 'جميل')->where('reviews.1.city', 'طنطا'));
    }
}
