@php
    use App\Support\StoreSettings;
    $meta = $page['props']['meta'] ?? [];
    $locale = app()->getLocale();
    $meta = $page['props']['meta'] ?? [];
    $title = $meta['title'] ?? StoreSettings::text('name').' | '.StoreSettings::text('tagline');
    $description = $meta['description'] ?? StoreSettings::text('seo_description');
    $image = $meta['image'] ?? url(StoreSettings::brandUrl('og'));
    $pixel = StoreSettings::get('pixel_id');
    $current = url()->current();
@endphp
<!DOCTYPE html>
<html lang="{{ $locale }}" dir="{{ $locale === 'ar' ? 'rtl' : 'ltr' }}" data-theme="{{ app()->bound('store.theme') ? app('store.theme') : \App\Http\Middleware\SetTheme::DEFAULT }}"{!! str_starts_with($page['component'] ?? '', 'store/') ? ' data-store' : '' !!}>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="theme-color" content="#2A0E31">
        {{-- light/dark before first paint: saved choice, else the phone's setting (resources/js/lib/mode.ts) --}}
        <script>
            (function () {
                var m = null;
                try { m = localStorage.getItem('sumu-mode'); } catch (e) {}
                if (m !== 'light' && m !== 'dark') m = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                document.documentElement.setAttribute('data-mode', m);
                document.documentElement.style.colorScheme = m;
            })();
        </script>

        <title inertia>{{ $title }}</title>
        <meta name="description" content="{{ $description }}">
        @if (! empty($meta['robots']))
            <meta name="robots" content="{{ $meta['robots'] }}">
        @endif
        <link rel="canonical" href="{{ $locale === 'ar' ? $current : $current.'?lang=en' }}">
        <link rel="alternate" hreflang="ar" href="{{ $current }}?lang=ar">
        <link rel="alternate" hreflang="en" href="{{ $current }}?lang=en">
        <link rel="alternate" hreflang="x-default" href="{{ $current }}">

        {{-- Open Graph: rendered server-side so Facebook/WhatsApp link previews work --}}
        <meta property="og:type" content="{{ $meta['type'] ?? 'website' }}">
        <meta property="og:site_name" content="{{ StoreSettings::text('name') }}">
        <meta property="og:locale" content="{{ $locale === 'ar' ? 'ar_EG' : 'en_US' }}">
        <meta property="og:locale:alternate" content="{{ $locale === 'ar' ? 'en_US' : 'ar_EG' }}">
        <meta property="og:title" content="{{ $title }}">
        <meta property="og:description" content="{{ $description }}">
        <meta property="og:url" content="{{ url()->current() }}">
        <meta property="og:image" content="{{ $image }}">
        @isset($meta['price'])
            <meta property="product:price:amount" content="{{ $meta['price'] }}">
            <meta property="product:price:currency" content="EGP">
        @endisset

        <link rel="icon" href="{{ StoreSettings::brandUrl('favicon') }}" type="image/png">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Cinzel:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=El+Messiri:wght@500;600;700&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap" rel="stylesheet">

        @if ($pixel)
            <script>
                !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
                n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
                document,'script','https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', @json($pixel));
            </script>
        @endif

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
