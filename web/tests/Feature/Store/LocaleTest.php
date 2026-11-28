<?php

namespace Tests\Feature\Store;

use App\Models\Governorate;
use App\Models\Order;
use App\Models\ProductVariant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** The storefront is bilingual: Arabic (default, RTL) and English (LTR). */
class LocaleTest extends TestCase
{
    use RefreshDatabase;

    private const ARABIC = '/[\x{0600}-\x{06FF}]/u';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_arabic_is_the_default_and_renders_rtl(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee('<html lang="ar" dir="rtl">', false)
            ->assertSee('hreflang="en"', false)
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'ar')->where('translations', []));
    }

    public function test_lang_query_switches_to_english_ltr_and_remembers_it(): void
    {
        $this->get('/?lang=en')
            ->assertOk()
            ->assertSee('<html lang="en" dir="ltr">', false)
            ->assertSee('<meta property="og:locale" content="en_US">', false)
            ->assertCookie('locale', 'en')
            ->assertInertia(fn (Assert $page) => $page
                ->where('locale', 'en')
                ->where('store.name', 'Sumu')
                ->has('translations')
                ->where('categories.0.name', 'Khimars'));

        // the cookie alone keeps English on the next visit
        $this->withCookie('locale', 'en')->get('/c/khimar')
            ->assertSee('<html lang="en" dir="ltr">', false)
            ->assertInertia(fn (Assert $page) => $page->where('category.name', 'Khimars'));
    }

    public function test_unsupported_language_falls_back_to_arabic(): void
    {
        $this->get('/?lang=fr')->assertSee('<html lang="ar" dir="rtl">', false)->assertCookieMissing('locale');
    }

    public function test_english_translation_file_covers_every_key_and_keeps_placeholders(): void
    {
        $en = json_decode(file_get_contents(lang_path('en.json')), true);
        $this->assertIsArray($en);
        $this->assertNotEmpty($en);

        foreach ($en as $ar => $english) {
            $this->assertDoesNotMatchRegularExpression(self::ARABIC, $english, "Untranslated value for: {$ar}");
            preg_match_all('/:[a-z_]+/', $ar, $a);
            preg_match_all('/:[a-z_]+/', $english, $b);
            $this->assertEqualsCanonicalizing($a[0], $b[0], "Placeholder mismatch for: {$ar}");
        }
    }

    public function test_product_page_in_english_has_english_names_colors_and_meta(): void
    {
        $this->get('/p/khimar-round?lang=en')
            ->assertOk()
            ->assertSee('<meta property="og:title" content="Round Khimar | Sumu">', false)
            ->assertInertia(fn (Assert $page) => $page
                ->component('store/product')
                ->where('product.name', 'Round Khimar')
                ->where('product.category', 'Khimars')
                ->where('product.variants.0.color', fn ($c) => ! preg_match(self::ARABIC, $c)));
    }

    public function test_product_page_in_arabic_keeps_arabic_names(): void
    {
        $this->get('/p/khimar-round')
            ->assertInertia(fn (Assert $page) => $page->where('product.name', 'خمار مدور'));
    }

    public function test_checkout_lists_governorates_in_english(): void
    {
        $this->get('/checkout?lang=en')
            ->assertInertia(fn (Assert $page) => $page->where('governorates.0.name', 'Cairo'));
    }

    public function test_validation_errors_are_in_english_when_browsing_in_english(): void
    {
        $this->withCookie('locale', 'en')
            ->post('/checkout', ['phone' => '0123', 'items' => []])
            ->assertSessionHasErrors(['name', 'phone', 'address', 'governorate_id', 'items']);

        foreach (session('errors')->getBag('default')->all() as $message) {
            $this->assertDoesNotMatchRegularExpression(self::ARABIC, $message, "Arabic error shown in English: {$message}");
        }
    }

    public function test_validation_errors_are_in_arabic_by_default(): void
    {
        $this->post('/checkout', ['items' => []])->assertSessionHasErrors(['name']);
        $this->assertMatchesRegularExpression(self::ARABIC, session('errors')->first('name'));
    }

    public function test_order_placed_in_english_keeps_arabic_snapshot_for_the_admin(): void
    {
        $variant = ProductVariant::whereHas('product', fn ($q) => $q->where('slug', 'khimar-round'))->first();

        $this->withCookie('locale', 'en')->post('/checkout', [
            'name' => 'Sara Test',
            'phone' => '01012345678',
            'governorate_id' => Governorate::where('name', 'القاهرة')->value('id'),
            'address' => 'Nasr City, Abbas El Akkad St, building 5',
            'payment_method' => 'cod',
            'items' => [['variant_id' => $variant->id, 'qty' => 1]],
        ])->assertRedirect();

        $item = Order::first()->items->first();
        $this->assertSame('خمار مدور', $item->product_name);
        $this->assertSame($variant->color, $item->color);
    }

    public function test_thanks_page_shows_english_names_for_an_english_visitor(): void
    {
        $variant = ProductVariant::first();
        $this->post('/checkout', [
            'name' => 'Sara Test',
            'phone' => '01012345678',
            'governorate_id' => Governorate::first()->id,
            'address' => 'Nasr City, Abbas El Akkad St, building 5',
            'payment_method' => 'cod',
            'items' => [['variant_id' => $variant->id, 'qty' => 1]],
        ]);
        $order = Order::first();
        $url = \URL::temporarySignedRoute('order.thanks', now()->addHour(), ['order' => $order->invoice_no]);

        $this->withCookie('locale', 'en')->get($url)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('order.items.0.product_name', fn ($n) => ! preg_match(self::ARABIC, $n))
                ->where('order.governorate', fn ($g) => ! preg_match(self::ARABIC, $g)));
    }
}
