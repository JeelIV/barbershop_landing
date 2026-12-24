<section id="demo" class="sec demo dark">
    <div class="wrap demo-grid">
        <div>
            @include('partials.head')
            <div class="next-ticket">
                <span>Next booking</span>
                <b data-bind="shop">Your Barbershop</b>
                <em>Demo, at a time that suits you</em>
            </div>
        </div>
        <form class="form" method="POST" action="{{ route('demo') }}" data-lead novalidate>
            @csrf
            @if (session('lead_sent'))<p class="form-ok" role="status">{{ session('lead_sent') }}</p>@endif
            <p class="form-error" data-form-error role="alert" @if (! $errors->any()) hidden @endif>{{ $errors->first() }}</p>
            <label>Your name<input name="name" value="{{ old('name') }}" autocomplete="name" required maxlength="100"></label>
            <label>Shop name<input name="shop_name" value="{{ old('shop_name') }}" autocomplete="organization" required maxlength="120" data-shop-field></label>
            <label>Email<input type="email" name="email" value="{{ old('email') }}" autocomplete="email" required maxlength="150"></label>
            <div class="two">
                <label><span>Phone <small>optional</small></span><input type="tel" name="phone" value="{{ old('phone') }}" autocomplete="tel" maxlength="30"></label>
                <label><span>Barbers <small>optional</small></span><input type="number" name="barbers" value="{{ old('barbers') }}" min="1" max="200" inputmode="numeric"></label>
            </div>
            <label><span>Anything we should know? <small>optional</small></span><textarea name="message" rows="3" maxlength="1500" data-message>{{ old('message') }}</textarea></label>
            <label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
            <label class="consent"><input type="checkbox" name="consent" value="1" required> <span>You may contact me about this request. <a href="{{ url('/privacy') }}">Privacy policy</a></span></label>
            <button type="submit" class="btn btn-brass">{{ $settings['cta_label'] }}</button>
        </form>
    </div>
</section>
