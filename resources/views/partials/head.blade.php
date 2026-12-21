<div class="head">
    @if ($s['time_label'])<p class="time"><x-svg name="clock"/> {{ $s['time_label'] }}</p>@endif
    <h2>{{ $t($s['title']) }}</h2>
    @if ($s['body'])<p class="lead">{{ $t($s['body']) }}</p>@endif
    @if (! empty($s['points']))
        <ul class="ticks">
            @foreach ($s['points'] as $point)
                <li><x-svg name="check-circle" duotone/> {{ $t($point) }}</li>
            @endforeach
        </ul>
    @endif
</div>
