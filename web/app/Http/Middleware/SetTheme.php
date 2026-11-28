<?php

namespace App\Http\Middleware;

use App\Support\StoreSettings;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Symfony\Component\HttpFoundation\Response;

/**
 * Storefront design theme. Visitors get the ACTIVE theme chosen in the dashboard (settings.store_theme).
 * `?theme=` and the `theme` cookie are honoured only for admins who can manage settings (preview)
 * or when the owner turned the visitor design switcher on. `?preview=1` keeps a preview stateless.
 */
class SetTheme
{
    public const THEMES = ['royal', 'editorial', 'minimal', 'noir', 'edition', 'atelier', 'renaissance'];

    /** Themes the owner may pick (renaissance is a cancelled placeholder). */
    public static function selectable(): array
    {
        return array_values(array_diff(self::THEMES, ['renaissance']));
    }

    public function handle(Request $request, Closure $next): Response
    {
        $canPreview = (bool) $request->user()?->can('settings.manage');
        $switcher = StoreSettings::themeSwitcher();
        $mayOverride = $canPreview || $switcher;

        $requested = $request->query('theme');
        $requested = $mayOverride && in_array($requested, self::THEMES, true) ? $requested : null;
        $cookie = $request->cookie('theme');
        $cookie = $mayOverride && in_array($cookie, self::THEMES, true) ? $cookie : null;

        app()->instance('store.theme', $requested ?? $cookie ?? StoreSettings::theme());

        $response = $next($request);

        if ($requested && ! $request->boolean('preview')) {
            Cookie::queue('theme', $requested, 60 * 24 * 365);
        }

        return $response;
    }
}
