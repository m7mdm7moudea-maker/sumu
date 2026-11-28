<?php

namespace App\Http\Middleware;

use App\Models\Category;
use App\Models\Order;
use App\Support\Localized;
use App\Support\Permissions;
use App\Support\StoreSettings;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return array_merge(parent::share($request), [
            ...parent::share($request),
            'name' => config('app.name'),
            'store' => fn () => [
                ...StoreSettings::storefront(),
                'whatsapp' => StoreSettings::get('whatsapp'),
                'phone' => StoreSettings::get('phone'),
                'facebook' => StoreSettings::get('facebook'),
                'instagram' => StoreSettings::get('instagram'),
                'pixel' => (bool) StoreSettings::get('pixel_id'),
                // published policy pages (returns, shipping, privacy…) for the footer
                'pages' => \App\Models\StorePage::footerLinks(),
                // only sections that have something to buy (an empty section appears once its first product is added)
                'categories' => Category::where('is_active', true)->whereHas('products', fn ($q) => $q->active())->orderBy('sort')->get()
                    ->map(fn (Category $c) => ['slug' => $c->slug, 'name' => Localized::get($c, 'name')]),
            ],
            'locale' => app()->getLocale(),
            'theme' => app()->bound('store.theme') ? app('store.theme') : SetTheme::DEFAULT,
            'themeSwitcher' => StoreSettings::themeSwitcher(),
            'selectableThemes' => SetTheme::selectable(),
            // UI strings use the Arabic text as the key; only English needs a dictionary.
            'translations' => fn () => app()->getLocale() === 'en'
                ? self::englishDictionary()
                : (object) [],
            'auth' => [
                'user' => $request->user('web')?->only(['id', 'name', 'email', 'avatar', 'email_verified_at']),
                // the frontend hides what the user can't do; the server still enforces it on every route
                'roles' => fn () => $request->user('web')?->getRoleNames() ?? [],
                'permissions' => fn () => $request->user('web')
                    ? ($request->user('web')->hasRole('owner') ? Permissions::names() : $request->user('web')->getAllPermissions()->pluck('name'))
                    : [],
            ],
            // storefront account (guard "customer"), separate from dashboard users
            'customer' => fn () => ($c = $request->user('customer')) ? ['name' => $c->name] : null,
            'adminNewOrders' => fn () => $request->user('web')?->can('orders.view') ? Order::where('status', 'new')->count() : 0,
            'flash' => ['success' => fn () => $request->session()->get('success')],
        ]);
    }

    /** lang/en.json plus per-theme dictionaries in lang/themes/*.en.json. */
    private static function englishDictionary(): array
    {
        $dict = json_decode(file_get_contents(lang_path('en.json')), true) ?: [];
        foreach (glob(lang_path('themes/*.en.json')) ?: [] as $file) {
            $dict += json_decode(file_get_contents($file), true) ?: [];
        }

        return $dict;
    }
}
