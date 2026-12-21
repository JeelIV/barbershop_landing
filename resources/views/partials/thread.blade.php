{{-- The connecting thread: one day in the shop, from opening to closing. --}}
<nav class="thread" data-thread aria-label="A day in the shop">
    <div class="thread-line" aria-hidden="true"><i data-thread-fill></i></div>
    <ol>
        @foreach ($sections as $s)
            @if ($s['time_label'] && ($s['key'] !== 'pricing' || $settings['show_pricing']))
                <li><a href="#{{ $s['key'] }}" data-node="{{ $s['key'] }}"><b></b><span>{{ $s['time_label'] }}</span></a></li>
            @endif
        @endforeach
    </ol>
</nav>
