<section id="faq" class="sec faq dark">
    <div class="wrap narrow">
        <div class="window night">
        @include('partials.head')
        @foreach ($faqs as $faq)
            <details name="faq">
                <summary>{{ $t($faq['question']) }} <x-svg name="caret-down"/></summary>
                <p>{{ $t($faq['answer']) }}</p>
            </details>
        @endforeach
        </div>
    </div>
</section>
