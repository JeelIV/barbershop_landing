@php
    use App\Support\Site;

    $t = fn (?string $value) => Site::text($value, $settings);
    $brand = $settings['brand_name'];
    $platforms = Site::platforms($settings);
    $keys = array_column($sections, 'key');
    $share = $settings['share_image'] ? asset('storage/'.$settings['share_image']) : null;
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
    @if ($share)<meta property="og:image" content="{{ $share }}">@endif
    <meta name="theme-color" content="#101B2D">
    <link rel="icon" type="image/svg+xml" href="{{ asset('mark.svg') }}">
    <link rel="preload" href="{{ Vite::asset('resources/fonts/archivo.woff2') }}" as="font" type="font/woff2" crossorigin>
    <script>document.documentElement.classList.add('js')</script>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    <script type="application/ld+json">{!! json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) !!}</script>
    @if ($settings['analytics_script_url'])<script defer src="{{ $settings['analytics_script_url'] }}"></script>@endif
</head>
<body data-tax="{{ (float) $settings['sales_tax_rate'] }}">
    <a class="skip" href="#main">Skip to content</a>
    @include('partials.nav')
    @include('partials.thread')

    <main id="main">
        @foreach ($sections as $s)
            @includeIf('sections.'.$s['key'], ['s' => $s])
        @endforeach
    </main>

    @include('partials.footer')
    @include('partials.ticket')
</body>
</html>
