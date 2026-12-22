{{-- Each problem from the top of the page, next to how it is handled. Hiding a problem removes its row. --}}
@php $rows = array_values(array_filter($journey, fn ($stop) => $stop['part'] === 'problems' && filled($stop['answer'] ?? null))); @endphp
@if ($rows)
<section id="compare" class="sec compare dark">
    <div class="wrap">
        <div class="window night">
            @include('partials.head')
            <table class="versus">
                <thead><tr><th scope="col">Today</th><th scope="col">With {{ $brand }}</th></tr></thead>
                <tbody>
                    @foreach ($rows as $row)
                        <tr>
                            <td><x-svg name="x"/><span>{{ $t($row['title']) }}</span></td>
                            <td><x-svg name="check"/><span>{{ $t($row['answer']) }}</span></td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </div>
</section>
@endif
