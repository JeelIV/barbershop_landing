// One gesture, one point: a scroll, a swipe or an arrow key moves exactly one stop along the journey.
// Under the journey the page scrolls the ordinary way.
import { calm } from './state.js';

const GLIDE = 700;   // ms from one point to the next
const PAUSE = 180;   // ms of quiet after which a wheel movement counts as a new gesture
const COOLDOWN = 420; // ms before the next wheel gesture may move again

export function createSteps({ count, rest, end, position, move, aim, inner }) {
    let frame = 0;
    let goal = null;     // the stop being glided to; `count()` is the page under the journey
    let steppedAt = -1e9;

    /* ---- Moving ---- */
    function glide(y, to = null) {
        cancelAnimationFrame(frame);
        frame = 0;
        goal = to;
        const from = scrollY;
        if (calm || Math.abs(y - from) < 2) {
            move(y);
            goal = null;
            return;
        }
        const started = performance.now();
        const run = (now) => {
            const k = Math.min(Math.max((now - started) / GLIDE, 0), 1);
            const eased = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
            move(from + (y - from) * eased);
            if (k < 1) frame = requestAnimationFrame(run);
            else { frame = 0; goal = null; }
        };
        frame = requestAnimationFrame(run);
    }

    const goTo = (i) => glide(i >= count() ? end() : rest(i), i);

    /* The last point is leaving the screen and the ordinary page is arriving. */
    const leaving = () => scrollY > end() - innerHeight * 0.55;

    function step(dir) {
        steppedAt = performance.now();
        /* A point that has parts of its own takes the gesture first. */
        if (goal === null && inner?.(dir)) return;
        let to;
        if (goal !== null) to = goal + dir;
        else if (leaving()) to = dir > 0 ? count() : count() - 1;
        else to = dir > 0 ? Math.floor(position() + 0.01) + 1 : Math.ceil(position() - 0.01) - 1;
        goTo(Math.min(Math.max(to, 0), count()));
    }

    /* Is this movement ours, or does the page scroll by itself? */
    function ours(delta) {
        if (frame) return true;
        if (scrollY < end() - 2) return true;
        return delta < 0 && aim() + delta <= end() + 2; // on the way back up into the journey
    }

    /* A screen with its own scroll bar keeps the gesture until it reaches its edge. */
    function scrollsItself(node, dir) {
        for (let el = node; el instanceof Element && el !== document.body; el = el.parentElement) {
            if (el.scrollHeight - el.clientHeight < 2 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
            if (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
        }
        return false;
    }

    /* ---- Mouse wheel and trackpad ----
       A trackpad keeps sending smaller and smaller events after the fingers leave. That whole tail is one gesture. */
    let lastAt = 0;
    let lastDir = 0;
    let ready = false; // this gesture has not moved anything yet
    let used = false;  // this gesture has moved one point: swallow the rest of it
    let sum = 0;
    let rising = 0;
    let recent = [];

    addEventListener('wheel', (e) => {
        if (e.ctrlKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
        const size = Math.abs(delta);
        const dir = Math.sign(delta);
        const now = performance.now();
        if (size < 2) {
            /* The last crawl of a coasting trackpad: not a gesture, but the one before it is not over. */
            if (now - lastAt <= PAUSE) lastAt = now;
            if (used || ours(delta)) e.preventDefault();
            return;
        }

        const fresh = now - lastAt > PAUSE || dir !== lastDir;
        lastAt = now;
        lastDir = dir;
        if (fresh) {
            ready = true;
            used = false;
            sum = 0;
            rising = 0;
            recent = [];
        } else if (!ready) {
            /* A second swipe made while the first is still coasting: the events grow again. */
            const average = recent.reduce((a, b) => a + b, 0) / (recent.length || 1);
            rising = size > average * 1.6 + 8 ? rising + 1 : 0;
            if (rising >= 2 && now - steppedAt > COOLDOWN) {
                ready = true;
                used = false;
                sum = 0;
                rising = 0;
            }
        }
        recent.push(size);
        if (recent.length > 5) recent.shift();

        if (used) return e.preventDefault();
        if (scrollsItself(e.target, dir)) { ready = false; return; }
        if (!ours(delta)) return;
        e.preventDefault();
        if (!ready) return;
        sum += size;
        if (sum < 4 || now - steppedAt < COOLDOWN) return;
        ready = false;
        used = true;
        step(dir);
    }, { capture: true, passive: false });

    /* ---- Finger ---- */
    let touch = null;
    let touching = false;

    addEventListener('touchstart', (e) => {
        touching = true;
        const zoomed = (window.visualViewport?.scale ?? 1) > 1.01;
        /* A slider needs no rule of its own: a sideways drag is left to it, an up or down swipe moves the page on. */
        touch = e.touches.length === 1 && !zoomed
            ? { x: e.touches[0].clientX, y: e.touches[0].clientY, mine: null, done: false }
            : null;
    }, { capture: true, passive: true });

    addEventListener('touchmove', (e) => {
        if (!touch || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - touch.x;
        const dy = touch.y - e.touches[0].clientY; // positive: towards the next point
        if (touch.mine === null) {
            if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
            touch.mine = e.cancelable && Math.abs(dy) >= Math.abs(dx)
                && !scrollsItself(e.target, Math.sign(dy)) && ours(Math.sign(dy) * 8);
        }
        if (!touch.mine) return;
        if (e.cancelable) e.preventDefault();
        if (!touch.done && Math.abs(dy) > 24) {
            touch.done = true;
            step(Math.sign(dy));
        }
    }, { capture: true, passive: false });

    const lift = (e) => {
        touching = e.touches.length > 0;
        if (!touching) { touch = null; later(); }
    };
    addEventListener('touchend', lift, { capture: true, passive: true });
    addEventListener('touchcancel', lift, { capture: true, passive: true });

    /* ---- Keyboard ---- */
    addEventListener('keydown', (e) => {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
        const on = e.target instanceof Element ? e.target : document.body;
        if (on.closest('input, textarea, select, [contenteditable]')) return; // the field or slider uses these keys
        if (e.key === 'Home' && scrollY < end()) {
            e.preventDefault();
            return goTo(0);
        }
        const dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
        if (!dir || (e.key === ' ' && on.closest('button, a, summary, [role]'))) return;
        if (!ours(dir * (e.key.startsWith('Arrow') ? 40 : innerHeight))) return;
        e.preventDefault();
        if (e.repeat && performance.now() - steppedAt < GLIDE) return;
        step(dir);
    });

    /* ---- Anything else that leaves the page between two points (scroll bar, coasting from below) ---- */
    let lastY = scrollY;
    let idle = 0;

    function settle() {
        if (frame || touching || document.activeElement?.matches('input, textarea')) return;
        if (scrollY >= end() - 2) return;
        if (leaving()) return goTo(scrollY > end() - innerHeight * 0.3 ? count() : count() - 1);
        const u = position();
        if (Math.abs(u - Math.round(u)) > 0.04) goTo(Math.round(u));
    }
    function later() {
        clearTimeout(idle);
        idle = setTimeout(settle, 260);
    }

    addEventListener('scroll', () => {
        const y = scrollY;
        const bottom = end() - 2;
        /* Scrolling up from below stops at the last point; a long jump (a link, the status bar) is left alone. */
        if (!frame && lastY >= bottom && y < bottom && lastY - y < innerHeight * 0.6) goTo(count() - 1);
        lastY = y;
        later();
    }, { passive: true });

    return {
        goTo,
        glide: (y) => glide(y),
    };
}
