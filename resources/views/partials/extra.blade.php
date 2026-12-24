{{-- The small screen on a picture card. Drawn, not told: the words beside it say the same thing. Sample names and amounts. --}}
@switch($card)
    @case('commission')
        <p class="x-row"><b>Skin fade</b><em>$35.00</em></p>
        <div class="x-split"><span>Shop <b>$21</b></span><span>Sam <b>$14</b></span></div>
        <p class="x-note">Sam’s commission: 40%</p>
        @break

    @case('products')
        <p class="x-row"><span><b>Pomade</b><small>sold by Sam</small></span><em>$18.00</em></p>
        <p class="x-plus"><x-svg name="plus"/> $1.80 for Sam</p>
        <p class="x-note">Product commission: 10%</p>
        @break

    @case('pay')
        <p class="x-lock"><x-svg name="lock-simple"/> Other barbers can’t see this</p>
        <p class="x-row"><span>Commission</span><em>$86.00</em></p>
        <p class="x-row"><span>Tips</span><em>$38.00</em></p>
        <p class="x-row x-sum"><b>Sam today</b><em>$124.00</em></p>
        @break

    @case('reports')
        <p class="x-note">Top services</p>
        @foreach (['Skin fade' => 31, 'Haircut' => 24, 'Beard trim' => 14] as $name => $sold)
            <p class="x-bar" style="--w:{{ round($sold / 31, 2) }};--i:{{ $loop->index }}"><span>{{ $name }}</span><i></i><em>{{ $sold }}</em></p>
        @endforeach
        <p class="x-row x-sum"><span>Card <b>$1,364</b></span><span>Cash <b>$645</b></span></p>
        @break

    @case('hours')
        <p class="x-note x-scale"><b>Saturday</b><span>9</span><span>12</span><span>3</span><span>6</span></p>
        {{-- [from, to] as parts of the day between 9 and 6 --}}
        @foreach (['Sam' => [[0, 0.44], [0.55, 0.89]], 'Alex' => [[0.33, 1]], 'Riley' => []] as $who => $turns)
            <p class="x-day" style="--i:{{ $loop->index }}"><b>{{ $who }}</b><span>
                @forelse ($turns as [$from, $to])<i style="left:{{ $from * 100 }}%;width:{{ ($to - $from) * 100 }}%"></i>@empty<em>Day off</em>@endforelse
            </span></p>
        @endforeach
        @break

    @case('together')
        <p class="x-row" style="--i:0"><span><b>Skin fade</b><small>with Sam</small></span><em>$35</em></p>
        <p class="x-row" style="--i:1"><span><b>Beard trim</b><small>with Alex</small></span><em>$18</em></p>
        <p class="x-row x-sum"><b>One booking, 2:30 PM</b><em>$53</em></p>
        @break
@endswitch
