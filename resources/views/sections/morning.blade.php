{{-- The story ended at the shop at night. Here the sun comes up over the same street, and the page goes on by day. --}}
<section id="morning" class="morning">
    <i class="sun" aria-hidden="true"></i>
    <div class="wrap">
        <h2>{{ $t($s['title']) }}</h2>
        @if ($s['body'])<p>{{ $t($s['body']) }}</p>@endif
    </div>
    <div class="street" aria-hidden="true">
        <img src="{{ asset('img/street-morning-1400.webp') }}" srcset="{{ asset('img/street-morning-1400.webp') }} 1400w, {{ asset('img/street-morning-2400.webp') }} 2400w" sizes="max(100vw, 1120px)" alt="" width="2400" height="580" loading="lazy" decoding="async">
        <b class="sign" data-sign data-bind="shop">Your Barbershop</b>
    </div>
</section>
