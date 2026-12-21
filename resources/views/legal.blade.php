<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $page->title }} | {{ $settings['brand_name'] }}</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('mark.svg') }}">
    @vite(['resources/css/app.css'])
</head>
<body class="legal">
    <main class="wrap narrow">
        <p><a class="logo" href="{{ url('/') }}">@include('partials.mark')<span>{{ $settings['brand_name'] }}</span></a></p>
        <h1>{{ $page->title }}</h1>
        {!! str($page->body)->sanitizeHtml() !!}
        @if ($settings['contact_email'])<p>Contact: <a href="mailto:{{ $settings['contact_email'] }}">{{ $settings['contact_email'] }}</a></p>@endif
    </main>
</body>
</html>
