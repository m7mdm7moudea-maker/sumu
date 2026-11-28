<?php

namespace Tests\Feature\Admin;

use App\Models\PageLayout;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ContentEditorTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function editor(): User
    {
        $user = User::factory()->create()->assignRole('manager'); // manager has content.manage
        $this->actingAs($user);

        return $user;
    }

    private function sections(string $title = 'عنوان جديد'): array
    {
        return [
            ['id' => 'royal-hero', 'type' => 'royal.hero', 'props' => ['title' => ['ar' => $title], 'cta1Href' => '/offers']],
            ['id' => 'abc123', 'type' => 'lib.faq', 'hidden' => true, 'props' => ['items' => [['q' => ['ar' => 'سؤال'], 'a' => ['ar' => 'جواب']]]]],
        ];
    }

    public function test_draft_is_private_until_published(): void
    {
        \App\Models\Setting::put('store_theme', 'royal'); // visitors see the theme being edited
        $this->editor();
        $this->put(route('admin.content.draft', ['home', 'royal']), ['sections' => $this->sections()])->assertRedirect();

        // editors see the draft, visitors still see the theme default (null)
        $this->get('/?theme=royal')->assertInertia(fn (Assert $p) => $p
            ->where('content.sections', null)
            ->where('content.editor.draft.0.props.title.ar', 'عنوان جديد'));
        auth()->logout();
        $this->get('/')->assertInertia(fn (Assert $p) => $p->where('content.sections', null)->missing('content.editor'));

        $this->editor();
        $this->post(route('admin.content.publish', ['home', 'royal']))->assertRedirect();
        auth()->logout();
        $this->get('/')->assertInertia(fn (Assert $p) => $p
            ->where('content.sections.0.props.title.ar', 'عنوان جديد')
            ->where('content.sections.1.hidden', true));
    }

    public function test_publish_keeps_history_and_revert_goes_back_one_version(): void
    {
        $this->editor();
        $this->post(route('admin.content.publish', ['home', 'royal']), ['sections' => $this->sections('نسخة 1')]);
        $this->post(route('admin.content.publish', ['home', 'royal']), ['sections' => $this->sections('نسخة 2')]);

        $layout = PageLayout::firstOrFail();
        $this->assertCount(2, $layout->revisions);
        $this->assertSame('نسخة 2', $layout->published[0]['props']['title']['ar']);

        $this->post(route('admin.content.revert', ['home', 'royal']))->assertRedirect();
        $this->assertSame('نسخة 1', $layout->fresh()->published[0]['props']['title']['ar']);

        $this->post(route('admin.content.revert', ['home', 'royal']));
        $this->assertNull($layout->fresh()->published); // back to the theme default
        $this->post(route('admin.content.revert', ['home', 'royal']))->assertSessionHasErrors('sections');
    }

    public function test_discard_drops_the_draft(): void
    {
        $this->editor();
        $this->put(route('admin.content.draft', ['home', 'royal']), ['sections' => $this->sections()]);
        $this->post(route('admin.content.discard', ['home', 'royal']))->assertRedirect();
        $this->assertNull(PageLayout::firstOrFail()->draft);
    }

    public function test_unsafe_content_is_cleaned_or_rejected(): void
    {
        $this->editor();
        $sections = $this->sections();
        $sections[0]['props']['cta1Href'] = 'javascript:alert(1)';
        $sections[0]['props']['image'] = 'https://evil.test/x.png';
        $sections[0]['props']['bad key!'] = 'x';
        $this->put(route('admin.content.draft', ['home', 'royal']), ['sections' => $sections])->assertSessionHasNoErrors();

        $props = PageLayout::firstOrFail()->draft[0]['props'];
        $this->assertSame('', $props['cta1Href']);
        $this->assertSame('', $props['image']);
        $this->assertArrayNotHasKey('bad key!', $props);

        // another theme's section type, bad ids, duplicates
        $this->put(route('admin.content.draft', ['home', 'royal']), ['sections' => [['id' => 'x', 'type' => 'noir.hero', 'props' => []]]])->assertSessionHasErrors('sections');
        $this->put(route('admin.content.draft', ['home', 'royal']), ['sections' => [['id' => 'BAD ID', 'type' => 'lib.faq']]])->assertSessionHasErrors('sections');
        $this->put(route('admin.content.draft', ['home', 'royal']), ['sections' => [['id' => 'a', 'type' => 'lib.faq'], ['id' => 'a', 'type' => 'lib.faq']]])->assertSessionHasErrors('sections');
        $this->put(route('admin.content.draft', ['home', 'nope']), ['sections' => []])->assertNotFound();
    }

    public function test_copy_brings_library_sections_only(): void
    {
        $this->editor();
        $this->post(route('admin.content.publish', ['home', 'noir']), ['sections' => [
            ['id' => 'n1', 'type' => 'noir.hero', 'props' => []],
            ['id' => 'n2', 'type' => 'lib.banner', 'props' => ['title' => ['ar' => 'بانر']]],
        ]]);

        $this->post(route('admin.content.copy', ['home', 'royal']), ['from' => 'noir', 'sections' => $this->sections()])->assertRedirect();
        $draft = PageLayout::where('theme', 'royal')->firstOrFail()->draft;
        $this->assertSame(['royal.hero', 'lib.faq', 'lib.banner'], array_column($draft, 'type'));
    }

    public function test_upload_stores_three_widths_and_rejects_non_images(): void
    {
        Storage::fake('public');
        $this->editor();

        // real WebP (no GD on this machine to generate fakes)
        $real = fn (string $name) => new UploadedFile(public_path('media/fabric-700.webp'), $name, 'image/webp', null, true);
        $files = [$real('a.webp'), $real('b.webp'), $real('c.webp')];
        $src = $this->post(route('admin.content.upload'), ['files' => $files], ['Accept' => 'application/json'])->assertOk()->json('src');

        $this->assertMatchesRegularExpression('#^/storage/content/\d{4}/\d{2}/[a-z0-9]{16}-1000\.webp$#', $src);
        foreach ([500, 1000, 1600] as $w) {
            Storage::disk('public')->assertExists(str_replace(['/storage/', '-1000.'], ['', "-{$w}."], $src));
        }

        $fake = [UploadedFile::fake()->create('a.jpg', 10, 'text/plain'), ...array_slice($files, 1)];
        $this->post(route('admin.content.upload'), ['files' => $fake], ['Accept' => 'application/json'])->assertUnprocessable();
    }

    public function test_only_content_managers_can_edit(): void
    {
        $user = User::factory()->create()->assignRole('order_followup');
        $this->actingAs($user);
        $this->put(route('admin.content.draft', ['home', 'royal']), ['sections' => []])->assertForbidden();
        $this->post(route('admin.content.upload'))->assertForbidden();
        $this->get('/')->assertInertia(fn (Assert $p) => $p->missing('content.editor'));
    }
}
