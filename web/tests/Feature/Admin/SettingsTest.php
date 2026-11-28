<?php

namespace Tests\Feature\Admin;

use App\Models\Governorate;
use App\Models\ProductVariant;
use App\Models\Setting;
use App\Models\User;
use App\Support\StoreSettings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SettingsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function owner(): User
    {
        return User::where('email', 'admin@sumu.test')->firstOrFail()->assignRole('owner');
    }

    public function test_only_settings_manage_can_access(): void
    {
        $this->get('/admin/settings')->assertRedirect('/login');

        $this->actingAs(User::factory()->create()->assignRole('order_followup'));
        $this->get('/admin/settings')->assertForbidden();
        $this->put('/admin/settings/theme', ['store_theme' => 'noir'])->assertForbidden();
        $this->put('/admin/settings/info', [])->assertForbidden();
        $this->put('/admin/settings/shipping', [])->assertForbidden();
    }

    public function test_owner_sees_the_page_without_renaissance(): void
    {
        $this->actingAs($this->owner());

        $this->get('/admin/settings')->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('admin/settings/index')
            ->where('themes', fn ($t) => collect($t)->contains('edition') && ! collect($t)->contains('renaissance'))
            ->has('governorates', 27));
    }

    public function test_activating_a_theme_changes_what_guests_see(): void
    {
        $this->actingAs($this->owner())->put('/admin/settings/theme', ['store_theme' => 'edition', 'theme_switcher' => false])->assertRedirect();
        $this->put('/admin/settings/theme', ['store_theme' => 'renaissance'])->assertSessionHasErrors('store_theme');
        auth()->logout();

        $this->get('/')->assertSee('data-theme="edition"', false);
        // switcher is off: guests can't override via query or cookie
        $this->get('/?theme=noir')->assertSee('data-theme="edition"', false);
        $this->withCookie('theme', 'noir')->get('/')->assertSee('data-theme="edition"', false);
    }

    public function test_switcher_is_off_for_guests_by_default(): void
    {
        config(['store.theme_switcher' => false]);

        $this->assertFalse(StoreSettings::themeSwitcher());
        $this->get('/?theme=noir')->assertSee('data-theme="edition"', false)->assertCookieMissing('theme');
    }

    public function test_guests_can_override_when_the_switcher_is_on(): void
    {
        Setting::putMany(['store_theme' => 'edition', 'theme_switcher' => true]);

        $this->get('/?theme=noir')->assertSee('data-theme="noir"', false)->assertCookie('theme', 'noir');
        $this->get('/')->assertSee('data-theme="edition"', false);
    }

    public function test_permitted_admin_can_preview_without_changing_the_active_theme(): void
    {
        Setting::putMany(['store_theme' => 'edition', 'theme_switcher' => false]);

        $this->actingAs($this->owner());
        $this->get('/?theme=noir&preview=1')->assertSee('data-theme="noir"', false)->assertCookieMissing('theme');
        $this->get('/')->assertSee('data-theme="edition"', false);

        // an admin without settings.manage is just a visitor
        $this->actingAs(User::factory()->create()->assignRole('order_followup'));
        $this->get('/?theme=noir')->assertSee('data-theme="edition"', false);
    }

    public function test_store_info_is_saved_normalized_and_shared(): void
    {
        $this->actingAs($this->owner())->put('/admin/settings/info', [
            'whatsapp' => '010 1234 5678',
            'phone' => '+201112223334',
            'instapay' => 'sumu@instapay',
            'vodafone_cash' => '٠١٠١٢٣٤٥٦٧٨',
            'facebook' => 'https://www.facebook.com/sumu',
            'instagram' => '',
            'pixel_id' => '123456789012345',
        ])->assertSessionHasNoErrors();

        $this->get('/')->assertInertia(fn (Assert $p) => $p
            ->where('store.whatsapp', '201012345678')
            ->where('store.phone', '01112223334')
            ->where('store.facebook', 'https://www.facebook.com/sumu')
            ->where('store.instagram', null)
            ->where('store.pixel', true));
        $this->get('/checkout')->assertInertia(fn (Assert $p) => $p
            ->where('payment.instapay', 'sumu@instapay')
            ->where('payment.vodafone_cash', '01012345678'));
        $this->get('/')->assertSee("fbq('init', \"123456789012345\")", false);
    }

    public function test_store_info_validation(): void
    {
        $this->actingAs($this->owner())->put('/admin/settings/info', [
            'whatsapp' => '12345',
            'phone' => 'abc',
            'vodafone_cash' => '01112345678',
            'facebook' => 'http://example.com/x',
            'instagram' => 'not a url',
            'instapay' => 'a b',
            'pixel_id' => 'xyz',
        ])->assertSessionHasErrors(['whatsapp', 'phone', 'vodafone_cash', 'facebook', 'instagram', 'instapay', 'pixel_id']);
    }

    public function test_shipping_fee_update_changes_checkout_totals(): void
    {
        $cairo = Governorate::where('name', 'القاهرة')->firstOrFail();
        $rows = Governorate::orderBy('sort')->orderBy('id')->get()->map(fn ($g) => [
            'id' => $g->id,
            'shipping_fee' => $g->id === $cairo->id ? 123 : $g->shipping_fee,
            'is_active' => $g->id === $cairo->id ? true : $g->is_active,
        ])->all();
        $giza = Governorate::where('name', 'الجيزة')->firstOrFail();
        $rows = collect($rows)->map(fn ($r) => $r['id'] === $giza->id ? [...$r, 'is_active' => false] : $r)->all();

        $this->actingAs($this->owner())->put('/admin/settings/shipping', ['governorates' => $rows])->assertSessionHasNoErrors();

        $this->assertSame(123, $cairo->fresh()->shipping_fee);
        $this->get('/checkout')->assertInertia(fn (Assert $p) => $p
            ->where('governorates', fn ($list) => collect($list)->firstWhere('id', $cairo->id)['shipping_fee'] === 123
                && collect($list)->firstWhere('id', $giza->id) === null));

        $this->put('/admin/settings/shipping', ['governorates' => [['id' => $cairo->id, 'shipping_fee' => -5, 'is_active' => true]]])
            ->assertSessionHasErrors('governorates.0.shipping_fee');
    }
}
