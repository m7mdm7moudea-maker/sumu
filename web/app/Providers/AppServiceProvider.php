<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Max 5 orders per 10 minutes per IP: stops spam without blocking real customers.
        RateLimiter::for('orders', fn (Request $request) => Limit::perMinutes(10, 5)->by($request->ip()));
    }
}
