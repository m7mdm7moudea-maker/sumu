<?php

namespace App\Support;

use App\Models\Category;
use Throwable;

/**
 * Data for the branded error pages (resources/views/errors). They render outside the normal middleware
 * (a missing route never reaches the web group), so everything here is read defensively: a 500 caused by the
 * database must still show a decent page.
 */
class ErrorPage
{
    /** Copy per status: [kicker, title, body]. Arabic is the key; English below. */
    private const COPY = [
        403 => ['المكان ده مش متاح', 'الباب ده مقفول', 'الصفحة دي محتاجة صلاحية مش معاكي. لو شايفة إن ده غلط، كلّمينا ونساعدك.'],
        404 => ['الصفحة مش موجودة', 'الخيط ده ملوش آخر', 'يمكن اللينك اتغيّر أو القطعة خلصت. بس تشكيلة سُمو كلها مستنياكي.'],
        419 => ['انتهى وقت الصفحة', 'سبتيها شوية فنامت', 'عدّى وقت طويل من غير حركة. ارجعي للصفحة وجرّبي تاني.'],
        429 => ['محاولات كتير', 'على مهلك شوية', 'جرّبتي كذا مرة ورا بعض. استني دقيقة وجرّبي تاني.'],
        500 => ['حصلت مشكلة عندنا', 'الإبرة وقعت منّا', 'إحنا شغالين عليها حالًا. جرّبي كمان شوية، أو ابعتيلنا على واتساب ونكمّل معاكي.'],
        503 => ['صيانة قصيرة', 'بنجهّزلك حاجة حلوة', 'الموقع في لمسات أخيرة وراجعين قريب جدًا.'],
    ];

    private const EN = [
        'المكان ده مش متاح' => 'Not available', 'الباب ده مقفول' => 'This door is closed',
        'الصفحة دي محتاجة صلاحية مش معاكي. لو شايفة إن ده غلط، كلّمينا ونساعدك.' => 'This page needs a permission you don\'t have. If that looks wrong, message us and we\'ll help.',
        'الصفحة مش موجودة' => 'Page not found', 'الخيط ده ملوش آخر' => 'This thread leads nowhere',
        'يمكن اللينك اتغيّر أو القطعة خلصت. بس تشكيلة سُمو كلها مستنياكي.' => 'The link may have changed or the piece sold out. The whole Sumu collection is still waiting for you.',
        'انتهى وقت الصفحة' => 'Page expired', 'سبتيها شوية فنامت' => 'It dozed off while you were away',
        'عدّى وقت طويل من غير حركة. ارجعي للصفحة وجرّبي تاني.' => 'It was idle for a while. Go back and try again.',
        'محاولات كتير' => 'Too many attempts', 'على مهلك شوية' => 'Take it slow',
        'جرّبتي كذا مرة ورا بعض. استني دقيقة وجرّبي تاني.' => 'You tried several times in a row. Wait a minute and try again.',
        'حصلت مشكلة عندنا' => 'Something went wrong', 'الإبرة وقعت منّا' => 'We dropped the needle',
        'إحنا شغالين عليها حالًا. جرّبي كمان شوية، أو ابعتيلنا على واتساب ونكمّل معاكي.' => 'We\'re on it. Try again shortly, or message us on WhatsApp and we\'ll finish your order with you.',
        'صيانة قصيرة' => 'Short maintenance', 'بنجهّزلك حاجة حلوة' => 'Something lovely is on its way',
        'الموقع في لمسات أخيرة وراجعين قريب جدًا.' => 'We\'re adding final touches and will be back very soon.',
        'الرئيسية' => 'Home', 'رجوع' => 'Go back', 'جرّبي تاني' => 'Try again', 'كلّمينا على واتساب' => 'Message us on WhatsApp',
        'أو تسوّقي من هنا' => 'Or shop from here', 'العروض' => 'Offers', 'السلام عليكم، قابلتني مشكلة في الموقع (:status).' => 'Hello, I ran into a problem on the website (:status).',
    ];

    /** Visual tone per store design. */
    private const TONES = [
        'edition' => ['bg' => '#f3ece1', 'bg2' => '#e9dfcf', 'ink' => '#170a1b', 'muted' => '#6b5a62', 'gold' => '#b98a4a', 'card' => '#fbf7f0'],
        'royal' => ['bg' => '#fbf7f0', 'bg2' => '#f1e8f2', 'ink' => '#2a0e31', 'muted' => '#6d5873', 'gold' => '#b8913f', 'card' => '#ffffff'],
        'noir' => ['bg' => '#1a0a21', 'bg2' => '#24102d', 'ink' => '#f5efe6', 'muted' => '#bcaac2', 'gold' => '#d4b16a', 'card' => '#24102d'],
    ];

    public static function data(int $status): array
    {
        $copy = self::COPY[$status] ?? self::COPY[$status >= 500 ? 500 : 404];
        $locale = self::locale();
        $t = fn (string $ar) => $locale === 'en' ? (self::EN[$ar] ?? $ar) : $ar;

        $theme = self::safe(fn () => StoreSettings::theme(), 'edition');

        return [
            'status' => $status,
            'locale' => $locale,
            'dir' => $locale === 'en' ? 'ltr' : 'rtl',
            'kicker' => $t($copy[0]),
            'title' => $t($copy[1]),
            'body' => $t($copy[2]),
            'tone' => self::TONES[$theme] ?? self::TONES['edition'],
            'dark' => $theme === 'noir',
            'name' => self::safe(fn () => StoreSettings::text('name'), 'سُمو'),
            'logo' => self::safe(fn () => StoreSettings::storefront()['logos']['header'], '/media/logo-gold.png'),
            'whatsapp' => self::safe(fn () => StoreSettings::get('whatsapp'), null),
            'whatsappText' => str_replace(':status', (string) $status, $t('السلام عليكم، قابلتني مشكلة في الموقع (:status).')),
            // only for "not found": a few doors back into the shop
            'categories' => $status === 404 ? self::safe(fn () => Category::where('is_active', true)
                ->whereHas('products', fn ($q) => $q->where('is_active', true))->orderBy('sort')->limit(6)->get()
                ->map(fn (Category $c) => ['name' => Localized::get($c, 'name'), 'url' => route('category', $c->slug)])->all(), []) : [],
            'labels' => [
                'home' => $t('الرئيسية'), 'back' => $t('رجوع'), 'retry' => $t('جرّبي تاني'),
                'whatsapp' => $t('كلّمينا على واتساب'), 'shop' => $t('أو تسوّقي من هنا'), 'offers' => $t('العروض'),
            ],
        ];
    }

    private static function locale(): string
    {
        $request = request();
        $lang = $request->query('lang') ?? $request->cookie('locale');

        return $lang === 'en' ? 'en' : 'ar';
    }

    private static function safe(callable $fn, mixed $fallback): mixed
    {
        try {
            return $fn() ?? $fallback;
        } catch (Throwable) {
            return $fallback;
        }
    }
}
