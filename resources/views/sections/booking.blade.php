<section id="booking" class="sec booking" data-booking>
    <div class="wrap split">
        <div>
            @include('partials.head')
            <ol class="steps">
                @foreach (['Service', 'Barber', 'Time', 'Booked'] as $i => $label)
                    <li><button type="button" data-step="{{ $i }}" aria-current="{{ $i === 0 ? 'step' : 'false' }}">{{ $label }}</button></li>
                @endforeach
            </ol>
        </div>
        <div class="device-col">
            <div class="phone big">
                <div class="screen site">
                    <div class="site-head"><b data-bind="shop">Your Barbershop</b><span data-bind="domain">yourbarbershop.com</span></div>
                    <div class="panels">
                        <div class="panel on" data-panel="0">
                            <p class="site-title">What do you need?</p>
                            @foreach ([['Skin fade', 35, '45 min'], ['Haircut', 28, '30 min'], ['Beard trim', 18, '20 min'], ['Hot towel shave', 30, '30 min']] as [$name, $price, $mins])
                                <button type="button" class="opt" data-service="{{ $name }}" data-price="{{ $price }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}"><span><b>{{ $name }}</b><small>{{ $mins }}</small></span><em>${{ $price }}</em></button>
                            @endforeach
                        </div>
                        <div class="panel" data-panel="1">
                            <p class="site-title">Who cuts?</p>
                            @foreach (['Sam' => 'Fades and line-ups', 'Alex' => 'Classic cuts and shaves', 'Riley' => 'Beards and kids’ cuts'] as $who => $note)
                                <button type="button" class="opt" data-barber="{{ $who }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}"><i class="face">{{ $who[0] }}</i><span><b>{{ $who }}</b><small>{{ $note }}</small></span></button>
                            @endforeach
                        </div>
                        <div class="panel" data-panel="2">
                            <p class="site-title">When, with <span data-bind="barber">Sam</span>?</p>
                            <div class="slots">
                                @foreach (['1:00 PM', '1:45 PM', '2:30 PM', '3:15 PM', '4:00 PM'] as $slot)
                                    <button type="button" data-time="{{ $slot }}" aria-pressed="{{ $slot === '2:30 PM' ? 'true' : 'false' }}" @disabled(in_array($slot, ['1:00 PM', '4:00 PM']))>{{ $slot }}</button>
                                @endforeach
                            </div>
                        </div>
                        <div class="panel" data-panel="3">
                            <p class="done-mark"><x-svg name="check-circle" duotone/></p>
                            <p class="site-title">You are booked, <span data-bind="client">Jordan</span></p>
                            <div class="pass" data-drop>
                                <b data-bind="service">Skin fade</b>
                                <span><span data-bind="time">2:30 PM</span> with <span data-bind="barber">Sam</span></span>
                                <em>Tracking code CT-4821</em>
                            </div>
                            <p class="small"><x-svg name="envelope-simple"/> Confirmation sent by email</p>
                        </div>
                    </div>
                    <button type="button" class="site-btn" data-next>Continue</button>
                </div>
            </div>
        </div>
    </div>
</section>
