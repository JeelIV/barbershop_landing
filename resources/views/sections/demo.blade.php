{{-- Asking for a demo works like the product: pick a day, pick a time, and the ticket fills itself in. --}}
@php
    $days = \App\Support\Site::demoDays($settings);
    $times = \App\Support\Site::demoTimes($settings);
@endphp
<section id="demo" class="sec demo night dark">
    <div class="wrap">
        @include('partials.thread', ['to' => 'left'])
        <div class="demo-grid">
            <div class="demo-head">
                @include('partials.head')
            </div>
            <div class="next-ticket" data-ticket>
                <span>Your demo</span>
                <b data-bind="shop">Your Barbershop</b>
                <em data-ticket-when aria-live="polite">Pick a day{{ $times ? ' and a time' : '' }}</em>
                <ol><li>Booking received</li><li>Confirmed by email</li><li>You see it live</li></ol>
                <strong class="stamp" aria-hidden="true">Received</strong>
            </div>
            <form class="form" method="POST" action="{{ route('demo') }}" data-lead novalidate>
                @csrf
                @if (session('lead_sent'))<p class="form-ok" role="status">{{ session('lead_sent') }}</p>@endif
                <p class="form-error" data-form-error role="alert" @if (! $errors->any()) hidden @endif>{{ $errors->first() }}</p>
                <fieldset class="pick pick-day">
                    <legend>Pick a day</legend>
                    @foreach ($days as $day)
                        <label><input type="radio" name="demo_day" value="{{ $day->toDateString() }}" data-says="{{ $day->format('l, F j') }}" @checked(old('demo_day') === $day->toDateString())><span><small>{{ $day->format('D') }}</small><b>{{ $day->format('j') }}</b><small>{{ $day->format('M') }}</small></span></label>
                    @endforeach
                </fieldset>
                @if ($times)
                    <fieldset class="pick pick-time">
                        <legend>Pick a time <small data-zone></small></legend>
                        @foreach ($times as $time)
                            <label><input type="radio" name="demo_time" value="{{ $time }}" data-says="{{ $time }}" @checked(old('demo_time') === $time)><span>{{ $time }}</span></label>
                        @endforeach
                    </fieldset>
                @endif
                <input type="hidden" name="timezone" value="">
                <div class="pair">
                    <label>Your name<input name="name" value="{{ old('name') }}" autocomplete="name" required maxlength="100"></label>
                    <label>Shop name<input name="shop_name" value="{{ old('shop_name') }}" autocomplete="organization" required maxlength="120" data-shop-field></label>
                    <label>Email<input type="email" name="email" value="{{ old('email') }}" autocomplete="email" required maxlength="150"></label>
                    <label><span>Phone <small>optional</small></span><input type="tel" name="phone" value="{{ old('phone') }}" autocomplete="tel" maxlength="30"></label>
                </div>
                <details class="more" data-more @if (old('barbers') || old('message')) open @endif>
                    <summary><x-svg name="plus"/> Add a question or your team size</summary>
                    <label>How many barbers?<input type="number" name="barbers" value="{{ old('barbers') }}" min="1" max="200" inputmode="numeric"></label>
                    <label>Anything we should know?<textarea name="message" rows="3" maxlength="1500" data-message>{{ old('message') }}</textarea></label>
                </details>
                <label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
                <label class="consent"><input type="checkbox" name="consent" value="1" required> <span>You may contact me about this request. <a href="{{ url('/privacy') }}">Privacy policy</a></span></label>
                <button type="submit" class="btn btn-brass">{{ $settings['cta_label'] }}</button>
            </form>
        </div>
    </div>
</section>
