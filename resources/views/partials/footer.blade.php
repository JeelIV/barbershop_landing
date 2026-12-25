{{-- The day is over: the same street at night, with the visitor's own name on the sign. --}}
<footer class="footer">
    <p class="footer-says">Your shop is closed. <b>Your website isn’t.</b></p>
    <div class="street street-night" aria-hidden="true">
        <img src="{{ asset('img/street-night-1400.webp') }}" srcset="{{ asset('img/street-night-1400.webp') }} 1400w, {{ asset('img/street-night-2400.webp') }} 2400w" sizes="max(100vw, 1120px)" alt="" width="2400" height="900" loading="lazy" decoding="async">
        <b class="sign" data-sign data-bind="shop" data-reveal="0.6">Your Barbershop</b>
    </div>
    <div class="wrap footer-foot">
        <div class="footer-row">
            <p class="logo">@include('partials.mark')<span>{{ $brand }}</span></p>
            <nav aria-label="Footer">
                @foreach ($menu as $anchor => $label)<a href="#{{ $anchor }}" data-jump>{{ $label }}</a>@endforeach
                <a href="#demo">{{ $settings['cta_label'] }}</a>
            </nav>
        </div>
        @if ($settings['contact_email'] || $settings['contact_phone'] || $settings['whatsapp'] || $settings['instagram_url'] || $settings['facebook_url'])
            <ul class="footer-contact">
                @if ($settings['contact_email'])<li><a href="mailto:{{ $settings['contact_email'] }}"><x-svg name="envelope-simple"/> {{ $settings['contact_email'] }}</a></li>@endif
                @if ($settings['contact_phone'])<li><a href="tel:{{ preg_replace('/[^+\d]/', '', $settings['contact_phone']) }}"><x-svg name="phone"/> {{ $settings['contact_phone'] }}</a></li>@endif
                @if ($settings['whatsapp'])<li><a href="https://wa.me/{{ preg_replace('/\D/', '', $settings['whatsapp']) }}" rel="noopener"><x-svg name="whatsapp-logo"/> WhatsApp</a></li>@endif
                @if ($settings['instagram_url'])<li><a href="{{ $settings['instagram_url'] }}" rel="noopener"><x-svg name="instagram-logo"/> Instagram</a></li>@endif
                @if ($settings['facebook_url'])<li><a href="{{ $settings['facebook_url'] }}" rel="noopener"><x-svg name="facebook-logo"/> Facebook</a></li>@endif
            </ul>
        @endif
        <div class="footer-small">
            <p>Screens show sample data. Prices are in US dollars. © {{ date('Y') }} {{ $brand }}</p>
            <p><a href="{{ url('/privacy') }}">Privacy policy</a><a href="{{ url('/terms') }}">Terms of use</a></p>
        </div>
    </div>
</footer>
