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
    $name = $names[$key] ?? null;
    // Where the page shows each problem being solved (the point whose own “Fixes:” line names it), and what the link says.
    $fix = [
        'ring' => ['booked', 'booking without a call'], 'book' => ['time', 'only free times show'],
        'walkin' => ['calendar', 'free times at a glance'], 'closed' => ['site', 'booking day and night'],
        'slips' => ['total', 'the bill adds itself up'], 'payday' => ['money', 'every cut recorded'],
    ][$key] ?? null;
    // And for the screens that solve one, which problem on this page they answer.
    $fixes = ['site' => 'closed', 'time' => 'book', 'booked' => 'ring', 'calendar' => 'walkin', 'total' => 'slips', 'money' => 'payday'][$key] ?? null;
    $fixed = in_array($fixes, $problemKeys, true) ? $names[$fixes] : null;
    // What fixes it, for the problem's own short video: a name, how it works, and what the shop gets.
    $cure = $name && filled($s['fix'] ?? null) ? $lines(['body' => $s['fix']], 3) : null;
    // The first thing under the opening: the story, the choice of problems, or the first problem itself.
    $below = array_values(array_intersect(['clients', 'quit', 'more', 'pick'], $keys))[0] ?? ($problemKeys[0] ?? null);
@endphp
<section id="stop-{{ $key }}" class="stop stop-{{ $key }}" data-stop="{{ $key }}" data-part="{{ $part }}" @if ($name) data-name="{{ $name }}" data-fix="{{ $fix[0] }}" data-fix-label="{{ $fix[1] }}" @endif @if ($cure) data-cure="{{ json_encode($cure) }}" @endif @if ($fixed) data-fixes="{{ $fixed }}" @endif>
    <div class="note">
        @if ($key === 'open')
            <h1>
                @foreach (preg_split('/\s+/', trim($t($s['title']))) as $i => $word)
                    <span class="word" style="--i:{{ $i }}"><span>{{ $word }}</span></span>
                @endforeach
            </h1>
            @if ($s['body'])<p class="lede">{{ $t($s['body']) }}</p>@endif
            <div class="namer" data-pointer>
                <label for="shopName">Type your shop’s name to try it</label>
                <div class="namer-row">
                    <input id="shopName" data-shop-input type="text" maxlength="26" placeholder="Your Barbershop" autocomplete="organization">
                    <div class="swatches" role="group" aria-label="Shop color">
                        @foreach (['#C69A45' => 'Brass', '#C63D32' => 'Red', '#2456A6' => 'Blue', '#1F7A5A' => 'Green'] as $hex => $color)
                            <button type="button" data-accent="{{ $hex }}" style="--c:{{ $hex }}" aria-label="{{ $color }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}"></button>
                        @endforeach
                    </div>
                </div>
                <p class="hint">It goes on the sign, the screens and the invoice.</p>
            </div>
            <div class="actions">
                {{-- With the videos ready this starts the story with its voice: the tap is what a browser asks for before it plays a sound. --}}
                @if ($below)<a class="btn btn-ink" href="#stop-{{ $below }}" data-jump data-listen><svg class="play" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z"/></svg><span>See how it works</span></a>@endif
                <a class="btn btn-brass" href="#demo">{{ $settings['cta_label'] }}</a>
                <button type="button" class="sound-toggle" data-sound aria-pressed="false" aria-label="Sound" hidden>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none"/><path class="waves" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/><path class="off" d="m15.5 9.5 5 5m0-5-5 5"/></svg>
                </button>
                @if ($captions)
                    <button type="button" class="trailer-toggle" data-trailer-toggle data-mode="play" aria-label="Play the trailer" hidden>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path class="pause" d="M8.5 5.5v13M15.5 5.5v13"/><path class="play" d="M8 5.5 18.5 12 8 18.5z"/><path class="replay" d="M5.5 12a6.5 6.5 0 1 0 2.1-4.8M5.5 3.8v4h4"/></svg>
                    </button>
                @endif
            </div>
            @if ($below)
                <a class="swipe" href="#stop-{{ $below }}" data-jump><span class="wide">Scroll down: the client you didn’t know you lost</span><span class="slim">Swipe up: the client you lost</span><i aria-hidden="true">↓</i></a>
            @endif
            @if ($captions)
                {{-- The trailer's words. The script shows them large over the shop; everybody else reads them here. --}}
                <ul class="unseen" data-trailer>
                    @foreach ($captions as [$caption, $of])<li data-of="{{ $of }}">{{ $caption }}</li>@endforeach
                </ul>
            @endif
        @elseif ($key === 'pick')
            <h2>{{ $t($s['title']) }}</h2>
            @if ($s['body'])<p class="say">{{ $t($s['body']) }} <span class="with-clips">Under 20 seconds each.</span></p>@endif
            <ul class="picks">
                @foreach ($problems as $problem)
                    <li><a href="#stop-{{ $problem['key'] }}" data-clip="{{ $problem['key'] }}">
                        <img src="{{ asset('img/problems/'.$problem['key'].'.webp') }}" alt="" width="640" height="400" loading="lazy" decoding="async" fetchpriority="low">
                        <span class="picks-play" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M2.5 1l8 5-8 5z"/></svg></span>
                        <b>{{ $names[$problem['key']] ?? $t($problem['title']) }}</b>
                        @if ($problem['tag'])<small>{{ $t($problem['tag']) }}</small>@endif
                    </a></li>
                @endforeach
            </ul>
            <p class="pick-more">
                @if ($problemKeys)<a class="btn" href="#stop-{{ $problemKeys[0] }}" data-watch="{{ $problemKeys[0] }}"><svg class="play" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z"/></svg><span><span class="with-clips">Watch</span><span class="no-clips">Read</span> the full story</span><span data-story-length></span></a>@endif
                @if ($after)<a class="pick-skip" href="#{{ $after[0]['key'] }}" data-jump>Skip to {{ $after[0]['key'] === 'products' ? 'what you get' : 'the rest' }} <i aria-hidden="true">↓</i></a>@endif
            </p>
        @else
            @if ($label)<p class="when">{{ $label }}</p>@endif
            <h2>{{ $t($s['title']) }}</h2>
            @if ($s['body'])<p class="say">{{ $t($s['body']) }}</p>@endif
            @if ($s['tag'])<p class="tag-line {{ in_array($part, ['problems', 'clients', 'quit'], true) ? 'cost' : 'fix' }}">@if ($fixed)<b>This fixes: {{ $fixed }}.</b> @endif<span class="tag-text">{{ $t($s['tag']) }}</span></p>@endif
            @if ($cure)<p class="tag-line fix"><b>The fix:</b> {{ implode(' ', array_filter(array_slice($cure, 1))) }}</p>@endif

            @if ($key === 'turn')
                <ul class="doors">
                    @foreach ($doors as $door)
                        <li><a href="#stop-{{ $door['to'] }}" data-jump><x-svg :name="$door['icon']" duotone/><b>{{ $door['product'] }}</b><small>{{ $door['line'] }}</small></a></li>
                    @endforeach
                </ul>
            @endif
            @if ($key === 'unlock' && $settings['iphone_status'] === 'soon')<p class="fine">iPhone version coming soon.</p>@endif
            @if (in_array($key, ['more-fix', 'close'], true))<p><a class="btn btn-brass" href="#demo">{{ $settings['cta_label'] }}</a></p>@endif
            @if ($status)
                <p class="note-ticket"><span><b data-bind="client">Jordan</b>, <span data-bind="service">Skin fade</span>, <span data-bind="time">2:30 PM</span></span><em>{{ $status }}</em></p>
            @endif
        @endif
    </div>
</section>
