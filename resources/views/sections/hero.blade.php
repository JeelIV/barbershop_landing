<section id="hero" class="sec hero">
    <div class="wrap hero-grid">
        <div class="hero-copy">
            @if ($s['time_label'])<p class="time"><x-svg name="clock"/> {{ $s['time_label'] }}</p>@endif
            <h1>
                @foreach (preg_split('/\s+/', trim($t($s['title']))) as $i => $word)
                    <span class="word" style="--i:{{ $i }}"><span>{{ $word }}</span></span>
                @endforeach
            </h1>
            <p class="lead">{{ $t($s['body']) }}</p>

            <div class="namer">
                <label for="shopName">What is your shop called?</label>
                <div class="namer-row">
                    <input id="shopName" data-shop-input type="text" maxlength="26" placeholder="Your Barbershop" autocomplete="organization">
                    <div class="swatches" role="group" aria-label="Shop color">
                        @foreach (['#C69A45' => 'Brass', '#C63D32' => 'Red', '#2456A6' => 'Blue', '#1F7A5A' => 'Green'] as $hex => $name)
                            <button type="button" data-accent="{{ $hex }}" style="--c:{{ $hex }}" aria-label="{{ $name }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}"></button>
                        @endforeach
                    </div>
                </div>
                <p class="hint">See it on your website, app and receipts below. It stays in your browser until you send the form.</p>
            </div>

            <div class="actions">
                <a class="btn btn-brass" href="#demo">{{ $settings['cta_label'] }}</a>
                <a class="btn btn-line" href="#booking">Follow a booking</a>
            </div>
        </div>

        <div class="stage" data-stage>
            <div class="stage-inner" data-stage-inner>
                <div class="browser dev dev-desk" aria-hidden="true">
                    <div class="browser-bar"><i></i><i></i><i></i><span>admin.<b data-bind="domain">yourbarbershop.com</b></span></div>
                    <div class="mini-cal">
                        <div class="mini-head"><b data-bind="shop">Your Barbershop</b><span>Today</span></div>
                        <div class="mini-cols">
                            @foreach (['Sam' => [[6, 18], [34, 16], [72, 18]], 'Alex' => [[16, 16], [50, 18]], 'Riley' => [[6, 18], [34, 16], [62, 24]]] as $who => $blocks)
                                <div><em>{{ $who }}</em>@foreach ($blocks as [$top, $h])<i style="top:{{ $top }}%;height:{{ $h }}%"></i>@endforeach</div>
                            @endforeach
                        </div>
                    </div>
                </div>

                <div class="phone dev dev-site">
                    <div class="screen site">
                        <div class="site-head"><b data-bind="shop">Your Barbershop</b><span data-bind="domain">yourbarbershop.com</span></div>
                        <p class="site-title">Pick a time with <span data-bind="barber">Sam</span></p>
                        <div class="slots" role="group" aria-label="Sample times">
                            @foreach (['1:00 PM', '1:45 PM', '2:30 PM', '3:15 PM', '4:00 PM'] as $slot)
                                <button type="button" data-time="{{ $slot }}" aria-pressed="{{ $slot === '2:30 PM' ? 'true' : 'false' }}" @disabled(in_array($slot, ['1:00 PM', '4:00 PM']))>{{ $slot }}</button>
                            @endforeach
                        </div>
                        <div class="site-summary"><span data-bind="service">Skin fade</span><b>$<span data-bind="price">35</span></b></div>
                        <div class="site-btn"><span>Book <span data-bind="time">2:30 PM</span></span></div>
                    </div>
                </div>

                <div class="phone dev dev-app" aria-hidden="true">
                    <div class="screen app">
                        <p class="app-hello">Good afternoon, <span data-bind="barber">Sam</span></p>
                        <div class="app-money"><span>Today</span><b>$<span data-bind="today">447</span></b></div>
                        <p class="app-label">Next up</p>
                        <div class="app-row"><b data-bind="client">Jordan</b><span><span data-bind="time">2:30 PM</span>, <span data-bind="service">Skin fade</span></span></div>
                        <div class="app-row dim"><b>Devon</b><span>3:15 PM, Haircut</span></div>
                        <div class="tabbar mini"><i></i><i></i><i class="plus">+</i><i></i><i></i></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>
