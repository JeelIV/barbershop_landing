{{-- The four things the shop gets. Each one also opens its part of the story. --}}
<section id="products" class="sec products dark">
    <div class="wrap">
        <div class="window night">
            @include('partials.head')
            <ul class="products-list" data-reveal>
                @foreach ($doors as $door)
                    <li style="--i:{{ $loop->index }}"><a href="#stop-{{ $door['to'] }}" data-jump data-spot>
                        <x-svg :name="$door['icon']" duotone/>
                        <b>{{ $door['product'] }}</b>
                        <span>{{ $door['line'] }}</span>
                        <em>See it work <i aria-hidden="true">→</i></em>
                    </a></li>
                @endforeach
            </ul>
        </div>
    </div>
</section>
