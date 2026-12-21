<section id="reports" class="sec reports dark" data-reports>
    <div class="wrap">
        @include('partials.head')
        <div class="report-grid">
            <div class="card revenue">
                <p>Revenue today</p>
                <strong>$<span data-bind="today" data-count>447</span></strong>
                <span class="sub">Tips $<span data-bind="tipsToday">63.25</span></span>
                <div class="bars" role="img" aria-label="Sample revenue for each day this week">
                    @foreach (['Mon' => 42, 'Tue' => 52, 'Wed' => 48, 'Thu' => 61, 'Fri' => 45, 'Sat' => 0, 'Sun' => 0] as $day => $h)
                        <div class="{{ $day === 'Fri' ? 'now' : '' }}"><i style="--h:{{ $h }}%" @if ($day === 'Fri') data-today-bar data-drop @endif></i><span>{{ $day }}</span></div>
                    @endforeach
                </div>
            </div>
            <div class="card earnings">
                <p>Earned by each barber</p>
                @foreach (['Sam' => 215, 'Alex' => 146, 'Riley' => 86] as $who => $amount)
                    <div class="earner"><i class="face">{{ $who[0] }}</i><span>{{ $who }}</span><b>$<span data-earn="{{ $who }}">{{ $amount }}</span></b></div>
                @endforeach
            </div>
            <div class="card perms">
                <p>Who sees what</p>
                <button type="button" class="switch on-dark" data-perm role="switch" aria-checked="true"><span class="knob"></span> Alex can see Reports</button>
                <div class="perm-menu" aria-live="polite">
                    <span><x-svg name="calendar-blank"/> Calendar</span>
                    <span><x-svg name="ticket"/> Appointments</span>
                    <span data-perm-item><x-svg name="chart-bar"/> Reports</span>
                </div>
                <small data-perm-note>This is Alex’s menu.</small>
            </div>
        </div>
    </div>
</section>
