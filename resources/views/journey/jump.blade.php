{{-- The thread through the day: see where you are, or jump to a part. --}}
<nav class="jump" data-jumpbar aria-label="Parts of the story">
    <ol>
        @foreach ($jumps as $jump)
            <li><a href="#stop-{{ $jump['to'] }}" data-jump data-parts="{{ implode(' ', $jump['parts']) }}"><i aria-hidden="true"></i>{{ $jump['label'] }}</a></li>
        @endforeach
    </ol>
</nav>
