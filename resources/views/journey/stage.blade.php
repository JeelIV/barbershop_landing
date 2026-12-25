{{-- The screens of the real products. One device stays on screen while the stops change what it shows. --}}
@php
    $taxLabel = (float) $settings['sales_tax_rate'].'% sample';
    $busy = [
        'Sam' => ['1:00 PM' => ['Andre', 'Haircut'], '4:00 PM' => ['Chris', 'Hot towel shave']],
        'Alex' => ['1:45 PM' => ['Theo', 'Beard trim'], '3:15 PM' => ['Devon', 'Haircut']],
        'Riley' => ['1:00 PM' => ['Omar', 'Skin fade'], '2:30 PM' => ['Break', '']],
    ];
    $slots = ['1:00 PM', '1:45 PM', '2:30 PM', '3:15 PM', '4:00 PM'];
    $services = [['Skin fade', 35, '45 min'], ['Haircut', 28, '30 min'], ['Beard trim', 18, '20 min']];
@endphp
<div class="stage" data-stage>
    {{-- The shop's website and online booking, on the customer's phone --}}
    <div class="device handset" data-device="phone">
        <div class="screen">
            <div class="web-head"><b data-bind="shop" data-at="site">Your Barbershop</b><span data-bind="domain">yourbarbershop.com</span></div>

            <div class="view" data-screen="site">
                <ul class="web-nav"><li>Services</li><li>Barbers</li><li>Gallery</li><li>About</li><li>Contact</li></ul>
                <div class="web-hero">
                    <b>Look sharp this week.</b>
                    <button type="button" data-go="time">Book now</button>
                </div>
                <p class="web-title">Services</p>
                @foreach ($services as [$name, $price, $mins])
                    <p class="row"><span><b>{{ $name }}</b><small>{{ $mins }}</small></span><em>${{ $price }}</em></p>
                @endforeach
            </div>

            <div class="view" data-screen="time">
                <p class="web-title">Book a visit</p>
                <div class="svc">
                    @foreach ($services as [$name, $price, $mins])
                        <button type="button" data-service="{{ $name }}" data-price="{{ $price }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}"><b>{{ $name }}</b><small>${{ $price }} · {{ $mins }}</small></button>
                    @endforeach
                </div>
                <div class="chips" aria-label="Barber">
                    <button type="button" data-pick="first" aria-pressed="false">First available</button>
                    @foreach (array_keys($busy) as $who)<button type="button" data-pick="{{ $who }}" aria-pressed="false">{{ $who }}</button>@endforeach
                </div>
                <p class="fine">Open times tomorrow with <span data-bind="barber">Sam</span></p>
                <div class="slots" data-at="time">
                    @foreach ($slots as $slot)<button type="button" data-time="{{ $slot }}" aria-pressed="false">{{ $slot }}</button>@endforeach
                </div>
                <button type="button" class="site-btn" data-go="booked">Continue · $<span data-bind="price">35</span></button>
            </div>

            <div class="view" data-screen="booked">
                <div class="review">
                    <p class="web-title">Check and book</p>
                    <div class="fields">
                        <label>Full name<input type="text" data-client maxlength="18" value="Jordan" autocomplete="off"></label>
                        <label>Phone<span data-type="(555) 010-4477">(555) 010-4477</span></label>
                    </div>
                    <dl>
                        <div><dt><span data-bind="service">Skin fade</span> with <span data-bind="barber">Sam</span></dt><dd>$<span data-bind="price">35</span>.00</dd></div>
                        <div><dt>Tomorrow</dt><dd data-bind="time">2:30 PM</dd></div>
                        <div><dt>Tax <small>({{ $taxLabel }})</small></dt><dd>$<span data-bind="tax">2.80</span></dd></div>
                        <div class="total"><dt>Total</dt><dd>$<span data-bind="bookTotal">37.80</span></dd></div>
                    </dl>
                    <button type="button" class="site-btn" data-submit data-at="booked">Book now</button>
                </div>
                <div class="success">
                    <p class="done-mark"><x-svg name="check-circle" duotone/></p>
                    <p class="web-title">Booking received</p>
                    <div class="code" data-at="booked"><small>Your tracking code</small><b>BK-4821</b></div>
                    <ol class="track"><li class="on">Booking received</li><li>Confirmed</li><li>Completed</li></ol>
                    <p class="fine">Keep this code to track it</p>
                </div>
            </div>
        </div>
    </div>

    {{-- The admin panel calendar --}}
    <div class="device pane" data-device="desk">
        <div class="browser cal">
            <div class="browser-bar"><i></i><i></i><i></i><span><b data-bind="domain">yourbarbershop.com</b>/admin</span></div>
            <div class="cal-top"><b data-bind="shop">Your Barbershop</b><span><x-svg name="calendar-blank"/> <span data-cal-day>Today</span></span></div>
            <div class="cal-grid">
                <span></span>
                @foreach (array_keys($busy) as $who)<span class="cal-who"><i class="face">{{ $who[0] }}</i>{{ $who }}</span>@endforeach
                @foreach ($slots as $slot)
                    <span class="cal-time">{{ $slot }}</span>
                    @foreach ($busy as $who => $taken)
                        <div class="cell" data-cell data-barber="{{ $who }}" data-time="{{ $slot }}">
                            @isset($taken[$slot])
                                <div class="block {{ $taken[$slot][0] === 'Break' ? 'pause' : '' }}"><b>{{ $taken[$slot][0] }}</b><small>{{ $taken[$slot][1] }}</small></div>
                            @else
                                <button type="button" class="free" data-free aria-label="Move to {{ $slot }} with {{ $who }}" disabled></button>
                                @if ($who === 'Sam' && $slot === '2:30 PM')
                                    <button type="button" class="block mine" data-mine data-at="calendar"><b data-bind="client">Jordan</b><small data-mine-status>Pending</small></button>
                                @endif
                            @endisset
                        </div>
                    @endforeach
                @endforeach
                {{-- Only the videos show it: a day off takes the whole column, and nobody can book there. --}}
                <p class="cal-off" data-off aria-hidden="true"><b>Day off</b><small>Nobody can book Riley</small></p>
            </div>
            <div class="pop" data-pop>
                <p><b><span data-bind="client">Jordan</span>, <span data-bind="service">Skin fade</span></b><small><span data-bind="time">2:30 PM</span> with <span data-bind="barber">Sam</span></small></p>
                <div class="pop-actions">
                    <button type="button" class="yes" data-confirm data-at="confirm">Confirm</button>
                    <button type="button" data-resched>Reschedule</button>
                    <span>Cancel</span>
                    <span>Complete</span>
                </div>
                <p class="cal-hint" data-cal-hint aria-live="polite"></p>
            </div>
        </div>
    </div>

    {{-- The staff app on the barber's phone --}}
    <div class="device handset" data-device="app">
        <div class="screen app" data-app>
            <div class="app-view" data-view="home">
                <p class="app-hello">Good afternoon, <span data-bind="barber">Sam</span></p>
                <div class="next-card" data-at="next">
                    <small>Next up</small>
                    <b data-bind="client">Jordan</b>
                    <span><span data-bind="time">2:30 PM</span>, <span data-bind="service">Skin fade</span></span>
                </div>
                <div class="my-day"><i class="ring"></i><span><b>My day</b><small data-finished>3 of 6 finished</small></span></div>
                <div class="app-row dim"><b>Devon</b><span>3:15 PM, Haircut</span><em class="pill ok">Done</em></div>
                <div class="app-row dim"><b>Chris</b><span>4:00 PM, Hot towel shave</span><em class="pill ok">Done</em></div>
            </div>
            <div class="app-view" data-view="appointments">
                <p class="app-hello">Appointments</p>
                <div class="app-row"><b data-bind="client">Jordan</b><span data-bind="time">2:30 PM</span><em class="pill ok">Confirmed</em></div>
                <div class="app-row"><b>Devon</b><span>3:15 PM</span><em class="pill ok">Confirmed</em></div>
                <div class="app-row"><b>Chris</b><span>4:00 PM</span><em class="pill">Pending</em></div>
            </div>
            <div class="app-view" data-view="calendar">
                <p class="app-hello">Calendar</p>
                <div class="agenda">
                    <div><em>1:45</em><span class="open">Open</span></div>
                    <div><em data-bind="time">2:30 PM</em><span class="mine"><span data-bind="client">Jordan</span>, <span data-bind="service">Skin fade</span></span></div>
                    <div><em>3:15</em><span>Devon, Haircut</span></div>
                    <div><em>4:00</em><span>Chris, Hot towel shave</span></div>
                </div>
            </div>
            <div class="app-view" data-view="me">
                <p class="app-hello">Me</p>
                <div class="app-row"><x-svg name="chart-bar"/><b>My earnings and tips</b></div>
                <div class="app-row"><x-svg name="clock"/><b>My working hours</b></div>
                <div class="app-row"><x-svg name="moon"/><b>Dark mode</b></div>
            </div>
            {{-- Only the videos open this one: what a barber has earned, as the app adds it up. --}}
            <div class="app-view" data-view="earnings">
                <p class="app-hello">Staff Report</p>
                <div class="earned" data-earned>
                    <p class="earned-total"><small>Total Earning</small><b>$166.00</b><span>Today · sample data</span></p>
                    <p><span>Service Commission</span><b>$126.00</b></p>
                    <p><span>Product Commission</span><b>$1.80</b></p>
                    <p><span>Tip</span><b>$38.20</b></p>
                </div>
            </div>
            <div class="app-view" data-view="sale">
                <p class="app-hello">New sale</p>
                <div class="app-row"><b>Client</b><span>Walk-in</span></div>
                <div class="app-row"><b>Service</b><span>Choose</span></div>
                <div class="app-row"><b>Barber</b><span data-bind="barber">Sam</span></div>
            </div>
            <div class="app-view detail" data-view="detail">
                <p class="app-hello">Appointment</p>
                <div class="detail-card">
                    <b data-bind="client">Jordan</b>
                    <span><span data-bind="service">Skin fade</span> · $<span data-bind="price">35</span></span>
                    <span><span data-bind="time">2:30 PM</span> with <span data-bind="barber">Sam</span></span>
                    <em class="pill ok" data-done-pill>Confirmed</em>
                </div>
                <div class="detail-contact"><span><x-svg name="phone"/> Call</span><span><x-svg name="envelope-simple"/> Message</span></div>
                <button type="button" class="app-btn" data-complete data-at="done">Complete</button>
                <p class="app-toast" data-toast>Checkout is open, already filled in.</p>
            </div>
            <div class="tabbar" role="tablist" aria-label="App screens">
                @foreach (['home' => ['house', 'Home'], 'appointments' => ['ticket', 'Bookings'], 'sale' => ['plus', 'New sale'], 'calendar' => ['calendar-blank', 'Calendar'], 'me' => ['users', 'Me']] as $tab => [$icon, $label])
                    <button type="button" role="tab" data-tab="{{ $tab }}" class="{{ $tab === 'sale' ? 'plus' : '' }}" aria-selected="false"><x-svg :name="$icon"/><span>{{ $label }}</span></button>
                @endforeach
            </div>
            <div class="lock" data-lock>
                <b data-bind="shop">Your Barbershop</b>
                <button type="button" data-unlock data-at="unlock" aria-label="Unlock with fingerprint"><x-svg name="fingerprint" duotone/></button>
                <span>Touch to unlock</span>
            </div>
        </div>
    </div>

    {{-- Checkout and invoice --}}
    <div class="device pane" data-device="pos">
        <div class="browser pos">
            <div class="browser-bar"><i></i><i></i><i></i><span><b data-bind="domain">yourbarbershop.com</b>/admin</span></div>
            <div class="view" data-screen="total">
                <p class="pos-title">Checkout<small>from <span data-bind="client">Jordan</span>’s booking</small></p>
                <p class="row"><span><b data-bind="service">Skin fade</b><small data-by>by <span data-bind="barber">Sam</span></small></span><em>$<span data-bind="price">35</span>.00</em></p>
                <div class="pick-line"><span>Product</span><button type="button" data-pomade aria-pressed="false">Pomade, $18</button></div>
                <div class="pick-line">
                    <span>Tip</span>
                    @foreach ([0, 15, 18, 20] as $tip)<button type="button" data-tip="{{ $tip }}" aria-pressed="false">{{ $tip ? $tip.'%' : 'None' }}</button>@endforeach
                </div>
                <dl>
                    <div><dt>Subtotal</dt><dd>$<span data-bind="subtotal">35</span>.00</dd></div>
                    <div><dt>Tax <small>({{ $taxLabel }})</small></dt><dd>$<span data-bind="tax">2.80</span></dd></div>
                    <div><dt>Tip</dt><dd>$<span data-bind="tip">0.00</span></dd></div>
                    <div class="total" data-at="total"><dt>Total</dt><dd>$<span data-bind="total">37.80</span></dd></div>
                </dl>
            </div>
            {{-- Only the videos open this one: everybody who comes to the shop, on the shop's own list. --}}
            <div class="view" data-screen="clients">
                <p class="pos-title">Customers<small>Your list · sample data</small></p>
                <div class="clients" data-clients>
                    <p class="clients-head"><span>Name</span><span>Phone</span><span>Status</span></p>
                    @foreach (['Ray' => '0117', 'Marcus' => '0142', 'Chris' => '0163', 'Dana' => '0128', 'Devon' => '0185', 'Theo' => '0139'] as $who => $number)
                        <p><b><i class="face">{{ $who[0] }}</i>{{ $who }}</b><span>(555) 555-{{ $number }}</span><em>Active</em></p>
                    @endforeach
                </div>
            </div>
            <div class="view" data-screen="invoice">
                <div class="pick-line">
                    <span>Paid with</span>
                    @foreach (['Cash', 'Card machine', 'Other'] as $method)<button type="button" data-method="{{ $method }}" aria-pressed="false">{{ $method }}</button>@endforeach
                </div>
                <button type="button" class="site-btn" data-create>Create invoice</button>
                <div class="receipt" data-at="invoice">
                    <b class="r-shop" data-bind="shop">Your Barbershop</b>
                    <span class="r-meta">Invoice INV-000248 · <span data-bind="client">Jordan</span></span>
                    <dl>
                        <div><dt data-bind="service">Skin fade</dt><dd>$<span data-bind="price">35</span>.00</dd></div>
                        <div data-pomade-line hidden><dt>Pomade</dt><dd>$18.00</dd></div>
                        <div><dt>Tax and tip</dt><dd>$<span data-bind="extra">8.05</span></dd></div>
                        <div class="total"><dt>Total</dt><dd>$<span data-bind="total">43.05</span></dd></div>
                    </dl>
                    <span class="r-meta">Paid by <span data-bind="method">Cash</span></span>
                    <span class="r-actions"><span data-mail><x-svg name="envelope-simple"/> <span>Email</span></span><span><x-svg name="receipt"/> PDF</span></span>
                </div>
            </div>
        </div>
    </div>

    {{-- Roles and permissions --}}
    {{-- The owner, signed in: the admin panel on a computer and the same shop in the app. --}}
    <div class="device pane" data-device="owner">
        <div class="browser owner">
            <div class="browser-bar"><i></i><i></i><i></i><span><b data-bind="domain">yourbarbershop.com</b>/admin</span></div>
            <div class="owner-view" data-view="login">
                <div class="login-card">
                    <b data-bind="shop">Your Barbershop</b>
                    <small>Sign in to access your Admin Dashboard.</small>
                    <label>Email<span>owner@<span data-bind="domain">yourbarbershop.com</span></span></label>
                    <label>Password<span>••••••••</span></label>
                    <button type="button" data-login>Login</button>
                </div>
            </div>
            <div class="owner-view on" data-view="reports">
                <p class="pos-title">Reports<small>Today · sample data</small></p>
                <div class="kpis">
                    <div data-at="money"><small>Total Revenue</small><b>$<span data-bind="today">447</span></b></div>
                    <div><small>Total Appointment</small><b data-bind="cuts">12</b></div>
                    <div><small>Total Tips</small><b>$<span data-bind="tips">63.25</span></b></div>
                </div>
                <div class="by-barber">
                    <p class="by-title">Revenue by barber</p>
                    @foreach (['Sam' => [6, 215], 'Alex' => [4, 146], 'Riley' => [2, 86]] as $who => [$cuts, $made])
                        <p><span data-who="{{ $who }}"><i class="face">{{ $who[0] }}</i>{{ $who }}</span><small data-cuts="{{ $who }}">{{ $cuts }} cuts</small><em>$<span data-earn="{{ $who }}">{{ $made }}</span></em></p>
                    @endforeach
                </div>
            </div>
            <div class="owner-view" data-view="perms">
            <div class="perm-grid">
                <div>
                    <p class="pos-title">Role: Barber<small>What this role can open</small></p>
                    <button type="button" class="switch" role="switch" aria-checked="true" disabled><span class="knob"></span> Calendar</button>
                    <button type="button" class="switch" role="switch" aria-checked="true" disabled><span class="knob"></span> Appointments</button>
                    <button type="button" class="switch" role="switch" aria-checked="true" data-perm data-at="perms"><span class="knob"></span> Reports</button>
                </div>
                <div class="perm-menu" aria-live="polite">
                    <p>The barber’s app</p>
                    <span><x-svg name="calendar-blank"/> Calendar</span>
                    <span><x-svg name="ticket"/> Appointments</span>
                    <span data-perm-item><x-svg name="chart-bar"/> Reports</span>
                </div>
            </div>
            </div>
        </div>
        <div class="owner-phone">
            <div class="op-screen">
                <p class="op-hello">Good evening<small data-bind="shop">Your Barbershop</small></p>
                <div class="money-card">
                    <small>Total Revenue</small>
                    <b data-amount>••••</b>
                    <button type="button" data-show aria-pressed="false">Show amount</button>
                    <span>Tips Received <em data-amount-tips>••••</em></span>
                </div>
                <p class="op-title">Today, by barber</p>
                @foreach (['Sam' => 215, 'Alex' => 146, 'Riley' => 86] as $who => $made)
                    <p class="op-row"><span><i class="face">{{ $who[0] }}</i>{{ $who }}</span><em data-op-earn="{{ $who }}">••••</em></p>
                @endforeach
                <div class="op-tabs" aria-hidden="true">
                    @foreach (['house' => 'Home', 'ticket' => 'Bookings', 'calendar-blank' => 'Calendar', 'dots-three' => 'More'] as $icon => $label)
                        <span @class(['on' => $icon === 'house'])><x-svg :name="$icon"/>{{ $label }}</span>
                    @endforeach
                </div>
            </div>
        </div>
    </div>
</div>

{{-- Small cards pinned to places in the shop, seen from above. --}}
<ul class="pins" data-pins aria-hidden="true">
    <li data-point="-4.3,1.8,-9.6">Services and prices</li>
    <li data-point="0,4.4,-15.9">Working hours</li>
    <li data-point="3.7,1.7,-5.6">Holidays and closures</li>
    <li data-point="-5.9,2.9,-2.9">Gallery photos</li>
    <li data-point="4,1.4,-10.7">Products and reviews</li>
</ul>
