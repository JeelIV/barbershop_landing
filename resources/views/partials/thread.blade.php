{{-- The gold thread runs on from one section to the next and ends in a knot at the heading. $to: middle or left. --}}
<div class="thread thread-{{ $to ?? 'middle' }}" data-reveal="0.6" aria-hidden="true">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="{{ ($to ?? 'middle') === 'left' ? 'M50 0C50 62 0 26 0 100' : 'M50 0C50 30 8 30 24 52S50 66 50 100' }}"/></svg><i></i>
</div>
