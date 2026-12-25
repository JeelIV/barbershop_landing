{{-- The four things the shop gets, with one booking going through all of them. The last picture is written here, so it also
     reads without a script; the script (chain.js) plays how it gets there. Each one opens its part of the story too. --}}
@php
    $says = ['Your client picks a time', 'Your desk confirms it', 'Your barber does the cut', 'You see the money'];
    $free = ['1:45 PM', '2:30 PM', '3:15 PM', '4:00 PM'];
    $made = ['Sam' => 215, 'Alex' => 146, 'Riley' => 86]; // the same day as in the story, with this cut in it
@endphp
<section id="products" class="sec products night dark">
    <div class="wrap">
        @include('partials.head')
        <div class="chain" data-chain data-step="6" style="--row:1">
            <i class="chain-line" aria-hidden="true"></i>
            <ol>
                @foreach ($doors as $door)
                    <li class="chain-part" style="--n:{{ $loop->index }}">
                        <p class="chain-says"><i class="knot" aria-hidden="true"></i>{{ $says[$loop->index] }}</p>
                        @switch ($loop->index)
                            @case(0)
                                <div class="mini mini-phone">
                                    <p class="mini-top" aria-hidden="true"><b data-bind="shop">Your Barbershop</b></p>
                                    <p class="mini-row" aria-hidden="true"><span><b>Skin fade</b><small>Today, with Sam</small></span><em>$35</em></p>
                                    <div class="mini-slots" role="group" aria-label="Pick a time">
                                        @foreach ($free as $time)<button type="button" data-chain-time="{{ $time }}" aria-pressed="{{ $loop->index === 1 ? 'true' : 'false' }}">{{ $time }}</button>@endforeach
                                    </div>
                                    <p class="mini-got" aria-hidden="true"><x-svg name="check-circle"/> Booking received</p>
                                </div>
                                @break
                            @case(1)
                                <div class="mini mini-pane" aria-hidden="true">
                                    <p class="mini-bar"><i></i><i></i><i></i><b>Sam, today</b></p>
                                    <div class="mini-cal">
                                        @foreach ($free as $time)<p><span>{{ Str::before($time, ' ') }}</span></p>@endforeach
                                        <div class="mini-book"><b data-bind="client">Jordan</b><span><em>Pending</em><em>Confirmed</em></span><i class="mini-tap"></i></div>
                                    </div>
                                </div>
                                @break
                            @case(2)
                                <div class="mini mini-phone mini-app" aria-hidden="true">
                                    <p class="mini-hello">Hello, Sam</p>
                                    <div class="mini-next">
                                        <p class="mini-none">Nobody yet</p>
                                        <p class="mini-card"><small>Next up</small><b data-bind="client">Jordan</b><span><span data-chain-says>2:30 PM</span>, Skin fade</span></p>
                                    </div>
                                    <p class="mini-do"><span>Complete</span><span><x-svg name="check-circle"/> Paid $35</span></p>
                                </div>
                                @break
                            @case(3)
                                <div class="mini mini-pane mini-owner" aria-hidden="true">
                                    <p class="mini-bar"><i></i><i></i><i></i><b>Today</b></p>
                                    <p class="mini-money">$<span data-chain-total>{{ array_sum($made) }}</span><em>+$35</em></p>
                                    @foreach ($made as $who => $sum)<p class="mini-sum" style="--w:{{ round($sum / 215, 3) }};--was:{{ round(($who === 'Sam' ? 180 : $sum) / 215, 3) }}"><span>{{ $who }}</span><i></i></p>@endforeach
                                </div>
                                @break
                        @endswitch
                        <a href="#{{ $door['to'] ? 'stop-'.$door['to'] : 'demo' }}" @if ($door['to'] && $door['moment']) data-moment="{{ $door['moment'] }}" @endif data-jump>
                            <b>{{ $door['product'] }}</b>
                            <span>{{ $door['line'] }}</span>
                            <em>{{ $door['to'] ? 'See it work' : $settings['cta_label'] }} <i aria-hidden="true">→</i></em>
                        </a>
                    </li>
                @endforeach
            </ol>
            <p class="chain-hint" data-chain-hint aria-live="polite" hidden>Try it: tap another time on the first screen.</p>
        </div>
    </div>
</section>
