@php
    $busy = [
        'Sam' => ['1:00 PM' => ['Marcus', 'Haircut'], '4:00 PM' => ['Chris', 'Hot towel shave']],
        'Alex' => ['1:45 PM' => ['Theo', 'Beard trim'], '3:15 PM' => ['Devon', 'Haircut']],
        'Riley' => ['1:00 PM' => ['Omar', 'Skin fade'], '2:30 PM' => ['Break', '']],
    ];
@endphp
<section id="calendar" class="sec calendar">
    <div class="wrap">
        @include('partials.head')
        <div class="browser cal">
            <div class="browser-bar"><i></i><i></i><i></i><span>admin.<b data-bind="domain">yourbarbershop.com</b></span></div>
            <div class="cal-top"><b data-bind="shop">Your Barbershop</b><span><x-svg name="calendar-blank"/> Today</span></div>
            <div class="cal-grid" data-cal>
                <span></span>
                @foreach (array_keys($busy) as $who)<span class="cal-who"><i class="face">{{ $who[0] }}</i>{{ $who }}</span>@endforeach
                @foreach (['1:00 PM', '1:45 PM', '2:30 PM', '3:15 PM', '4:00 PM'] as $slot)
                    <span class="cal-time">{{ $slot }}</span>
                    @foreach ($busy as $who => $taken)
                        <div class="cell" data-cell data-barber="{{ $who }}" data-time="{{ $slot }}">
                            @isset($taken[$slot])
                                <div class="block {{ $taken[$slot][0] === 'Break' ? 'pause' : '' }}"><b>{{ $taken[$slot][0] }}</b><small>{{ $taken[$slot][1] }}</small></div>
                            @else
                                <button type="button" class="free" data-free aria-label="Move to {{ $slot }} with {{ $who }}" disabled></button>
                                @if ($who === 'Sam' && $slot === '2:30 PM')
                                    <button type="button" class="block mine" data-mine-block data-drop><b data-bind="client">Jordan</b><small data-bind="service">Skin fade</small></button>
                                @endif
                            @endisset
                        </div>
                    @endforeach
                @endforeach
            </div>
            <p class="cal-hint" data-cal-hint aria-live="polite">Tap Jordan’s booking to reschedule it.</p>
        </div>
    </div>
</section>
