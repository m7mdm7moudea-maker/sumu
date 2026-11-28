<?php

namespace Tests\Feature\Admin;

use App\Models\PageLayout;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ContentHubTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function manager(): User
    {
        return tap(User::factory()->create()->assignRole('manager'), fn ($u) => $this->actingAs($u)); // has content.manage
    }

    public function test_hub_requires_content_manage(): void
    {
        $this->get(route('admin.content.index'))->assertRedirect();

        $this->actingAs(User::factory()->create());
        $this->get(route('admin.content.index'))->assertForbidden();

        $this->manager();
        $this->get(route('admin.content.index'))->assertOk();
    }

    public function test_hub_lists_every_theme_with_draft_and_published_state(): void
    {
        $user = $this->manager();
        PageLayout::create([
            'site' => 'sumu', 'page' => 'home', 'theme' => 'noir',
            'published' => [['id' => 'a1', 'type' => 'lib.faq', 'hidden' => false, 'props' => []]],
            'draft' => [['id' => 'a1', 'type' => 'lib.faq', 'hidden' => true, 'props' => []]],
            'published_at' => now(), 'updated_by' => $user->id,
        ]);

        $this->get(route('admin.content.index'))->assertInertia(fn (Assert $p) => $p
            ->component('admin/content/index')
            ->has('themes', 3)
            ->where('themes.0.name', 'royal')
            ->where('themes.0.active', false)
            ->where('themes.1.active', true) // إصدار is the default store design
            ->where('themes.0.has_draft', false)
            ->where('themes.0.sections', null)
            ->where('themes.2.name', 'noir')
            ->where('themes.2.active', false)
            ->where('themes.2.has_draft', true)
            ->where('themes.2.has_published', true)
            ->where('themes.2.can_revert', true)
            ->where('themes.2.updated_by', $user->name)
            ->where('themes.2.sections.0.hidden', true) // the panel works on the draft
            ->has('lookups.categories')
            ->has('lookups.products'));
    }

    public function test_hub_uses_the_shared_endpoints_to_save_and_publish(): void
    {
        $this->manager();
        $sections = [['id' => 'abc123', 'type' => 'lib.faq', 'hidden' => true, 'props' => []]];

        $this->put(route('admin.content.draft', ['home', 'edition']), ['sections' => $sections])->assertRedirect();
        $this->post(route('admin.content.publish', ['home', 'edition']))->assertRedirect();

        $this->get(route('admin.content.index'))->assertInertia(fn (Assert $p) => $p
            ->where('themes.1.name', 'edition')
            ->where('themes.1.has_draft', false)
            ->where('themes.1.has_published', true)
            ->where('themes.1.sections.0.id', 'abc123'));
    }

    public function test_edit_param_never_exposes_the_editor_without_permission(): void
    {
        // the storefront mounts the editor only when it gets content.editor (and the user holds content.manage)
        $this->get('/?edit=1&theme=noir')->assertInertia(fn (Assert $p) => $p->missing('content.editor'));

        $this->actingAs(User::factory()->create());
        $this->get('/?edit=1')->assertInertia(fn (Assert $p) => $p->missing('content.editor'));

        $this->manager();
        $this->get('/?edit=1')->assertInertia(fn (Assert $p) => $p->has('content.editor'));
    }
}
