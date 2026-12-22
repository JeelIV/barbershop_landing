{{-- One stop on the day: a short label that points at something in the shop or on a screen. --}}
@php
    $key = $s['key'];
    $part = $s['part'];
    $status = [
        'booked' => 'Booking received', 'calendar' => 'Pending', 'confirm' => 'Confirmed', 'unlock' => 'Confirmed', 'next' => 'Confirmed',
        'done' => 'Done', 'total' => 'At checkout', 'invoice' => 'Paid', 'money' => 'In today’s money',
    ][$key] ?? null;
    // Says whose moment or screen this is, so nobody has to guess.
    $number = array_search($key, $problemKeys, true);
    $who = $number !== false ? 'Problem '.($number + 1).' of '.count($problemKeys) : ([
        'customer' => $key === 'jordan' ? 'Your customer' : 'Your customer’s phone',
        'bookings' => 'Your front desk screen',
        'barber' => 'Your barber’s phone',
        'checkout' => 'Your front desk screen',
        'owner' => 'Your screen, as owner',
    ][$part] ?? null);
    $label = implode(' · ', array_filter([$s['time_label'], $who]));
@endphp
<section id="stop-{{ $key }}" class="stop stop-{{ $key }}" data-stop="{{ $key }}" data-part="{{ $part }}">
    <div class="note">
        @if ($key === 'open')
            <h1>
                @foreach (preg_split('/\s+/', trim($t($s['title']))) as $i => $word)
                    <span class="word" style="--i:{{ $i }}"><span>{{ $word }}</span></span>
                @endforeach
            </h1>
            @if ($s['body'])<p class="lede">{{ $t($s['body']) }}</p>@endif
            <div class="namer" data-pointer>
                <label for="shopName">See it with your shop’s name</label>
                <div class="namer-row">
                    <input id="shopName" data-shop-input type="text" maxlength="26" placeholder="Your Barbershop" autocomplete="organization">
                    <div class="swatches" role="group" aria-label="Shop color">
                        @foreach (['#C69A45' => 'Brass', '#C63D32' => 'Red', '#2456A6' => 'Blue', '#1F7A5A' => 'Green'] as $hex => $name)
                            <button type="button" data-accent="{{ $hex }}" style="--c:{{ $hex }}" aria-label="{{ $name }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}"></button>
                        @endforeach
                    </div>
                </div>
                <p class="hint">It goes on the sign, the screens and the invoice.</p>
            </div>
            <div class="actions">
                @if ($problemKeys)<a class="btn btn-ink" href="#stop-{{ $problemKeys[0] }}" data-jump>See what it fixes</a>@endif
                <a class="btn btn-brass" href="#demo">{{ $settings['cta_label'] }}</a>
            </div>
        @else
            @if ($label)<p class="when">{{ $label }}</p>@endif
            <h2>{{ $t($s['title']) }}</h2>
            @if ($s['body'])<p class="say">{{ $t($s['body']) }}</p>@endif
            @if ($s['tag'])<p class="tag-line {{ $part === 'problems' ? 'cost' : 'fix' }}">{{ $t($s['tag']) }}</p>@endif

            @if ($key === 'turn')
                <ul class="doors">
                    @foreach ($doors as $door)
                        <li><a href="#stop-{{ $door['to'] }}" data-jump><x-svg :name="$door['icon']" duotone/><b>{{ $door['product'] }}</b><small>{{ $door['line'] }}</small></a></li>
                    @endforeach
                </ul>
            @endif
            @if ($key === 'math')
                @php $startsAt = $settings['show_pricing'] && $plans ? min(array_column($plans, 'monthly_price')) : null; @endphp
                <div class="loss" data-loss>
                    <label for="lost">Bookings you lose in a week <b data-lost-n>3</b></label>
                    <input id="lost" type="range" min="1" max="20" value="3">
                    <label for="cut">Price of one cut <b>$<span data-cut-n>35</span></b></label>
                    <input id="cut" type="range" min="15" max="100" value="35">
                    <p class="loss-total" aria-live="polite"><b data-loss-month>$455</b> a month<small><span data-loss-year>$5,460</span> a year</small></p>
                    @if ($startsAt)<p class="loss-price">{{ $brand }} starts at ${{ number_format($startsAt) }} a month.</p>@endif
                    <p class="fine">Not every missed call is a lost cut. Set the numbers to what you see in your shop.</p>
                    <a class="btn btn-ink" href="#stop-turn" data-jump>See how it fixes this</a>
                </div>
            @endif
            @if ($key === 'unlock' && $settings['iphone_status'] === 'soon')<p class="fine">iPhone version coming soon.</p>@endif
            @if ($key === 'close')<p><a class="btn btn-brass" href="#demo">{{ $settings['cta_label'] }}</a></p>@endif
            @if ($status)
                <p class="note-ticket"><span><b data-bind="client">Jordan</b>, <span data-bind="service">Skin fade</span>, <span data-bind="time">2:30 PM</span></span><em>{{ $status }}</em></p>
            @endif
        @endif
    </div>
</section>
