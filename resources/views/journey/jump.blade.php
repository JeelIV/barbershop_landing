{{-- The thread through the day: see where you are, or jump to a part. --}}
<nav class="jump" data-jumpbar aria-label="Parts of the story">
    <ol>
        @foreach ($jumps as $jump)
            <li><a href="#stop-{{ $jump['to'] }}" data-jump data-parts="{{ implode(' ', $jump['parts']) }}"><i aria-hidden="true"></i>{{ $jump['label'] }}</a></li>
        @endforeach
        @if ($settings['show_pricing'] && in_array('pricing', $keys))
            <li class="jump-price"><a href="#pricing" data-jump data-parts=""><span class="wide">Skip to price</span><span class="slim">Price</span></a></li>
        @endif
    </ol>
</nav>
