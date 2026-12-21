<section id="problem" class="sec problem" data-problem>
    <div class="wrap split">
        @include('partials.head')
        <div class="crowd" role="img" aria-label="Your shop listing surrounded by other shops, then standing alone on its own website">
            <div class="crowd-url"><x-svg name="lock-simple"/> <span data-bind="domain">yourbarbershop.com</span></div>
            <div class="crowd-grid">
                @for ($i = 0; $i < 9; $i++)
                    @if ($i === 4)
                        <div class="listing mine" data-mine>
                            <x-svg name="scissors" duotone/>
                            <b data-bind="shop">Your Barbershop</b>
                            <span>Your name. Your prices. Your clients.</span>
                        </div>
                    @else
                        <div class="listing other" data-other><i></i><b>Another shop</b><span><x-svg name="star"/> nearby</span></div>
                    @endif
                @endfor
            </div>
        </div>
    </div>
</section>
