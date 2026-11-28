@php
    /** Branded error page: a mihrab arch drawn in gold, a thread that runs out (404) or a dropped needle (5xx). */
    $d = \App\Support\ErrorPage::data($status);
    $c = $d['tone'];
    $digits = $d['locale'] === 'ar' ? strtr((string) $status, ['0' => '٠', '1' => '١', '2' => '٢', '3' => '٣', '4' => '٤', '5' => '٥', '6' => '٦', '7' => '٧', '8' => '٨', '9' => '٩']) : (string) $status;
    $wa = $d['whatsapp'] ? 'https://wa.me/'.\App\Support\WhatsApp\LinkWhatsAppSender::international($d['whatsapp']).'?text='.rawurlencode($d['whatsappText']) : null;
@endphp
<!DOCTYPE html>
<html lang="{{ $d['locale'] }}" dir="{{ $d['dir'] }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="robots" content="noindex">
    <meta name="theme-color" content="{{ $c['bg'] }}">
    <title>{{ $d['kicker'] }} | {{ $d['name'] }}</title>
    <link rel="icon" href="/favicon-32.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&family=Cormorant+Garamond:ital,wght@1,500&family=El+Messiri:wght@600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg: {{ $c['bg'] }}; --bg2: {{ $c['bg2'] }}; --ink: {{ $c['ink'] }}; --muted: {{ $c['muted'] }};
            --gold: {{ $c['gold'] }}; --card: {{ $c['card'] }};
        }
        @unless ($d['dark'])
        /* the storefront's own dark mode (saved per visitor) */
        html[data-mode='dark'] { --bg: #1f0d25; --bg2: #2a1334; --ink: #f5efe6; --muted: #bcaac2; --gold: #d4b16a; --card: #2a1334; }
        @endunless
        * { box-sizing: border-box; margin: 0; }
        html, body { min-height: 100%; }
        body {
            min-height: 100dvh; display: flex; flex-direction: column; align-items: center; justify-content: center;
            padding: 32px 20px calc(32px + env(safe-area-inset-bottom));
            background: radial-gradient(120% 70% at 50% 0%, var(--bg2), var(--bg) 60%) var(--bg);
            color: var(--ink); font-family: 'IBM Plex Sans Arabic', system-ui, sans-serif; text-align: center;
            -webkit-font-smoothing: antialiased; overflow-x: hidden;
        }
        .wrap { width: 100%; max-width: 440px; }
        .logo { height: 40px; width: auto; opacity: .95; }

        /* ── the arch ── */
        .stage { position: relative; width: min(78vw, 300px); aspect-ratio: 3 / 4; margin: 22px auto 0; }
        .stage svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
        .draw { fill: none; stroke: var(--gold); stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 2.2s cubic-bezier(.65,0,.35,1) forwards; }
        .draw.thin { stroke-width: .6; opacity: .55; animation-delay: .35s; }
        @keyframes draw { to { stroke-dashoffset: 0; } }
        .star { transform-origin: 150px 92px; animation: spin 40s linear infinite; opacity: .8; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .num {
            position: absolute; inset: 34% 0 auto; font-family: {{ $d['locale'] === 'ar' ? "'Aref Ruqaa', serif" : "'Cormorant Garamond', serif" }};
            font-style: {{ $d['locale'] === 'ar' ? 'normal' : 'italic' }}; font-size: clamp(64px, 22vw, 96px); line-height: 1;
            background: linear-gradient(180deg, var(--gold), color-mix(in oklab, var(--gold) 55%, var(--ink)));
            -webkit-background-clip: text; background-clip: text; color: transparent;
            opacity: 0; transform: translateY(10px); animation: rise 1s ease-out 1.2s forwards;
        }
        @keyframes rise { to { opacity: 1; transform: none; } }

        /* the gold thread: runs out at the arch (404) or the needle falls (5xx) */
        .thread { fill: none; stroke: var(--gold); stroke-width: 1.4; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 2.6s ease-in-out .8s forwards; }
        .end { opacity: 0; animation: fade .6s ease 3.2s forwards; }
        @keyframes fade { to { opacity: 1; } }
        .needle { transform-origin: 238px 300px; animation: drop 1.4s cubic-bezier(.5,0,.75,0) 1.6s both; }
        @keyframes drop { 0% { transform: translateY(-40px) rotate(-30deg); opacity: 0; } 60% { opacity: 1; } 100% { transform: translateY(0) rotate(62deg); opacity: 1; } }
        .sway { animation: sway 6s ease-in-out 3.4s infinite; transform-origin: 50% 0; }
        @keyframes sway { 50% { transform: rotate(1.2deg); } }

        .kicker { margin-top: 18px; font-size: 13px; letter-spacing: .08em; color: var(--gold); font-weight: 600; }
        h1 { margin-top: 6px; font-family: 'El Messiri', serif; font-size: clamp(26px, 7.5vw, 34px); font-weight: 700; line-height: 1.25; }
        p.body { margin: 10px auto 0; max-width: 34ch; color: var(--muted); line-height: 1.8; font-size: 15px; }
        .actions { display: grid; gap: 10px; margin-top: 24px; }
        .btn { display: flex; align-items: center; justify-content: center; gap: 8px; height: 52px; border-radius: 999px; font-weight: 600; font-size: 16px; text-decoration: none; transition: transform .15s ease, filter .2s ease; border: 0; cursor: pointer; font-family: inherit; }
        .btn:active { transform: scale(.98); }
        .btn-primary { background: var(--ink); color: var(--bg); }
        .btn-ghost { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 25%, transparent); }
        .btn-wa { background: #25d366; color: #fff; }
        .btn:hover { filter: brightness(1.06); }
        .shop { margin-top: 26px; font-size: 13px; color: var(--muted); }
        .chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 10px; }
        .chip { padding: 9px 16px; border-radius: 999px; background: var(--card); color: var(--ink); text-decoration: none; font-size: 14px; box-shadow: 0 0 0 1px color-mix(in oklab, var(--gold) 35%, transparent); transition: box-shadow .2s ease; }
        .chip:hover { box-shadow: 0 0 0 1.5px var(--gold); }
        .sign { margin-top: 30px; font-family: 'Aref Ruqaa', serif; color: var(--gold); font-size: 20px; opacity: .85; }
        @media (min-width: 640px) { .actions { grid-template-columns: 1fr 1fr; } .actions .btn-wa { grid-column: 1 / -1; } }
        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { animation: none !important; }
            .draw, .thread { stroke-dashoffset: 0; } .num, .end, .needle { opacity: 1; transform: none; }
        }
    </style>
    <script>try { var m = localStorage.getItem('sumu-mode'); if (m === 'dark' || (!m && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.dataset.mode = 'dark'; } catch (e) {}</script>
</head>
<body>
<main class="wrap">
    <a href="/" aria-label="{{ $d['name'] }}"><img class="logo" src="{{ $d['logo'] }}" alt="{{ $d['name'] }}" onerror="this.src='/media/logo-gold.png'"></a>

    <div class="stage" aria-hidden="true">
        <svg viewBox="0 0 300 400">
            {{-- pointed mihrab arch, double line --}}
            <g class="sway">
                <path class="draw" pathLength="1" stroke-width="1.6" d="M40 395 V180 Q40 70 150 18 Q260 70 260 180 V395" />
                <path class="draw thin" pathLength="1" d="M58 395 V186 Q58 88 150 40 Q242 88 242 186 V395" />
                {{-- eight-point khatam star at the crown --}}
                <g class="star">
                    <rect x="138" y="80" width="24" height="24" fill="none" stroke="currentColor" style="color:var(--gold)" stroke-width="1" />
                    <rect x="138" y="80" width="24" height="24" fill="none" stroke="currentColor" style="color:var(--gold)" stroke-width="1" transform="rotate(45 150 92)" />
                </g>
            </g>
            @if ($status === 404)
                {{-- a gold thread that wanders in and stops short --}}
                <path class="thread" pathLength="1" d="M-20 330 C 40 300, 70 360, 120 330 S 190 300, 214 318" />
                <g class="end"><circle cx="214" cy="318" r="3" fill="var(--gold)" /><circle cx="226" cy="322" r="1.6" fill="var(--gold)" opacity=".6" /><circle cx="235" cy="327" r="1" fill="var(--gold)" opacity=".35" /></g>
            @else
                {{-- a needle that slipped, its thread trailing --}}
                <path class="thread" pathLength="1" d="M150 120 C 140 200, 200 240, 230 296" />
                <g class="needle"><line x1="214" y1="300" x2="262" y2="300" stroke="var(--gold)" stroke-width="2.4" stroke-linecap="round" /><ellipse cx="217" cy="300" rx="3.2" ry="1.4" fill="none" stroke="var(--bg)" stroke-width="1" /></g>
            @endif
        </svg>
        <div class="num">{{ $digits }}</div>
    </div>

    <p class="kicker">{{ $d['kicker'] }}</p>
    <h1>{{ $d['title'] }}</h1>
    <p class="body">{{ $d['body'] }}</p>

    <div class="actions">
        <a class="btn btn-primary" href="/">{{ $d['labels']['home'] }}</a>
        @if (in_array($status, [419, 429, 500, 503], true))
            <button class="btn btn-ghost" type="button" onclick="location.reload()">{{ $d['labels']['retry'] }}</button>
        @else
            <button class="btn btn-ghost" type="button" onclick="history.length > 1 ? history.back() : (location.href = '/')">{{ $d['labels']['back'] }}</button>
        @endif
        @if ($wa && $status !== 404)
            <a class="btn btn-wa" href="{{ $wa }}" target="_blank" rel="noopener">{{ $d['labels']['whatsapp'] }}</a>
        @endif
    </div>

    @if ($d['categories'])
        <p class="shop">{{ $d['labels']['shop'] }}</p>
        <nav class="chips">
            @foreach ($d['categories'] as $cat)
                <a class="chip" href="{{ $cat['url'] }}">{{ $cat['name'] }}</a>
            @endforeach
            <a class="chip" href="/offers">{{ $d['labels']['offers'] }}</a>
        </nav>
    @endif

    <p class="sign">{{ $d['name'] }}</p>
</main>
</body>
</html>
