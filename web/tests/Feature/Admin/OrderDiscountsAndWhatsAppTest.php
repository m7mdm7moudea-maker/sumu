<?php

namespace Tests\Feature\Admin;

use App\Actions\Admin\SaveOrder;
use App\Models\Governorate;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\Setting;
use App\Models\User;
use App\Support\WhatsApp\LinkWhatsAppSender;
use App\Support\WhatsApp\MessageTemplates;
use App\Support\WhatsApp\WhatsAppSender;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\URL;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OrderDiscountsAndWhatsAppTest extends TestCase
{
    use RefreshDatabase;

    private Governorate $cairo;

    /** @var \Illuminate\Support\Collection<int, ProductVariant> */
    private $variants;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
        $this->cairo = Governorate::where('name', 'القاهرة')->firstOrFail();
        $this->variants = ProductVariant::where('is_active', true)->orderBy('id')->limit(3)->get();
    }

    private function as(string $role): User
    {
        $user = User::factory()->create()->assignRole($role);
        $this->actingAs($user);

        return $user;
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'سلمى علي',
            'phone' => '01112345678',
            'governorate_id' => $this->cairo->id,
            'address' => '5 شارع النصر، مدينة نصر',
            'payment_method' => 'cod',
            'source' => 'messenger',
            'notes' => 'ملاحظة داخلية سرية',
            'items' => [
                ['variant_id' => $this->variants[0]->id, 'qty' => 2],
                ['variant_id' => $this->variants[1]->id, 'qty' => 1],
            ],
        ], $overrides);
    }

    private function subtotal(): int
    {
        return $this->variants[0]->price * 2 + $this->variants[1]->price;
    }

    private function makeOrder(array $overrides = []): Order
    {
        $this->as('owner');
        $this->post(route('admin.orders.store'), $this->payload($overrides))->assertSessionHasNoErrors();

        return Order::latest('id')->firstOrFail();
    }

    // ───────────────────────── manual discount ─────────────────────────

    public function test_percent_discount_is_converted_to_a_rounded_amount_and_reason_is_stored(): void
    {
        $order = $this->makeOrder(['discount_type' => 'percent', 'discount' => 15, 'discount_reason' => 'عميلة قديمة', 'deposit' => 50]);

        $expected = (int) round($this->subtotal() * 15 / 100);
        $this->assertSame($expected, $order->discount);
        $this->assertSame('عميلة قديمة', $order->discount_reason);
        $this->assertSame($this->subtotal() - $expected + $this->cairo->shipping_fee, $order->total);
        $this->assertSame(50, $order->deposit);
    }

    public function test_discount_is_capped_at_the_subtotal_and_percent_is_limited_to_100(): void
    {
        $this->assertSame(1000, SaveOrder::discountAmount(1000, 'percent', 100));
        $this->assertSame(330, SaveOrder::discountAmount(999, 'percent', 33)); // 329.67 rounds up
        $this->assertSame(1000, SaveOrder::discountAmount(1000, 'amount', 99999));
        $this->assertSame(0, SaveOrder::discountAmount(1000, 'amount', -5));

        $order = $this->makeOrder(['discount_type' => 'amount', 'discount' => 9999999]);
        $this->assertSame($this->subtotal(), $order->discount);
        $this->assertSame($this->cairo->shipping_fee, $order->total);

        $this->post(route('admin.orders.store'), $this->payload(['discount_type' => 'percent', 'discount' => 101]))->assertSessionHasErrors('discount');
    }

    public function test_edit_log_mentions_the_discount_reason(): void
    {
        $order = $this->makeOrder();
        $this->put(route('admin.orders.update', $order), $this->payload([
            'items' => $order->items->map(fn ($i) => ['id' => $i->id, 'variant_id' => $i->product_variant_id, 'qty' => $i->qty])->all(),
            'discount_type' => 'amount',
            'discount' => 40,
            'discount_reason' => 'اعتذار عن تأخير',
        ]))->assertSessionHasNoErrors();

        $order->refresh();
        $this->assertSame(40, $order->discount);
        $this->assertSame('اعتذار عن تأخير', $order->discount_reason);
        $note = $order->statusLogs()->reorder("id", "desc")->first()->note;
        $this->assertStringContainsString('الخصم 0←40', $note);
        $this->assertStringContainsString('اعتذار عن تأخير', $note);

        $this->get(route('admin.orders.show', $order))->assertInertia(fn (Assert $p) => $p->where('order.discount_reason', 'اعتذار عن تأخير'));
    }

    // ───────────────────────── bulk discount ─────────────────────────

    public function test_bulk_discount_replaces_discount_recomputes_totals_skips_closed_orders_and_logs(): void
    {
        $a = $this->makeOrder(['discount_type' => 'amount', 'discount' => 20, 'deposit' => $this->subtotal()]); // old discount + big deposit
        $b = $this->makeOrder(['phone' => '01222222222']);
        $closed = $this->makeOrder(['phone' => '01233333333']);
        $closed->update(['status' => 'collected']);
        $cancelled = $this->makeOrder(['phone' => '01244444444']);
        $cancelled->update(['status' => 'cancelled']);

        $this->as('manager');
        $this->patch(route('admin.orders.bulk-discount'), [
            'ids' => [$a->id, $b->id, $closed->id, $cancelled->id],
            'type' => 'percent',
            'value' => 50,
            'reason' => 'عرض الجمعة',
        ])->assertSessionHasNoErrors()->assertSessionHas('success', fn ($m) => str_contains($m, '2 طلب') && str_contains($m, 'اتخطّينا 2'));

        $half = (int) round($this->subtotal() * 50 / 100);
        foreach ([$a, $b] as $o) {
            $o->refresh();
            $this->assertSame($half, $o->discount, 'discount REPLACES the old one');
            $this->assertSame('عرض الجمعة', $o->discount_reason);
            $this->assertSame($o->subtotal - $half + $o->shipping_fee, $o->total);
            $this->assertStringContainsString('خصم 50%', $o->statusLogs()->reorder("id", "desc")->first()->note);
            $this->assertStringContainsString('عرض الجمعة', $o->statusLogs()->reorder("id", "desc")->first()->note);
        }
        $this->assertSame($a->fresh()->total, $a->fresh()->deposit); // deposit capped at the new total
        $this->assertSame(0, $closed->fresh()->discount);
        $this->assertSame($closed->subtotal + $closed->shipping_fee, $closed->fresh()->total);
        $this->assertSame(0, $cancelled->fresh()->discount);
    }

    public function test_bulk_discount_requires_the_edit_permission_and_valid_input(): void
    {
        $o = $this->makeOrder();

        $this->as('order_followup'); // can change status, cannot edit
        $this->patch(route('admin.orders.bulk-discount'), ['ids' => [$o->id], 'type' => 'amount', 'value' => 10])->assertForbidden();
        $this->as('data_entry');
        $this->patch(route('admin.orders.bulk-discount'), ['ids' => [$o->id], 'type' => 'amount', 'value' => 10])->assertForbidden();
        $this->assertSame(0, $o->fresh()->discount);

        $this->as('manager');
        $this->patch(route('admin.orders.bulk-discount'), ['ids' => [$o->id], 'type' => 'percent', 'value' => 150])->assertSessionHasErrors('value');
        $this->patch(route('admin.orders.bulk-discount'), ['ids' => [], 'type' => 'amount', 'value' => 10])->assertSessionHasErrors('ids');
        $this->assertSame(0, $o->fresh()->discount);
    }

    // ───────────────────────── tracking page ─────────────────────────

    public function test_tracking_page_requires_a_valid_signature(): void
    {
        $order = $this->makeOrder();
        auth()->logout();

        $this->get('/t/'.$order->id)->assertForbidden();
        $this->get(route('order.track', ['order' => $order->id, 'signature' => 'nope']))->assertForbidden();
        // a signature made for another order does not unlock this one
        $other = URL::signedRoute('order.track', ['order' => $order->id + 1]);
        $this->get(str_replace('/t/'.($order->id + 1), '/t/'.$order->id, $other))->assertForbidden();

        $this->get(MessageTemplates::trackingUrl($order))->assertOk()->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');

        // Facebook/WhatsApp in-app browsers append tracking params; the customer may switch language
        $this->get(MessageTemplates::trackingUrl($order).'&fbclid=IwAR0abc&lang=en')->assertOk();
        $this->get(MessageTemplates::trackingUrl($order).'&order=999')->assertForbidden();
    }

    public function test_tracking_page_shows_timeline_data_and_hides_internal_fields(): void
    {
        $order = $this->makeOrder(['discount_type' => 'amount', 'discount' => 30, 'discount_reason' => 'سبب داخلي']);
        $this->patch(route('admin.orders.status', $order), ['status' => 'confirmed']);
        $this->patch(route('admin.orders.status', $order), ['status' => 'shipped', 'note' => 'ملحوظة سجل داخلية']);
        auth()->logout();

        $res = $this->get(MessageTemplates::trackingUrl($order));
        $res->assertInertia(fn (Assert $p) => $p
            ->component('store/track')
            ->where('order.invoice_no', $order->invoice_no)
            ->where('order.status', 'shipped')
            ->where('order.phone', '011****5678')
            ->where('order.discount', 30)
            ->has('order.reached.confirmed')
            ->has('order.reached.shipped')
            ->has('order.items', 2)
            ->where('order.due', $order->total - $order->deposit)
            ->missing('order.notes')
            ->missing('order.cost')
            ->missing('order.discount_reason')
            ->missing('order.items.0.unit_cost')
            ->missing('order.logs'));

        $res->assertDontSee('01112345678')->assertDontSee('ملاحظة داخلية سرية')->assertDontSee('سبب داخلي')->assertDontSee('ملحوظة سجل داخلية');
    }

    // ───────────────────────── WhatsApp buttons ─────────────────────────

    public function test_order_page_passes_a_wa_me_link_with_the_tracking_url(): void
    {
        $order = $this->makeOrder();
        $tracking = MessageTemplates::trackingUrl($order);

        $this->get(route('admin.orders.show', $order))->assertInertia(fn (Assert $p) => $p
            ->where('whatsapp.tracking_url', $tracking)
            ->where('whatsapp.url', fn ($url) => str_starts_with($url, 'https://wa.me/201112345678?text=') && str_contains($url, rawurlencode($tracking)))
            ->where('whatsapp.message', fn ($m) => str_contains($m, (string) $order->invoice_no)));
    }

    public function test_status_message_follows_the_status_and_the_saved_template(): void
    {
        $order = $this->makeOrder();
        $this->patch(route('admin.orders.status', $order), ['status' => 'shipped'])->assertSessionHasNoErrors();
        $order->update(['shipping_company' => 'بوسطة']);
        MessageTemplates::save(['shipped' => 'يا {name} الطلب {invoice} اتشحن {company} - {due}']);

        $due = number_format($order->fresh()->total - $order->deposit);
        $this->get(route('admin.orders.show', $order))->assertInertia(fn (Assert $p) => $p
            ->where('whatsapp.message', "يا سلمى علي الطلب {$order->invoice_no} اتشحن مع بوسطة - {$due}"));
    }

    public function test_bulk_status_returns_a_whatsapp_link_per_changed_order(): void
    {
        $a = $this->makeOrder();
        $b = $this->makeOrder(['phone' => '01222222222']);
        $already = $this->makeOrder(['phone' => '01233333333']);
        $already->update(['status' => 'shipped']);

        $this->patch(route('admin.orders.bulk-status'), ['ids' => [$a->id, $b->id, $already->id], 'status' => 'shipped'])->assertSessionHasNoErrors();

        $queue = session('whatsapp_queue');
        $this->assertCount(2, $queue); // the one already shipped did not change → no message
        $this->assertSame([$a->id, $b->id], array_column($queue, 'id'));
        $this->assertStringStartsWith('https://wa.me/201112345678?text=', $queue[0]['url']);
        $this->assertStringContainsString(rawurlencode(MessageTemplates::trackingUrl($a)), $queue[0]['url']);

        // the index page receives it as a prop right after the redirect
        $this->withSession(['whatsapp_queue' => $queue])->get(route('admin.orders.index', ['status' => 'all']))
            ->assertInertia(fn (Assert $p) => $p->has('whatsapp_queue', 2)->where('whatsapp_queue.0.name', 'سلمى علي'));
    }

    public function test_an_automatic_sender_sends_first_and_only_falls_back_to_links_when_it_cannot(): void
    {
        $this->app->singleton(WhatsAppSender::class, fn () => new class extends LinkWhatsAppSender
        {
            public array $sent = [];

            public function sendsAutomatically(): bool
            {
                return true;
            }

            public function send(string $phone, string $message): bool
            {
                $this->sent[] = $phone;

                return $phone !== '01222222222'; // this one "fails" → falls back to a link
            }
        });
        $a = $this->makeOrder();
        $b = $this->makeOrder(['phone' => '01222222222']);

        $this->patch(route('admin.orders.bulk-status'), ['ids' => [$a->id, $b->id], 'status' => 'confirmed']);

        $this->assertSame(['01112345678', '01222222222'], $this->app->make(WhatsAppSender::class)->sent);
        $this->assertSame([$b->id], array_column(session('whatsapp_queue'), 'id'));
        $this->assertStringContainsString('بعتنا 1 رسالة', session('success'));
    }

    // ───────────────────────── message templates ─────────────────────────

    public function test_templates_save_reset_and_require_the_settings_permission(): void
    {
        $defaults = MessageTemplates::defaults();

        $this->as('manager');
        $this->put(route('admin.settings.whatsapp'), ['templates' => ['new' => 'x']])->assertForbidden();

        $this->as('owner');
        $this->put(route('admin.settings.whatsapp'), ['templates' => [
            'new' => "أهلاً {name}\r\nطلبك {invoice}",
            'shipped' => $defaults['shipped'], // unchanged → not stored
            'confirmed' => '   ',               // blank → default
            'bogus' => 'ignored',               // unknown key → ignored
        ]])->assertSessionHasNoErrors();

        $this->assertSame(['new' => "أهلاً {name}\nطلبك {invoice}"], Setting::get('whatsapp_templates'));
        $this->assertSame("أهلاً {name}\nطلبك {invoice}", MessageTemplates::all()['new']);
        $this->assertSame($defaults['confirmed'], MessageTemplates::all()['confirmed']);

        $this->get(route('admin.settings.edit'))->assertInertia(fn (Assert $p) => $p
            ->where('whatsapp.templates.new', "أهلاً {name}\nطلبك {invoice}")
            ->where('whatsapp.defaults.new', $defaults['new'])
            ->has('whatsapp.labels')
            ->has('whatsapp.samples'));

        // reset: sending the default text (what "رجوع للنص الأصلي" does) clears the override
        $this->put(route('admin.settings.whatsapp'), ['templates' => ['new' => $defaults['new']]])->assertSessionHasNoErrors();
        $this->assertSame([], Setting::get('whatsapp_templates'));
        $this->assertSame($defaults['new'], MessageTemplates::all()['new']);
    }

    public function test_template_length_is_limited(): void
    {
        $this->as('owner');
        $this->put(route('admin.settings.whatsapp'), ['templates' => ['new' => str_repeat('ا', 1001)]])->assertSessionHasErrors('templates.new');
        $this->put(route('admin.settings.whatsapp'), ['templates' => ['new' => str_repeat('ا', 1000)]])->assertSessionHasNoErrors();
    }
}
