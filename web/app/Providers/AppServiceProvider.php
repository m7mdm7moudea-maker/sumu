<?php

namespace App\Providers;

use App\Support\WhatsApp\LinkWhatsAppSender;
use App\Support\WhatsApp\WhatsAppSender;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // WhatsApp: "link" (ready-message buttons) until the Business API driver is added — see WhatsAppSender.
        $this->app->bind(WhatsAppSender::class, fn () => match (config('services.whatsapp.driver', 'link')) {
            default => new LinkWhatsAppSender,
        });
    }

    public function boot(): void
    {
        // The brand owner can do everything, including permissions added later.
        Gate::before(fn ($user) => $user->hasRole('owner') ? true : null);

        // Max 5 orders per 10 minutes per IP: stops spam without blocking real customers.
        RateLimiter::for('orders', fn (Request $request) => Limit::perMinutes(10, 5)->by($request->ip()));
    }
}
