@if ($settings['show_pricing'])
<section id="pricing" class="sec pricing day">
    <div class="wrap">
        @include('partials.thread')
        @include('partials.head')
        <div class="plans">
            @foreach ($plans as $plan)
                <article class="plan {{ $plan['highlighted'] ? 'hot' : '' }}">
                    <h3>{{ $t($plan['name']) }}</h3>
                    <p class="tag">{{ $t($plan['tagline']) }}</p>
                    <p class="price">@if ($plan['price_is_from'])<small>from</small>@endif <b>${{ number_format($plan['monthly_price']) }}</b><small>/month</small></p>
                    @php $cuts = (int) ceil($plan['monthly_price'] / 35); @endphp
                    <p class="covers"><span data-covers="{{ $plan['monthly_price'] }}" data-says="{cuts} a month at ${price}">{{ $cuts === 1 ? '1 cut' : $cuts.' cuts' }} a month at $35</span></p>
                    <p class="setup">{{ $plan['price_is_from'] ? 'Setup from' : 'One-time setup' }} ${{ number_format($plan['setup_price']) }}</p>
                    <ul>
                        @foreach ($plan['items'] ?? [] as $item)
                            <li><x-svg name="check"/> {{ $t($item) }}</li>
                        @endforeach
                    </ul>
                    <a class="btn {{ $plan['highlighted'] ? 'btn-brass' : 'btn-ink' }}" href="#demo" data-plan="{{ $t($plan['name']) }}">{{ $settings['cta_label'] }}</a>
                </article>
            @endforeach
        </div>
        @if (in_array('services', $keys))<p class="plans-note"><a href="#services">What does the setup fee pay for? <i aria-hidden="true">↓</i></a></p>@endif

        @if ($settings['show_calculator'] && count($plans))
            <div class="calc" data-calc>
                <h3>Compare it with what you pay now</h3>
                <label for="calcNow">Your software bill each month: <b>$<span data-calc-now>{{ (int) $settings['calculator_default'] }}</span></b></label>
                <input id="calcNow" type="range" min="0" max="600" step="5" value="{{ (int) $settings['calculator_default'] }}">
                <label for="calcPlan">Plan to compare</label>
                <select id="calcPlan">
                    @foreach ($plans as $plan)
                        <option value="{{ $plan['setup_price'] }}|{{ $plan['monthly_price'] }}" @selected($plan['highlighted'])>{{ $t($plan['name']) }}</option>
                    @endforeach
                </select>
                <dl>
                    <div><dt>Three years at your current bill</dt><dd data-calc-old></dd></div>
                    <div><dt>Three years with this plan, setup included</dt><dd data-calc-new></dd></div>
                </dl>
                <p class="verdict" data-calc-verdict aria-live="polite"></p>
            </div>
        @endif
    </div>
</section>
@endif
