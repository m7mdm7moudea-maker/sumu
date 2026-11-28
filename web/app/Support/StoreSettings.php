<?php

namespace App\Support;

use App\Http\Middleware\SetTheme;
use App\Models\Setting;
use Illuminate\Support\Facades\Storage;

/** Store config edited from the dashboard (settings table), falling back to config/store.php (.env). */
class StoreSettings
{
    /** Info fields editable from the dashboard, mapped to their config/store.php key. */
    public const INFO = [
        'whatsapp' => 'store.whatsapp',
        'phone' => 'store.phone',
        'instapay' => 'store.instapay',
        'vodafone_cash' => 'store.vodafone_cash',
        'facebook' => 'store.facebook',
        'instagram' => 'store.instagram',
        'pixel_id' => 'store.pixel_id',
    ];

    public static function get(string $key): mixed
    {
        return Setting::get($key, config(self::INFO[$key] ?? "store.$key"));
    }

    public static function theme(): string
    {
        $theme = Setting::get('store_theme', config('store.theme'));

        return in_array($theme, SetTheme::selectable(), true) ? $theme : SetTheme::DEFAULT;
    }

    /** Once an owner has picked a theme the visitor switcher is off unless they turn it on. */
    public static function themeSwitcher(): bool
    {
        if (Setting::has('theme_switcher')) {
            return (bool) Setting::get('theme_switcher');
        }

        return Setting::has('store_theme') ? false : (bool) config('store.theme_switcher');
    }

    /** @return array<string, ?string> */
    public static function info(): array
    {
        return collect(array_keys(self::INFO))->mapWithKeys(fn ($k) => [$k => self::get($k)])->all();
    }

    // ───────── Store identity & fixed texts (dashboard tab "هوية ونصوص المتجر") ─────────

    /** Brand image slots → today's file (relative to public/). A custom upload lives on the public disk under brand/. */
    public const BRAND_SLOTS = [
        'logo' => 'media/logo-gold.png',
        'logo_white' => 'media/logo-white.png',
        'lockup' => 'media/logo-lockup-gold.png',
        'lockup_white' => 'media/logo-lockup-white.png',
        'favicon' => 'favicon-32.png',
        'og' => 'media/og.jpg',
    ];

    /** Max length of each bilingual text field. */
    public const TEXT_LIMITS = [
        'name' => 40,
        'tagline' => 80,
        'footer_blurb' => 300,
        'footer_address' => 200,
        'footer_hours' => 120,
        'copyright' => 80,
        'badge_cod' => 40,
        'badge_shipping' => 40,
        'deposit_option' => 120,
        'deposit_note' => 200,
        'thanks_message' => 250,
        'badge_offer' => 24,
        'badge_sold_out' => 24,
        'price_on_request' => 40,
        'ask_price_cta' => 50,
        'ask_price_message' => 300,
        'seo_description' => 300,
    ];

    /** Arabic default of every text (= what the storefront showed before it became editable). */
    public static function textDefaults(): array
    {
        return [
            'name' => config('store.name_ar'),
            'tagline' => config('store.tagline'),
            'footer_blurb' => 'خمارات ونقابات وكل ما يخص الزي الشرعي، بخامات مريحة وتصميمات راقية.',
            'footer_address' => '',
            'footer_hours' => '',
            'copyright' => 'كل الحقوق محفوظة',
            'badge_cod' => 'الدفع عند الاستلام',
            'badge_shipping' => 'شحن لكل المحافظات',
            'deposit_option' => 'إنستاباي أو فودافون كاش، والباقي عند الاستلام',
            'deposit_note' => 'حوّلي العربون على أي رقم من دول وارفعي صورة الإيصال:',
            'thanks_message' => 'هنكلمك قريب على الموبايل نأكد الطلب ونحدد ميعاد الشحن.',
            'badge_offer' => 'عرض خاص',
            'badge_sold_out' => 'نفدت الكمية',
            'price_on_request' => 'السعر عند الطلب',
            'ask_price_cta' => 'اسألي عن السعر على واتساب',
            'ask_price_message' => 'السلام عليكم، عايزة أعرف سعر :product لون :color
:link',
            'seo_description' => 'خمارات ونقابات وفساتين بخامات مريحة وتصميمات راقية. اطلبي أونلاين والدفع عند الاستلام لكل محافظات مصر.',
        ];
    }

    public static function defaultAnnouncements(): array
    {
        return ['الدفع عند الاستلام', 'شحن لكل محافظات مصر', 'خامات مختارة بعناية', 'تأكيد الطلب على واتساب'];
    }

    private static function translate(string $ar): string
    {
        return $ar === '' ? '' : (string) __($ar, [], 'en'); // always the English dictionary (also used for the dashboard's English placeholders)
    }

    /**
     * Every text with its Arabic value (saved, else default) and the saved English one ('' when empty).
     *
     * @return array<string, array{ar: string, en: string}>
     */
    public static function texts(): array
    {
        $saved = (array) Setting::get('store_texts', []);
        $out = [];
        foreach (self::textDefaults() as $key => $default) {
            $ar = $saved[$key]['ar'] ?? null;
            $en = $saved[$key]['en'] ?? null;
            $out[$key] = ['ar' => filled($ar) ? (string) $ar : (string) $default, 'en' => filled($en) ? (string) $en : ''];
        }

        return $out;
    }

    /** The text in the visitor's language: English when she browses in English and it is filled, else en.json's translation of the Arabic, else Arabic. */
    public static function text(string $key): string
    {
        $t = self::texts()[$key] ?? ['ar' => '', 'en' => ''];
        if (app()->getLocale() !== 'en') {
            return $t['ar'];
        }

        return $t['en'] !== '' ? $t['en'] : self::translate($t['ar']);
    }

    /** Footer e-mail (optional, one value for both languages). */
    public static function email(): ?string
    {
        $e = Setting::get('store_email');

        return filled($e) ? (string) $e : null;
    }

    /** @return array{enabled: bool, items: list<array{ar: string, en: string}>} */
    public static function announcement(): array
    {
        $saved = (array) Setting::get('store_announcement', []);
        $items = collect($saved['items'] ?? [])->filter(fn ($i) => filled($i['ar'] ?? null))
            ->map(fn ($i) => ['ar' => (string) $i['ar'], 'en' => (string) ($i['en'] ?? '')])->values()->take(6)->all();
        if (! $items) {
            $items = array_map(fn ($a) => ['ar' => $a, 'en' => ''], self::defaultAnnouncements());
        }

        return ['enabled' => (bool) ($saved['enabled'] ?? true), 'items' => $items];
    }

    /** Bar messages in the visitor's language ([] when the bar is off). */
    public static function announcementItems(): array
    {
        $a = self::announcement();
        if (! $a['enabled']) {
            return [];
        }
        $en = app()->getLocale() === 'en';

        return array_map(fn ($i) => $en ? ($i['en'] !== '' ? $i['en'] : self::translate($i['ar'])) : $i['ar'], $a['items']);
    }

    /** English fallbacks shown as placeholders in the dashboard (en.json translation of each Arabic default). */
    public static function englishDefaults(): array
    {
        $out = ['texts' => [], 'announcement' => []];
        foreach (self::textDefaults() as $key => $ar) {
            $out['texts'][$key] = self::translate($ar);
        }
        foreach (self::defaultAnnouncements() as $ar) {
            $out['announcement'][] = self::translate($ar);
        }

        return $out;
    }

    /** Deposit amount to display (EGP, 0 = not stated). Display only: order totals never read it. */
    public static function depositAmount(): int
    {
        return max(0, (int) Setting::get('deposit_amount', 0));
    }

    public static function maxQty(): int
    {
        return min(50, max(1, (int) Setting::get('max_qty', config('store.max_qty'))));
    }

    /** URL path of a brand image: the uploaded file, else today's file. */
    public static function brandUrl(string $slot): string
    {
        $path = ((array) Setting::get('brand_images', []))[$slot] ?? null;

        return '/'.($path ? 'storage/'.ltrim($path, '/') : self::BRAND_SLOTS[$slot]);
    }

    /** @return array<string, array{url: string, custom: bool, default: string}> */
    public static function brand(): array
    {
        $saved = (array) Setting::get('brand_images', []);

        return collect(self::BRAND_SLOTS)->map(fn ($default, $slot) => [
            'url' => self::brandUrl($slot),
            'custom' => ! empty($saved[$slot]),
            'default' => '/'.$default,
        ])->all();
    }

    /** Replace (or, with null, reset) one brand image, deleting the file it replaces. */
    public static function setBrandImage(string $slot, ?string $path): void
    {
        $saved = (array) Setting::get('brand_images', []);
        if (! empty($saved[$slot])) {
            Storage::disk('public')->delete($saved[$slot]);
        }
        if ($path) {
            $saved[$slot] = $path;
        } else {
            unset($saved[$slot]);
        }
        Setting::put('brand_images', $saved);
    }

    /** What the storefront chrome and fixed texts need (shared with every page, in the visitor's language). */
    public static function storefront(): array
    {
        return [
            'name' => self::text('name'),
            'tagline' => self::text('tagline'),
            'announcement' => self::announcementItems(),
            'footer' => [
                'blurb' => self::text('footer_blurb'),
                'address' => self::text('footer_address') ?: null,
                'hours' => self::text('footer_hours') ?: null,
                'email' => self::email(),
                'copyright' => self::text('copyright'),
            ],
            'badges' => [self::text('badge_cod'), self::text('badge_shipping')],
            'deposit' => [
                'option' => self::text('deposit_option'),
                'note' => self::text('deposit_note'),
                'amount' => self::depositAmount(),
            ],
            'thanks' => self::text('thanks_message'),
            'labels' => [
                'offer' => self::text('badge_offer'),
                'sold_out' => self::text('badge_sold_out'),
                'price_on_request' => self::text('price_on_request'),
                'ask_price' => self::text('ask_price_cta'),
                'ask_price_message' => self::text('ask_price_message'),
            ],
            'logos' => [
                'header' => self::brandUrl('logo'),
                'header_white' => self::brandUrl('logo_white'),
                'lockup' => self::brandUrl('lockup'),
                'lockup_white' => self::brandUrl('lockup_white'),
            ],
            'max_qty' => self::maxQty(),
        ];
    }
}
