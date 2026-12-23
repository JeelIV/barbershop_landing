{{-- What missed bookings cost, with the visitor's own numbers. --}}
@php $startsAt = $settings['show_pricing'] && $plans ? min(array_column($plans, 'monthly_price')) : null; @endphp
<section id="math" class="sec math dark">
    <div class="wrap narrow">
        <div class="window night">
            @include('partials.head')
            <div class="loss" data-loss>
                <label for="lost">Bookings you lose in a week <b data-lost-n>3</b></label>
                <input id="lost" type="range" min="1" max="20" value="3">
                <label for="cut">Price of one cut <b>$<span data-cut-n>35</span></b></label>
                <input id="cut" type="range" min="15" max="100" value="35">
                <p class="loss-total" aria-live="polite"><b data-loss-month>$455</b> a month<small><span data-loss-year>$5,460</span> a year</small></p>
                @if ($startsAt)<p class="loss-price">{{ $brand }} starts at ${{ number_format($startsAt) }} a month.</p>@endif
                <p class="fine">Not every missed call is a lost cut. Set the numbers to what you see in your shop.</p>
                <a class="btn btn-brass" href="#stop-jordan">See how it fixes this</a>
            </div>
        </div>
    </div>
</section>
