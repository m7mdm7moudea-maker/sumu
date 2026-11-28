<?php

namespace Tests\Feature\Admin;

use App\Models\Governorate;
use App\Models\ProductVariant;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StoreIdentityTest extends TestCase
{
    use RefreshDatabase;

    /** 1x1 transparent PNG (square, no GD needed to build it). */
    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
        Storage::fake('public');
    }

    private function owner(): User
    {
        return User::where('email', 'admin@sumu.test')->firstOrFail()->assignRole('owner');
    }

    private function png(string $name = 'logo.png'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, base64_decode(self::PNG));
    }

    /** A complete, valid identity payload; override pieces per test. */
    private function payload(array $override = []): array
    {
        return array_replace_recursive([
            'texts' => [
                'name' => ['ar' => 'سُمو', 'en' => ''],
                'tagline' => ['ar' => 'هُويةٌ تسمو بكِ', 'en' => ''],
            ],
            'announcement' => ['enabled' => true, 'items' => [['ar' => 'شحن مجاني', 'en' => 'Free shipping']]],
            'email' => null,
            'deposit_amount' => 0,
            'max_qty' => 10,
        ], $override);
    }

    public function test_saving_requires_settings_manage(): void
    {
        $this->put('/admin/settings/identity', $this->payload())->assertRedirect('/login');

        $this->actingAs(User::factory()->create()->assignRole('order_followup'));
        $this->get('/admin/settings')->assertForbidden();
        $this->put('/admin/settings/identity', $this->payload())->assertForbidden();
        $this->post('/admin/settings/brand/logo', ['file' => $this->png()])->assertForbidden();
        $this->delete('/admin/settings/brand/logo')->assertForbidden();
        $this->assertFalse(Setting::has('store_texts'));
    }

    public function test_defaults_render_when_nothing_is_saved(): void
    {
        $this->get('/')->assertOk()->assertInertia(fn (Assert $p) => $p
            ->where('store.name', 'سُمو')
            ->where('store.tagline', 'هُويةٌ تسمو بكِ')
            ->where('store.announcement', ['الدفع عند الاستلام', 'شحن لكل محافظات مصر', 'خامات مختارة بعناية', 'تأكيد الطلب على واتساب'])
            ->where('store.footer.blurb', 'خمارات ونقابات وكل ما يخص الزي الشرعي، بخامات مريحة وتصميمات راقية.')
            ->where('store.footer.address', null)
            ->where('store.footer.hours', null)
            ->where('store.footer.email', null)
            ->where('store.footer.copyright', 'كل الحقوق محفوظة')
            ->where('store.badges', ['الدفع عند الاستلام', 'شحن لكل المحافظات'])
            ->where('store.deposit.amount', 0)
            ->where('store.deposit.note', 'حوّلي العربون على أي رقم من دول وارفعي صورة الإيصال:')
            ->where('store.thanks', 'هنكلمك قريب على الموبايل نأكد الطلب ونحدد ميعاد الشحن.')
            ->where('store.logos.header', '/media/logo-gold.png')
            ->where('store.logos.lockup_white', '/media/logo-lockup-white.png')
            ->where('store.max_qty', 10));

        $this->get('/')->assertSee('<link rel="icon" href="/favicon-32.png"', false)->assertSee(url('/media/og.jpg'), false);
    }

    public function test_saved_texts_show_per_locale_with_english_fallback(): void
    {
        $this->actingAs($this->owner());
        $this->put('/admin/settings/identity', $this->payload([
            'texts' => [
                'name' => ['ar' => 'نور', 'en' => 'Noor'],
                'tagline' => ['ar' => 'شعار جديد', 'en' => ''],
                'footer_address' => ['ar' => 'القاهرة، مصر', 'en' => 'Cairo, Egypt'],
                'footer_hours' => ['ar' => 'يوميًا ١٠ص - ١٠م', 'en' => ''],
                'badge_cod' => ['ar' => 'ادفعي لما تستلمي', 'en' => ''],
                'seo_description' => ['ar' => 'وصف جديد للمتجر', 'en' => 'New store description'],
            ],
            'email' => 'hello@sumu.test',
            'deposit_amount' => 100,
            'max_qty' => 7,
        ]))->assertSessionHasNoErrors();

        $this->get('/')->assertInertia(fn (Assert $p) => $p
            ->where('store.name', 'نور')
            ->where('store.tagline', 'شعار جديد')
            ->where('store.footer.address', 'القاهرة، مصر')
            ->where('store.footer.hours', 'يوميًا ١٠ص - ١٠م')
            ->where('store.footer.email', 'hello@sumu.test')
            ->where('store.badges.0', 'ادفعي لما تستلمي')
            ->where('store.badges.1', 'شحن لكل المحافظات')
            ->where('store.deposit.amount', 100)
            ->where('store.max_qty', 7)
            ->where('store.announcement', ['شحن مجاني']));
        $this->get('/')->assertSee('<meta name="description" content="وصف جديد للمتجر">', false);

        $this->get('/?lang=en')->assertInertia(fn (Assert $p) => $p
            ->where('store.name', 'Noor')
            ->where('store.tagline', 'شعار جديد') // no English and no en.json entry -> Arabic
            ->where('store.footer.address', 'Cairo, Egypt')
            ->where('store.badges.1', __('شحن لكل المحافظات', [], 'en')) // en.json translation of the default
            ->where('store.announcement', ['Free shipping']));
        $this->get('/?lang=en')->assertSee('<meta name="description" content="New store description">', false);
    }

    public function test_announcement_off_hides_it(): void
    {
        $this->actingAs($this->owner());
        $this->put('/admin/settings/identity', $this->payload(['announcement' => ['enabled' => false]]))->assertSessionHasNoErrors();

        $this->get('/')->assertInertia(fn (Assert $p) => $p->where('store.announcement', []));
    }

    public function test_validation(): void
    {
        $this->actingAs($this->owner());
        $seven = array_fill(0, 7, ['ar' => 'x', 'en' => '']);

        $this->put('/admin/settings/identity', $this->payload(['announcement' => ['items' => $seven]]))->assertSessionHasErrors('announcement.items');
        $this->put('/admin/settings/identity', $this->payload(['max_qty' => 0]))->assertSessionHasErrors('max_qty');
        $this->put('/admin/settings/identity', $this->payload(['max_qty' => 51]))->assertSessionHasErrors('max_qty');
        $this->put('/admin/settings/identity', $this->payload(['deposit_amount' => -5]))->assertSessionHasErrors('deposit_amount');
        $this->put('/admin/settings/identity', $this->payload(['email' => 'nope']))->assertSessionHasErrors('email');
        $this->put('/admin/settings/identity', $this->payload(['texts' => ['name' => ['ar' => str_repeat('س', 41)]]]))->assertSessionHasErrors('texts.name.ar');
    }

    public function test_logo_upload_stores_the_file_and_reset_falls_back(): void
    {
        $this->actingAs($this->owner());

        $this->post('/admin/settings/brand/logo', ['file' => $this->png()])->assertSessionHasNoErrors();
        $path = Setting::get('brand_images')['logo'];
        Storage::disk('public')->assertExists($path);
        $this->assertStringStartsWith('brand/', $path);
        $this->get('/')->assertInertia(fn (Assert $p) => $p->where('store.logos.header', '/storage/'.$path)->where('store.logos.header_white', '/media/logo-white.png'));

        // replacing deletes the old file
        $this->post('/admin/settings/brand/logo', ['file' => $this->png('b.png')])->assertSessionHasNoErrors();
        Storage::disk('public')->assertMissing($path);
        $second = Setting::get('brand_images')['logo'];
        Storage::disk('public')->assertExists($second);

        $this->delete('/admin/settings/brand/logo')->assertSessionHasNoErrors();
        Storage::disk('public')->assertMissing($second);
        $this->get('/')->assertInertia(fn (Assert $p) => $p->where('store.logos.header', '/media/logo-gold.png'));

        $this->post('/admin/settings/brand/favicon', ['file' => $this->png()])->assertSessionHasNoErrors();
        $this->get('/')->assertSee('/storage/'.Setting::get('brand_images')['favicon'], false);
    }

    public function test_invalid_files_are_rejected(): void
    {
        $this->actingAs($this->owner());
        $svg = UploadedFile::fake()->createWithContent('x.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
        // a real (non-fake) upload so the content is sniffed: text renamed to .png
        $tmp = tempnam(sys_get_temp_dir(), 'sumu');
        file_put_contents($tmp, 'not an image at all');
        $text = new UploadedFile($tmp, 'x.png', 'image/png', null, true);
        $big = UploadedFile::fake()->createWithContent('big.png', base64_decode(self::PNG).str_repeat('0', 1100 * 1024));

        $this->post('/admin/settings/brand/logo', ['file' => $svg])->assertSessionHasErrors('file');
        $this->post('/admin/settings/brand/logo', ['file' => $text])->assertSessionHasErrors('file');
        $this->post('/admin/settings/brand/logo', ['file' => $big])->assertSessionHasErrors('file');
        $this->post('/admin/settings/brand/logo', [])->assertSessionHasErrors('file');
        $this->post('/admin/settings/brand/unknown', ['file' => $this->png()])->assertNotFound();
        $this->assertFalse(Setting::has('brand_images'));
    }

    public function test_max_qty_setting_drives_checkout_validation(): void
    {
        $this->actingAs($this->owner());
        $this->put('/admin/settings/identity', $this->payload(['max_qty' => 3]))->assertSessionHasNoErrors();
        auth()->logout();

        $variant = ProductVariant::where('is_active', true)->firstOrFail();
        $payload = fn (int $qty) => [
            'name' => 'منى أحمد',
            'phone' => '01012345678',
            'governorate_id' => Governorate::where('name', 'القاهرة')->firstOrFail()->id,
            'address' => '12 شارع التحرير، الدقي',
            'payment_method' => 'cod',
            'items' => [['variant_id' => $variant->id, 'qty' => $qty]],
        ];

        $this->post(route('checkout.store'), $payload(4))->assertSessionHasErrors('items.0.qty');
        $this->post(route('checkout.store'), $payload(3))->assertSessionHasNoErrors();
    }

    public function test_settings_page_receives_the_identity_data(): void
    {
        $this->actingAs($this->owner());
        $this->get('/admin/settings')->assertInertia(fn (Assert $p) => $p
            ->component('admin/settings/index')
            ->where('identity.texts.name.ar', 'سُمو')
            ->where('identity.max_qty', 10)
            ->has('identity.brand.og')
            ->has('identity.announcement.items', 4));
    }
}
