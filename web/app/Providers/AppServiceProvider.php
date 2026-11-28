<?php

namespace App\Providers;

use App\Models\User;
use App\Support\WhatsApp\LinkWhatsAppSender;
use App\Support\WhatsApp\WhatsAppSender;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Routing\Middleware\ValidateSignature;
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
        // (Only dashboard users: a signed-in storefront customer is never a Gate subject.)
        Gate::before(fn ($user) => $user instanceof User && $user->hasRole('owner') ? true : null);

        // Max 5 orders per 10 minutes per IP: stops spam without blocking real customers.
        RateLimiter::for('orders', fn (Request $request) => Limit::perMinutes(10, 5)->by($request->ip()));

        // Signed links (tracking, thanks) keep working when Facebook/Instagram/WhatsApp append tracking params,
        // or the customer switches language/theme on the page.
        ValidateSignature::except(['fbclid', 'gclid', 'igshid', 'mibextid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'lang', 'theme', 'preview']);

        // New customer accounts: 5 per hour per IP.
        RateLimiter::for('accounts', fn (Request $request) => Limit::perHour(5)->by($request->ip()));
    }
}
