<?php

namespace App\Support;

use App\Http\Middleware\SetTheme;
use App\Models\Setting;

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

        return in_array($theme, SetTheme::selectable(), true) ? $theme : 'royal';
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
}
