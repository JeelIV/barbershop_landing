<section id="app" class="sec app-sec" data-app-section>
    <div class="wrap split reverse">
        <div>
            @include('partials.head')
            <button type="button" class="switch" data-lights role="switch" aria-checked="false">
                <span class="knob"><x-svg name="sun"/><x-svg name="moon"/></span> Lights off
            </button>
            @if ($settings['iphone_status'] === 'soon')<p class="small">iPhone version coming soon.</p>@endif
        </div>
        <div class="device-col">
            <div class="phone big tilt" data-tilt>
                <div class="screen app" data-app>
                    <div class="app-view on" data-view="home">
                        <p class="app-hello">Good afternoon, <span data-bind="barber">Sam</span></p>
                        <div class="app-money"><span>Today at <b data-bind="shop">Your Barbershop</b></span><strong>$<span data-bind="today">447</span></strong></div>
                        <p class="app-label">Next up</p>
                        <div class="app-card" data-drop>
                            <div class="app-row"><b data-bind="client">Jordan</b><span><span data-bind="time">2:30 PM</span>, <span data-bind="service">Skin fade</span></span></div>
                            <button type="button" class="app-btn" data-confirm>Confirm</button>
                        </div>
                        <div class="app-row dim"><b>Devon</b><span>3:15 PM, Haircut</span></div>
                        <div class="app-row dim"><b>Chris</b><span>4:00 PM, Hot towel shave</span></div>
                    </div>
                    <div class="app-view" data-view="calendar">
                        <p class="app-hello">Calendar</p>
                        <div class="day">
                            <div><em>1:00</em><span class="ev">Marcus, Haircut</span></div>
                            <div><em>1:45</em><span class="open">Open</span></div>
                            <div><em data-bind="time">2:30 PM</em><span class="ev gold"><span data-bind="client">Jordan</span>, <span data-bind="service">Skin fade</span></span></div>
                            <div><em>3:15</em><span class="ev">Devon, Haircut</span></div>
                            <div><em>4:00</em><span class="ev">Chris, Hot towel shave</span></div>
                        </div>
                    </div>
                    <div class="app-view" data-view="sale">
                        <p class="app-hello">New sale</p>
                        <div class="app-field"><span>Client</span><b data-bind="client">Jordan</b></div>
                        <div class="app-field"><span>Service</span><b data-bind="service">Skin fade</b></div>
                        <div class="app-field"><span>Barber</span><b data-bind="barber">Sam</b></div>
                        <div class="app-money"><span>Total</span><strong>$<span data-bind="total">43.05</span></strong></div>
                        <a class="app-btn" href="#checkout">Go to checkout</a>
                    </div>
                    <div class="app-view" data-view="appointments">
                        <p class="app-hello">Appointments</p>
                        <div class="app-row"><b data-bind="client">Jordan</b><span><span data-bind="time">2:30 PM</span></span><em class="pill" data-pill>Pending</em></div>
                        <div class="app-row"><b>Devon</b><span>3:15 PM</span><em class="pill ok">Confirmed</em></div>
                        <div class="app-row"><b>Chris</b><span>4:00 PM</span><em class="pill ok">Confirmed</em></div>
                    </div>
                    <div class="app-view" data-view="more">
                        <p class="app-hello">More</p>
                        <div class="app-row"><x-svg name="chart-bar"/><b>Reports</b></div>
                        <div class="app-row"><x-svg name="scissors"/><b>Services</b></div>
                        <div class="app-row"><x-svg name="users"/><b>Staff</b></div>
                        <button type="button" class="app-row" data-lock><x-svg name="fingerprint"/><b>Lock the app</b></button>
                    </div>
                    <div class="lock" data-lock-screen hidden>
                        <b data-bind="shop">Your Barbershop</b>
                        <button type="button" data-unlock aria-label="Unlock with fingerprint"><x-svg name="fingerprint" duotone/></button>
                        <span>Touch to unlock</span>
                    </div>
                    <div class="tabbar" role="tablist" aria-label="App screens">
                        @foreach (['home' => ['house', 'Home'], 'calendar' => ['calendar-blank', 'Calendar'], 'sale' => ['plus', 'New sale'], 'appointments' => ['ticket', 'Bookings'], 'more' => ['dots-three', 'More']] as $key => [$icon, $label])
                            <button type="button" role="tab" data-tab="{{ $key }}" class="{{ $key === 'sale' ? 'plus' : '' }}" aria-selected="{{ $key === 'home' ? 'true' : 'false' }}"><x-svg :name="$icon"/><span>{{ $label }}</span></button>
                        @endforeach
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>
