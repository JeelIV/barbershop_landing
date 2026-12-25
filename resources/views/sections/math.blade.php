{{-- What missed bookings cost, with the visitor's own numbers, beside what the product costs. --}}
@php
    $startsAt = $settings['show_pricing'] && $plans ? (int) min(array_column($plans, 'monthly_price')) : null;
    $cuts = $startsAt ? (int) ceil($startsAt / 35) : 0;
@endphp
<section id="math" class="sec math day">
    <div class="wrap">
        @include('partials.thread', ['to' => 'left'])
        <div class="math-grid" data-loss @if ($startsAt) data-starts="{{ $startsAt }}" @endif>
            <div>
                @include('partials.head')
                <div class="loss">
                    <label for="lost">Bookings you lose in a week <b data-lost-n>3</b></label>
                    <input id="lost" type="range" min="1" max="20" value="3">
                    <label for="cut">Price of one cut <b>$<span data-cut-n>35</span></b></label>
                    <input id="cut" type="range" min="15" max="100" value="35">
                    <p class="fine">Not every missed call is a lost cut. Set the numbers to what you see in your shop.</p>
                </div>
            </div>
            <div class="scale" @if ($startsAt) style="--pays:{{ round($startsAt / 455, 3) }}" @endif>
                <div class="scale-row scale-lost" aria-live="polite"><span>You lose</span><p><b data-loss-month>$455</b> a month</p><i aria-hidden="true"></i></div>
                @if ($startsAt)
                    <div class="scale-row scale-pays"><span>{{ $brand }}</span><p><b>${{ number_format($startsAt) }}</b> a month</p><i aria-hidden="true"></i></div>
                    <p class="scale-says"><b data-covers="{{ $startsAt }}" data-says="{cuts} a month cover{s} the ${{ $startsAt }}.">{{ $cuts === 1 ? '1 cut' : $cuts.' cuts' }} a month {{ $cuts === 1 ? 'covers' : 'cover' }} the ${{ $startsAt }}.</b> Setup is extra.</p>
                    <a class="btn btn-ink" href="#pricing">See the prices</a>
                @endif
                <p class="fine">At these numbers it is <span data-loss-year>$5,460</span> a year.</p>
            </div>
        </div>
    </div>
</section>
