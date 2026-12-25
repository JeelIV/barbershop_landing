@php
    use App\Support\Site;

    $t = fn (?string $value) => Site::text($value, $settings);
    $brand = $settings['brand_name'];
    $platforms = Site::platforms($settings);
    $keys = array_column($sections, 'key');
    // Stops of the scrolling journey, then the ordinary sections under it. A fix is only told after its problem, and the six
    // single problems only with the choice between them; without it they just fill the Before and After table.
    $told = fn ($s) => match (true) {
        $s['key'] === 'trailer' => false,
        in_array($s['key'], ['clients-fix', 'quit-fix', 'more-fix'], true) => in_array(Str::before($s['key'], '-fix'), $keys, true),
        $s['part'] === 'problems' => in_array('pick', $keys, true),
        default => true,
    };
    $journey = array_values(array_filter($sections, fn ($s) => ! empty($s['part']) && $told($s)));
    $after = array_values(array_filter($sections, fn ($s) => empty($s['part'])));
    $firstOf = function (array $parts) use ($journey) {
        foreach ($journey as $stop) {
            if (in_array($stop['part'], $parts, true)) {
                return $stop['key'];
            }
        }

        return null;
    };
    $jumps = [];
    foreach ([
        ['Problems', ['problems'], null], ['Customer', ['customer'], 'globe'], ['Bookings', ['bookings'], 'desktop'],
        ['Barber', ['barber', 'checkout'], 'device-mobile'], ['Owner', ['owner'], 'chart-bar'],
    ] as [$label, $parts, $icon]) {
        if ($to = $firstOf($parts)) {
            $jumps[] = compact('label', 'parts', 'icon', 'to');
        }
    }
    // The four things the shop gets, each a way into its part of the day: the moment of the story that shows it.
    $products = [
        'Customer' => ['Booking website', 'Clients book it themselves'], 'Bookings' => ['Front desk', 'Calendar and checkout'],
        'Barber' => ['Barber app', 'Who is next, on their phone'], 'Owner' => ['Owner view', 'What you made today'],
    ];
    $shown = ['Customer' => ['clients-fix', 'website'], 'Bookings' => ['clients-fix', 'desk'], 'Barber' => ['quit-fix', 'app'], 'Owner' => ['quit-fix', 'reports']];
    $icons = ['Customer' => 'globe', 'Bookings' => 'desktop', 'Barber' => 'device-mobile', 'Owner' => 'chart-bar'];
    $stops = array_column($journey, 'key');
    $doors = [];
    foreach ($products as $label => [$product, $line]) {
        [$to, $moment] = $shown[$label];
        $old = collect($jumps)->firstWhere('label', $label)['to'] ?? null; // the older, longer story, if it is switched on
        $doors[] = ['product' => $product, 'line' => $line, 'icon' => $icons[$label], 'to' => $old ?? (in_array($to, $stops, true) ? $to : null), 'moment' => $old ? null : $moment];
    }
    // What each problem is called: large while its video plays, and on its button.
    $names = ['ring' => 'Missed calls', 'book' => 'Double booking', 'walkin' => 'Walk-ins', 'closed' => 'After hours', 'slips' => 'Closing time', 'payday' => 'Payday'];
    $problems = array_values(array_filter($journey, fn ($s) => $s['part'] === 'problems'));
    $problemKeys = array_column($problems, 'key');
    // A text in the admin with a line for each scene, whatever number of lines somebody wrote.
    $lines = fn ($section, int $scenes) => array_slice(array_pad(preg_split('/\R+/', trim($t($section['body']))), $scenes, ''), 0, $scenes);
    // The trailer on the first screen: a missed call in two scenes, the four things the shop gets, and its last words.
    $trailer = collect($sections)->firstWhere('key', 'trailer');
    $captions = $trailer ? array_map(null, [...$lines($trailer, 6), $t($trailer['title'])], [null, null, ...array_column($products, 0), null]) : [];
    $share = $settings['share_image'] ? asset('storage/'.$settings['share_image']) : asset('img/share.jpg');
    // The same list at the top of the page and at its foot. Under each name: the sections it stands for while somebody reads them.
    $menu = array_filter(
        ['stop-clients' => 'How it works', 'products' => 'What you get', 'pricing' => 'Pricing', 'faq' => 'Questions'],
        fn ($anchor) => in_array(str_replace('stop-', '', $anchor), $keys, true) && ($anchor !== 'pricing' || $settings['show_pricing']),
        ARRAY_FILTER_USE_KEY,
    );
    $schema = [
        '@context' => 'https://schema.org',
        '@graph' => [
            ['@type' => 'Organization', 'name' => $brand, 'url' => url('/')],
            ['@type' => 'FAQPage', 'mainEntity' => array_map(fn ($f) => [
                '@type' => 'Question', 'name' => $t($f['question']),
                'acceptedAnswer' => ['@type' => 'Answer', 'text' => $t($f['answer'])],
            ], $faqs)],
        ],
    ];
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ $t($settings['seo_title']) }}</title>
    <meta name="description" content="{{ $t($settings['seo_description']) }}">
    <link rel="canonical" href="{{ url('/') }}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="{{ $t($settings['seo_title']) }}">
    <meta property="og:description" content="{{ $t($settings['seo_description']) }}">
    <meta property="og:url" content="{{ url('/') }}">
    <meta property="og:site_name" content="{{ $brand }}">
    <meta property="og:image" content="{{ $share }}">
    @if (! $settings['share_image'])<meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">@endif
    <meta name="twitter:card" content="summary_large_image">
    <meta name="theme-color" content="#101B2D">
    <link rel="icon" type="image/svg+xml" href="{{ asset('mark.svg') }}">
    <link rel="preload" href="{{ Vite::asset('resources/fonts/archivo.woff2') }}" as="font" type="font/woff2" crossorigin>
    @include('partials.loader-head')
    <script type="application/ld+json">{!! json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) !!}</script>
    @if ($settings['analytics_script_url'])<script defer src="{{ $settings['analytics_script_url'] }}"></script>@endif
</head>
<body data-tax="{{ (float) $settings['sales_tax_rate'] }}">
    @include('partials.loader')
    {{-- After the loader, so the loader does not wait for them. --}}
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    <a class="skip" href="#main">Skip to content</a>
    <div class="backdrop" aria-hidden="true">
        <canvas id="world"></canvas>
    </div>
    @include('partials.nav')

    <main id="main">
        <div class="journey" data-journey>
            @foreach ($journey as $s)
                @include('journey.stop')
            @endforeach
        </div>

        @if ($journey)
            <div class="spot" data-spot-light aria-hidden="true"></div>
            @include('journey.stage')
            @include('journey.film')
            <svg class="leader" data-leader aria-hidden="true"><path/><circle class="halo" r="11"/><circle class="dot" r="4.5"/></svg>
            @includeWhen($jumps, 'journey.jump')
            <div class="curtain" data-curtain aria-hidden="true"></div>
        @endif

        <div class="after" data-after>
            @foreach ($after as $s)
                @includeIf('sections.'.$s['key'], ['s' => $s])
            @endforeach
        </div>
    </main>

    @include('partials.footer')
</body>
</html>
