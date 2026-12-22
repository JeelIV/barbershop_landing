<section id="services" class="sec services dark">
    <div class="wrap">
        <div class="window night">
        @include('partials.head')
        <ol class="path" data-reveal>
            @foreach ($offerings as $offering)
                <li style="--i:{{ $loop->index }}">
                    <span class="dot"><x-svg :name="$offering['icon']" duotone/></span>
                    <b>{{ $t($offering['title']) }}</b>
                    <p>{{ $t($offering['description']) }}</p>
                </li>
            @endforeach
        </ol>
        </div>
    </div>
</section>
