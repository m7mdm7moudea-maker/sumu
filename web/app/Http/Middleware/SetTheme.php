<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Symfony\Component\HttpFoundation\Response;

/**
 * Storefront design theme, so the owner/client can compare designs on the same data.
 * `?theme=royal|editorial|minimal|noir` switches and remembers it in a cookie.
 */
class SetTheme
{
    public const THEMES = ['royal', 'editorial', 'minimal', 'noir', 'edition', 'atelier', 'renaissance'];

    public function handle(Request $request, Closure $next): Response
    {
        $requested = $request->query('theme');
        $default = in_array(config('store.theme'), self::THEMES, true) ? config('store.theme') : 'royal';
        $theme = in_array($requested, self::THEMES, true)
            ? $requested
            : (in_array($request->cookie('theme'), self::THEMES, true) ? $request->cookie('theme') : $default);

        app()->instance('store.theme', $theme);

        $response = $next($request);

        if (in_array($requested, self::THEMES, true)) {
            Cookie::queue('theme', $requested, 60 * 24 * 365);
        }

        return $response;
    }
}
