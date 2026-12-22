<section id="included" class="sec included dark">
    <div class="wrap">
        <div class="window night">
            @include('partials.head')
        <ul class="bento">
            @foreach ($features as $feature)
                <li data-spot>
                    <x-svg :name="$feature['icon']" duotone/>
                    <b>{{ $t($feature['title']) }}</b>
                    <span>{{ $t($feature['description']) }}</span>
                </li>
            @endforeach
        </ul>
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
