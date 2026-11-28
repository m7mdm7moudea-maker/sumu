<?php

namespace Tests\Feature\Store;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ErrorPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_not_found_page_is_branded_and_offers_the_shop(): void
    {
        $this->seed();

        $this->get('/p/no-such-product')->assertNotFound()
            ->assertSee('الخيط ده ملوش آخر')
            ->assertSee(route('category', 'khimar'), false)
            ->assertSee('noindex', false);

        // a route that doesn't exist at all (no web middleware) still renders the page
        $this->get('/totally/unknown/path')->assertNotFound()->assertSee('الصفحة مش موجودة');
    }

    public function test_every_error_view_renders_even_without_a_database(): void
    {
        foreach ([403, 404, 419, 429, 500, 503] as $status) {
            $html = view("errors.$status")->render(); // no migrations here: data must degrade gracefully
            $this->assertStringContainsString('<html', $html, "errors.$status");
        }
        $this->assertStringContainsString('الإبرة وقعت منّا', view('errors.500')->render());
    }
}
