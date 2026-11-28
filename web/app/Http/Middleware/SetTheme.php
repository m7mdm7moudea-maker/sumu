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
    public const THEMES = ['royal', 'edition', 'noir'];

    /** The store design when the owner has not picked one (owner decision 2026-11-30: إصدار). */
    public const DEFAULT = 'edition';

    /** Themes the owner may pick. */
    public static function selectable(): array
    {
        return self::THEMES;
    }

    public function handle(Request $request, Closure $next): Response
    {
        // staff who pick the theme or edit its content may preview any theme
        $staff = $request->user('web');
        $canPreview = (bool) ($staff?->can('settings.manage') || $staff?->can('content.manage'));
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
