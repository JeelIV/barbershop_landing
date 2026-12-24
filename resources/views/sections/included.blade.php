{{-- What else it does. The big things are cards with a picture; the rest is one row of names. --}}
@php [$cards, $small] = collect($features)->partition(fn ($feature) => isset(\App\Models\Feature::CARDS[$feature['card'] ?? ''])); @endphp
<section id="included" class="sec included dark">
    <div class="wrap">
        <div class="window night">
            @include('partials.head')
        @if ($cards->isNotEmpty())
            <ul class="extras" data-extras>
                @foreach ($cards as $feature)
                    <li class="extra extra-{{ $feature['card'] }}" data-reveal="0.6">
                        <div class="extra-shot" aria-hidden="true">
                            <img src="{{ asset('img/extras/'.$feature['card'].'.webp') }}" alt="" width="840" height="490" loading="lazy" decoding="async">
                            <div class="extra-screen">@include('partials.extra', ['card' => $feature['card']])</div>
                        </div>
                        <h3>{{ $t($feature['title']) }}</h3>
                        <p>{{ $t($feature['description']) }}</p>
                    </li>
                @endforeach
            </ul>
            <i class="extras-bar" data-extras-bar aria-hidden="true"></i>
        @endif
        @if ($small->isNotEmpty())
            <div class="also">
                @if ($cards->isNotEmpty())<h3>Also included</h3>@endif
                <ul>
                    @foreach ($small as $feature)<li><x-svg :name="$feature['icon']"/> {{ $t($feature['title']) }}</li>@endforeach
                </ul>
                @if ($cards->isNotEmpty())<p class="fine">Names and amounts in the pictures are examples.</p>@endif
            </div>
        @endif
        @if (count($screenshots))
            <div class="gallery" tabindex="0" role="region" aria-label="Screens from the product">
                @foreach ($screenshots as $shot)
                    <figure class="{{ $shot['device'] }}">
                        <img src="{{ asset('storage/'.$shot['image']) }}" alt="{{ $shot['alt'] }}" width="{{ $shot['width'] }}" height="{{ $shot['height'] }}" loading="lazy" decoding="async">
                        <figcaption>{{ $shot['title'] }}</figcaption>
                    </figure>
                @endforeach
            </div>
        @endif
        @if (count($testimonials))
            <div class="quotes">
                @foreach ($testimonials as $quote)
                    <blockquote><p>{{ $quote['quote'] }}</p><cite>{{ $quote['name'] }}@if ($quote['shop']), {{ $quote['shop'] }}@endif</cite></blockquote>
                @endforeach
            </div>
        @endif
        </div>
    </div>
</section>
