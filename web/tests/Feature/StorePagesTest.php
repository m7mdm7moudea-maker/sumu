<?php

namespace Tests\Feature;

use App\Models\StorePage;
use App\Models\User;
use Database\Seeders\StorePagesSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StorePagesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function admin(): User
    {
        return User::factory()->create()->assignRole('manager'); // manager has content.manage
    }

    private function payload(array $over = []): array
    {
        return array_merge(['title' => 'الشحن', 'title_en' => 'Shipping', 'slug' => 'ship', 'body' => 'نص', 'body_en' => '', 'is_published' => true, 'sort' => 3], $over);
    }

    public function test_seeder_adds_unpublished_drafts_and_never_overwrites(): void
    {
        $this->assertSame(['privacy', 'returns', 'shipping'], StorePage::orderBy('slug')->pluck('slug')->all());
        $this->assertSame(0, StorePage::where('is_published', true)->count());

        StorePage::where('slug', 'returns')->update(['title' => 'عدّلتها', 'is_published' => true]);
        $this->seed(StorePagesSeeder::class);

        $this->assertSame(3, StorePage::count());
        $this->assertSame('عدّلتها', StorePage::where('slug', 'returns')->value('title'));
    }

    public function test_admin_pages_need_content_manage(): void
    {
        $this->get(route('admin.pages.index'))->assertRedirect();
        $this->actingAs(User::factory()->create()); // no role
        $this->get(route('admin.pages.index'))->assertForbidden();
        $this->post(route('admin.pages.store'), $this->payload())->assertForbidden();
        $this->assertDatabaseMissing('store_pages', ['slug' => 'ship']);
    }

    public function test_admin_crud(): void
    {
        $this->actingAs($this->admin());
        $this->get(route('admin.pages.index'))->assertOk()->assertInertia(fn (Assert $p) => $p->component('admin/pages/index')->has('pages', 3));
        $this->get(route('admin.pages.create'))->assertOk();

        $this->post(route('admin.pages.store'), $this->payload())->assertRedirect(route('admin.pages.index'));
        $page = StorePage::where('slug', 'ship')->firstOrFail();
        $this->assertTrue($page->is_published);
        $this->assertNull($page->body_en);
        $this->assertSame('sumu', $page->site);

        $this->get(route('admin.pages.edit', $page))->assertOk();
        $this->put(route('admin.pages.update', $page), $this->payload(['title' => 'جديد']))->assertRedirect();
        $this->assertSame('جديد', $page->fresh()->title);

        $this->patch(route('admin.pages.toggle', $page))->assertRedirect();
        $this->assertFalse($page->fresh()->is_published);

        $this->delete(route('admin.pages.destroy', $page))->assertRedirect();
        $this->assertModelMissing($page);
    }

    public function test_slug_is_unique_and_derived_from_english_title(): void
    {
        $this->actingAs($this->admin());
        $this->post(route('admin.pages.store'), $this->payload(['slug' => 'returns']))->assertSessionHasErrors('slug');
        $this->post(route('admin.pages.store'), $this->payload(['slug' => 'Bad Slug']))->assertSessionHasErrors('slug');

        $this->post(route('admin.pages.store'), $this->payload(['slug' => '', 'title_en' => 'About Us']))->assertSessionHasNoErrors();
        $this->assertDatabaseHas('store_pages', ['slug' => 'about-us']);

        // editing a page may keep its own slug
        $page = StorePage::where('slug', 'returns')->first();
        $this->put(route('admin.pages.update', $page), $this->payload(['slug' => 'returns']))->assertSessionHasNoErrors();
    }

    public function test_unpublished_is_404_for_guests_and_visible_to_admins(): void
    {
        $this->get(route('store.page', 'returns'))->assertNotFound();
        $this->get(route('store.page', 'nope'))->assertNotFound();

        $this->actingAs($this->admin());
        $this->get(route('store.page', 'returns'))->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('store/page')->where('page.is_draft', true));
    }

    public function test_published_page_is_public_with_english_fallback(): void
    {
        StorePage::create(['slug' => 'about', 'title' => 'عننا', 'title_en' => 'About', 'body' => 'نص عربي', 'body_en' => 'English body', 'is_published' => true]);
        StorePage::create(['slug' => 'only-ar', 'title' => 'عربي فقط', 'body' => 'نص عربي', 'is_published' => true]);

        $this->get(route('store.page', 'about'))->assertOk()->assertInertia(fn (Assert $p) => $p
            ->where('page.title', 'عننا')->where('page.body', 'نص عربي')->where('page.is_draft', false)
            ->where('meta.title', 'عننا | '.__('سُمو')));

        $this->get(route('store.page', ['slug' => 'about', 'lang' => 'en']))->assertInertia(fn (Assert $p) => $p
            ->where('page.title', 'About')->where('page.body', 'English body'));

        // English requested but nothing translated: fall back to Arabic
        $this->get(route('store.page', ['slug' => 'only-ar', 'lang' => 'en']))->assertInertia(fn (Assert $p) => $p
            ->where('page.title', 'عربي فقط')->where('page.body', 'نص عربي'));
    }

    public function test_footer_links_only_published_sorted_and_cache_flushes(): void
    {
        $this->assertSame([], StorePage::footerLinks());

        StorePage::create(['slug' => 'b', 'title' => 'ب', 'is_published' => true, 'sort' => 2]);
        $a = StorePage::create(['slug' => 'a', 'title' => 'أ', 'title_en' => 'A', 'is_published' => true, 'sort' => 1]);
        StorePage::create(['slug' => 'draft', 'title' => 'مسودة', 'is_published' => false, 'sort' => 0]);

        $this->assertSame([['slug' => 'a', 'title' => 'أ'], ['slug' => 'b', 'title' => 'ب']], StorePage::footerLinks());

        $a->update(['is_published' => false]);
        $this->assertSame([['slug' => 'b', 'title' => 'ب']], StorePage::footerLinks());
    }

    public function test_body_is_passed_as_plain_text_never_html(): void
    {
        $body = "## عنوان\n<script>alert(1)</script> **bold**";
        StorePage::create(['slug' => 'xss', 'title' => 'x', 'body' => $body, 'is_published' => true]);

        // the server hands the raw string to React, which builds elements (no dangerouslySetInnerHTML)
        $this->get(route('store.page', 'xss'))->assertInertia(fn (Assert $p) => $p->where('page.body', $body));

        $src = file_get_contents(resource_path('js/components/store/rich-text.tsx'));
        $this->assertStringNotContainsString('dangerouslySetInnerHTML', $src);
    }
}
