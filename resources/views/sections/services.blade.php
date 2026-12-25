{{-- What the setup fee pays for: four knots on the thread. --}}
<section id="services" class="sec services day">
    <div class="wrap">
        @include('partials.thread')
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
</section>
