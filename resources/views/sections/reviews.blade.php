{{-- What shops say: their photos, pegged to the gold thread like on a barbershop's wall. Only real words, from the admin.
     While there are none a visitor sees nothing here; whoever runs the site sees a sample, and is told that it is one. --}}
@php
    use App\Models\Testimonial;

    $sample = ! count($testimonials) && ($preview ?? false);
    $reviews = $sample ? config('site.sample_reviews') : $testimonials;
@endphp
@if (count($reviews))
<section id="reviews" class="sec reviews day">
    <div class="wrap">
        @include('partials.thread')
        @include('partials.head')
        @if ($sample)
            <p class="sample-note"><b>Sample</b> Visitors do not see this part until there is a real review. <a href="{{ url('/admin/testimonials') }}">Add the first one</a></p>
        @endif
    </div>
    <div class="hanging">
        <svg class="line" data-line aria-hidden="true"><path d="M-20 0H4000"/></svg>
        <ul class="hangs hangs-{{ min(count($reviews), 3) }}" data-hangs tabindex="0" aria-label="{{ $t($s['title']) }}">
            @foreach ($reviews as $review)
                <li class="hang" style="--i:{{ min($loop->index, 3) }}">
                    <figure class="hang-card" data-hang>
                        <i class="peg" aria-hidden="true"></i>
                        <div class="hang-shot">
                            @if ($review['photo'])
                                <img src="{{ $sample ? asset($review['photo']) : asset('storage/'.$review['photo']) }}" alt="{{ $sample ? '' : $review['name'].($review['shop'] ? ', '.$review['shop'] : '') }}" loading="lazy" decoding="async">
                            @else
                                <div class="street" aria-hidden="true">
                                    <img src="{{ asset('img/street-morning-1400.webp') }}" alt="" width="1400" height="338" loading="lazy" decoding="async">
                                    <b class="sign" style="--letters:{{ max(mb_strlen($review['shop'] ?? ''), 1) }}">{{ $review['shop'] }}</b>
                                </div>
                            @endif
                            @if ($sample)<span class="sample-tag">Sample</span>@endif
                        </div>
                        <blockquote @class(['long' => mb_strlen($review['quote']) > 140])><p>“{{ Testimonial::marked($review['quote'], $review['highlight']) }}”</p></blockquote>
                        <figcaption>
                            <b>{{ $review['name'] }}</b>@if ($review['role'])<span>, {{ $review['role'] }}</span>@endif

                            @if ($review['shop'] || $review['city'])<span class="hang-shop">{{ implode(', ', array_filter([$review['shop'], $review['city']])) }}</span>@endif
                            @if ($review['website'])<a href="{{ $review['website'] }}" target="_blank" rel="noopener">See their website<span class="unseen"> (opens a new tab)</span></a>@endif
                        </figcaption>
                    </figure>
                </li>
            @endforeach
        </ul>
        <div class="hangs-nav" data-hangs-nav hidden>
            <button type="button" data-hangs-go="-1" aria-label="Earlier reviews"><x-svg name="caret-down"/></button>
            <i class="extras-bar" data-hangs-bar aria-hidden="true"></i>
            <button type="button" data-hangs-go="1" aria-label="More reviews"><x-svg name="caret-down"/></button>
        </div>
    </div>
</section>
@endif
