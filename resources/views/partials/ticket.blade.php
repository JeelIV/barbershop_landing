{{-- The booking that travels down the page. JavaScript shows it after the hero. --}}
<aside class="dock" data-dock hidden aria-live="polite">
    <div class="ticket">
        <div class="ticket-main">
            <strong><span data-bind="client">Jordan</span>, <span data-bind="service">Skin fade</span></strong>
            <span><span data-bind="time">2:30 PM</span> with <span data-bind="barber">Sam</span></span>
        </div>
        <div class="ticket-stub"><span>$<span data-bind="price">35</span></span></div>
    </div>
    <p class="dock-status" data-status>On your website</p>
    <a class="btn btn-brass btn-sm dock-cta" href="#demo">{{ $settings['cta_label'] }}</a>
</aside>
