<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Symfony\Component\HttpFoundation\Response;

/**
 * Storefront language: Arabic (default, RTL) or English (LTR).
 * `?lang=en|ar` switches and remembers the choice in a cookie for a year.
 */
class SetLocale
{
    public const SUPPORTED = ['ar', 'en'];

    public function handle(Request $request, Closure $next): Response
    {
        $requested = $request->query('lang');
        $locale = in_array($requested, self::SUPPORTED, true)
            ? $requested
            : (in_array($request->cookie('locale'), self::SUPPORTED, true) ? $request->cookie('locale') : 'ar');

        app()->setLocale($locale);

        $response = $next($request);

        if ($requested && in_array($requested, self::SUPPORTED, true)) {
            Cookie::queue('locale', $requested, 60 * 24 * 365);
        }

        return $response;
    }
}
