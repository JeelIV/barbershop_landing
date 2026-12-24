{{--
    The shop's shutter, down until the shop behind it can move without a stutter. The pole fills as the work gets done.
    It never keeps anybody out: it goes up by itself after seven seconds, there is a button before that,
    and it does not need the site's own script. Without JavaScript it is not shown at all.
--}}
<div class="loader" data-loader role="status">
    <div class="loader-pole" aria-hidden="true"><i></i><span class="loader-glass"><b class="loader-stripes"></b><b class="loader-empty" data-loader-empty></b><b class="loader-shine"></b></span><i></i></div>
    <p class="loader-name">{{ $brand }}</p>
    <p class="loader-say" data-loader-say>Unlocking the door</p>
    <button type="button" class="loader-skip" data-loader-skip hidden>Go straight in</button>
</div>
<script>
    window.opening = (function () {
        var root = document.documentElement, find = function (name) { return document.querySelector('[data-loader' + name + ']'); };
        var box = find(''), empty = find('-empty'), say = find('-say'), skip = find('-skip');
        /* How full the pole is after each step, how far it may creep while the next one is on its way, and what it says. */
        var STEPS = { page: [0.2, 0.42], files: [0.5, 0.6, 'Switching on the lights'], outside: [0.64, 0.75, 'Putting out the sign'], inside: [0.8, 0.94, 'Warming the towels'], ready: [1, 1, 'Come on in'] };
        var LEAST = 700, MOST = 7000; // no flash of a loader on a fast visit, and no locked door on a slow one
        var from = performance.now(), open = false, full = 0, waiting = null, creeping = null;
        function fill(part, seconds) {
            empty.style.transitionDuration = seconds + 's';
            empty.style.transform = 'scaleY(' + (1 - part) + ')';
        }
        function step(name) {
            if (STEPS[name][0] <= full) return;
            full = STEPS[name][0];
            fill(full, 0.5);
            clearTimeout(creeping);
            if (STEPS[name][1] > full) creeping = setTimeout(fill, 450, STEPS[name][1], 4);
            if (STEPS[name][2]) say.textContent = STEPS[name][2];
        }
        function keys(e) { if (e.target !== skip && /^(Arrow|Page|Home$|End$| $)/.test(e.key)) { e.preventDefault(); e.stopPropagation(); } }
        function up(then) {
            if (open) return then && then();
            open = true;
            box.classList.add('up');
            root.classList.remove('opening');
            removeEventListener('keydown', keys, true);
            setTimeout(function () { box.remove(); }, 1000);
            if (then) then();
        }
        /* The still picture of the shop: only fetched when it looks as if it will be needed. */
        function picture() {
            var image = new Image();
            image.fetchPriority = 'high';
            image.src = matchMedia('(max-width: 899px) and (orientation: portrait)').matches ? {{ Js::from(asset('img/shop-tall.webp')) }} : {{ Js::from(asset('img/shop-wide.webp')) }};
            return Promise.race([image.decode().catch(function () {}), new Promise(function (go) { setTimeout(go, 1500); })]);
        }
        /* Nobody waits any longer: the page opens with a picture of the shop, and the shop itself follows. */
        function early() { if (!open) { document.body.classList.add('late'); up(); } }
        box.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
        addEventListener('keydown', keys, true);
        skip.addEventListener('click', early);
        setTimeout(function () { if (full < 0.6) picture(); }, Math.max(2500 - from, 0));
        setTimeout(function () { if (full < 0.6) skip.hidden = false; }, Math.max(3500 - from, 0));
        setTimeout(function () { skip.hidden = false; }, Math.max(5000 - from, 0));
        setTimeout(early, Math.max(MOST - from, 0));
        return {
            step: step,
            picture: picture,
            done: function (then) {
                if (open) return up(then);
                step('ready');
                clearTimeout(waiting);
                waiting = setTimeout(up, Math.max(LEAST - (performance.now() - from), 180), then);
            },
        };
    })();
</script>
