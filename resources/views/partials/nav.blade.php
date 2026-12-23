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
            @foreach (['stop-ring' => 'Problems', 'stop-turn' => 'What you get', 'pricing' => 'Pricing', 'faq' => 'Questions'] as $anchor => $label)
                @if (in_array(str_replace('stop-', '', $anchor), $keys) && ($anchor !== 'pricing' || $settings['show_pricing']))
                    <a href="#{{ $anchor }}" data-jump @class(['nav-price' => $anchor === 'pricing'])>{{ $label }}</a>
                @endif
            @endforeach
        </nav>
        <a class="btn btn-brass btn-sm" href="#demo">{{ $settings['cta_label'] }}</a>
    </div>
</header>
