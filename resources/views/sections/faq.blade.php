<section id="faq" class="sec faq day">
    <div class="wrap">
        @include('partials.thread', ['to' => 'left'])
        <div class="faq-grid">
            <div class="faq-head">
                @include('partials.head')
                @if (in_array('demo', $keys))<p class="faq-more"><a href="#demo">Something else? Ask us in the demo. <i aria-hidden="true">↓</i></a></p>@endif
            </div>
            <div>
                @foreach ($faqs as $faq)
                    <details name="faq" @if ($loop->first) open @endif>
                        <summary>{{ $t($faq['question']) }} <x-svg name="caret-down"/></summary>
                        <p>{{ $t($faq['answer']) }}</p>
                    </details>
                @endforeach
            </div>
        </div>
    </div>
</section>
