<header class="nav" data-nav>
    <div class="wrap nav-row">
        <a class="logo" href="{{ url('/') }}">
            @if ($settings['logo'])
                <img class="logo-img" src="{{ asset('storage/'.$settings['logo']) }}" alt="{{ $brand }}">
            @else
                @include('partials.mark')
                <span>{{ $brand }}</span>
            @endif
        </a>
        <nav aria-label="Sections">
            @foreach ($menu as $anchor => $label)
                <a href="#{{ $anchor }}" data-jump data-here="{{ ['stop-clients' => 'story', 'products' => 'products morning included reviews', 'pricing' => 'math pricing services'][$anchor] ?? $anchor }}" @class(['nav-price' => $anchor === 'pricing'])>{{ $label }}</a>
            @endforeach
        </nav>
        <a class="btn btn-brass btn-sm" href="#demo">{{ $settings['cta_label'] }}</a>
    </div>
</header>
