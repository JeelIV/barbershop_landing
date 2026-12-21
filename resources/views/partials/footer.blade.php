<footer class="footer">
    <div class="stripes" aria-hidden="true"></div>
    <div class="wrap">
        <p class="wordmark" data-word="{{ $brand }}" aria-hidden="true"></p>
        <div class="footer-row">
            <ul>
                @if ($settings['contact_email'])<li><a href="mailto:{{ $settings['contact_email'] }}"><x-svg name="envelope-simple"/> {{ $settings['contact_email'] }}</a></li>@endif
                @if ($settings['contact_phone'])<li><a href="tel:{{ preg_replace('/[^+\d]/', '', $settings['contact_phone']) }}"><x-svg name="phone"/> {{ $settings['contact_phone'] }}</a></li>@endif
                @if ($settings['whatsapp'])<li><a href="https://wa.me/{{ preg_replace('/\D/', '', $settings['whatsapp']) }}" rel="noopener"><x-svg name="whatsapp-logo"/> WhatsApp</a></li>@endif
                @if ($settings['instagram_url'])<li><a href="{{ $settings['instagram_url'] }}" rel="noopener"><x-svg name="instagram-logo"/> Instagram</a></li>@endif
                @if ($settings['facebook_url'])<li><a href="{{ $settings['facebook_url'] }}" rel="noopener"><x-svg name="facebook-logo"/> Facebook</a></li>@endif
            </ul>
            <ul>
                <li><a href="{{ url('/privacy') }}">Privacy policy</a></li>
                <li><a href="{{ url('/terms') }}">Terms of use</a></li>
            </ul>
        </div>
        <p class="small">Screens show sample data. Prices are in US dollars. © {{ date('Y') }} {{ $brand }}</p>
    </div>
</footer>
