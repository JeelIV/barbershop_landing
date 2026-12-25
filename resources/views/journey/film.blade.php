{{-- Words and controls for the stops that play like a video. Screen readers get the same sentences from the stops. --}}
<div class="film" data-film data-shade="none" data-brand="{{ $brand }}">
    <div class="film-before" data-film-before aria-hidden="true" hidden><canvas width="1" height="1"></canvas><svg><path/><path/></svg></div>
    <div class="film-dip" data-film-dip aria-hidden="true"></div>
    <div class="film-words" data-film-words></div>
    <div class="film-end" data-film-end></div>
    <div class="film-controls">
        <button type="button" class="film-play" data-film-play data-mode="pause" aria-label="Pause">
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path class="pause" d="M8.5 5.5v13M15.5 5.5v13"/>
                <path class="play" d="M8 5.5 18.5 12 8 18.5z"/>
                <path class="replay" d="M5.5 12a6.5 6.5 0 1 0 2.1-4.8M5.5 3.8v4h4"/>
            </svg>
        </button>
        <div class="film-chapters" data-film-chapters role="group" aria-label="Parts of this story"></div>
        <button type="button" class="film-sound" data-film-sound aria-pressed="false" aria-label="Turn sound on">
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none"/>
                <path class="waves" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>
                <path class="off" d="m15.5 9.5 5 5m0-5-5 5"/>
            </svg>
            <span>Turn sound on</span>
        </button>
    </div>
    <p class="film-next" data-film-next aria-hidden="true"></p>
    <a class="film-go" data-film-go href="#demo">
        <span class="film-go-icon" aria-hidden="true"><i></i></span>
        <span class="film-go-text"><b><span class="wide">Scroll down</span><span class="slim">Swipe up</span></b><small></small></span>
    </a>
    {{-- What a single problem's video offers when it is over. --}}
    <div class="film-after" data-film-after>
        <a class="btn btn-brass" href="#demo">{{ $settings['cta_label'] }}</a>
        <button type="button" class="btn" data-film-another><svg class="play" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z"/></svg><span></span></button>
    </div>
</div>
<button type="button" class="film-back" data-film-back hidden></button>
