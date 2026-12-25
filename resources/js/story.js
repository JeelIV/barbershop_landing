// Scrolling moves through the day: the camera travels, stops, and only then the words point at something.
import { $, $$, calm, state, derived } from './state.js';
import { initScreens } from './screens.js';
import { createSteps } from './steps.js';

const DEVICE = {
    site: 'phone', time: 'phone', booked: 'phone',
    calendar: 'desk', confirm: 'desk', unlock: 'app', next: 'app', done: 'app', total: 'pos', invoice: 'pos', money: 'owner', perms: 'owner',
};
/* Here the device sits to one side, so the shop behind it stays visible. */
const SIDE = new Set(['done', 'total', 'invoice']);
/* The label goes to the right here, so it does not cover what you are reading about. */
const LABEL_RIGHT = new Set(['book', 'walkin', 'payday']);
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const narrow = () => innerWidth < 900 && innerHeight >= innerWidth;

export function createStory({ move, aim }) {
    const journey = $('[data-journey]');
    let stops = journey ? $$('[data-stop]', journey) : [];
    if (!stops.length) return null;

    let keys = stops.map((s) => s.dataset.stop);
    const stage = $('[data-stage]');
    const devices = $$('[data-device]', stage);
    const leader = $('[data-leader]');
    const [line, halo, dot] = [$('path', leader), $('.halo', leader), $('.dot', leader)];
    const light = $('[data-spot-light]');
    const pins = $$('[data-pins] li');
    const links = $$('[data-jumpbar] a');
    const curtain = $('[data-curtain]');
    const root = document.body;

    let world = null;
    let film = null;     // plays some stops like a video
    let leaving = null;  // the point being cut to while a film fades out
    let pinned = null;   // the camera waits on this point until the page has arrived
    let heading = 1;     // ... and which way the page was going
    let origin = 0;      // ... and the point it was leaving, in case it turns back
    let upwards = false; // the current point was reached by going back to it
    let jumping = false; // the current point was asked for by name
    let holds = [];
    let end = 0;
    let u = 0;
    let active = -1;
    let deviceAt = 0;
    let box = null;      // where the label sits, fixed while you read it
    let pointed = null;  // the element on a screen that the label talks about

    const screens = initScreens(stage, { goTo });
    const filmLayer = $('[data-film]');
    const inside = new Map(); // points that are now a part of a film: where to find each one
    let tale = [];            // the stops of the whole story ...
    let folded = false;       // ... which are left out of the page until somebody asks for them
    let arrive = {};          // where the camera waits for a film that opens somewhere else
    let wanted = null;        // the part of the story that a link from outside pointed at
    let shown = null;         // what the film has on a screen, if it has one up
    let shownOn = null;       // ... and which screen

    /* ---- Where each stop begins and ends on the page ---- */
    function measure() {
        const top = journey.getBoundingClientRect().top + scrollY;
        holds = stops.map((el, i) => {
            const from = i === 0 ? 0 : top + el.offsetTop;
            return { from, to: top + el.offsetTop + el.offsetHeight - Math.min(innerHeight * 0.35, el.offsetHeight * 0.42) };
        });
        end = top + journey.offsetHeight;
    }

    /* Where the page stands when it rests on a point. */
    const rest = (i) => (i === 0 ? 0 : holds[i].from + (holds[i].to - holds[i].from) * 0.35);

    function positionAt(y) {
        const i = holds.findIndex((h) => y <= h.to);
        if (i < 0) return holds.length - 1;
        if (i === 0 || y >= holds[i].from) return i;
        return i - 1 + (y - holds[i - 1].to) / (holds[i].from - holds[i - 1].to);
    }

    /* On an upright phone the first screen is words, a window on the shop, and a card with the buttons.
       The camera and the trailer keep to the window, whatever the length of the words. */
    function openWindow() {
        const note = $('.stop-open .note', journey);
        if (!note) return;
        if (!narrow()) return world?.setWindow(null);
        const top = Math.max(...$$('h1, .lede', note).map((el) => el.getBoundingClientRect().bottom));
        const foot = ($('.namer', note) ?? $('.actions', note)).getBoundingClientRect().top - 12;
        root.style.setProperty('--win-top', `${Math.round(top)}px`);
        root.style.setProperty('--win-foot', `${Math.round(foot)}px`);
        world?.setWindow((top + foot) / 2);
    }

    /* ---- The device on screen ---- */
    const currentDevice = () => devices.find((d) => d.classList.contains('on'));

    function layout() {
        const d = currentDevice();
        if (!d) return;
        if (shown) return filmLayout(d);
        if (narrow()) return sheet(d);
        const key = keys[active];
        const vw = innerWidth;
        const vh = innerHeight;
        const short = vh < 560;
        const phone = d.classList.contains('handset');
        const notes = stops.filter((s) => DEVICE[s.dataset.stop] === d.dataset.device).map((s) => $('.note', s));
        const noteW = Math.max(...notes.map((n) => n.offsetWidth));

        const top = short ? 58 : 88;
        const room = vh - top - (short ? 10 : 88);
        const h = phone ? (short ? 450 : 648) : 500;
        const w = phone ? (short ? 340 : 318) : clamp(vw * 0.48, 540, 700);
        const fit = Math.min(1, room / h, (vw - noteW - 100) / w);

        let cx = SIDE.has(key) ? vw - (w * fit) / 2 - Math.max(vw * 0.045, 20) : vw * 0.62;
        cx = clamp(cx, noteW + 84 + (w * fit) / 2, vw - (w * fit) / 2 - 12);
        Object.assign(d.style, { width: `${w}px`, height: `${h}px`, left: `${cx - w / 2}px`, top: `${top + room / 2 - h / 2}px` });
        d.style.setProperty('--fit', fit);
    }

    /* Phone: the screen sits under the words as one sheet, only as tall as what it shows, so the shop stays in view. */
    function sheet(d) {
        const vw = innerWidth;
        const vh = innerHeight;
        const width = Math.min(vw, 560);
        const note = $('.note', stops[active]);
        Object.assign(d.style, { width: `${width}px`, height: 'auto' });
        /* Always leave a window on the shop above the words. */
        const room = vh - (vh < 740 ? 72 : 118) - Math.max(vh * 0.15, 90) - note.offsetHeight;
        const fit = Math.min(1, room / d.offsetHeight);
        const w = width / fit; // laid out wider before it is scaled, so it still fills the width
        d.style.width = `${w}px`;
        const h = d.offsetHeight;
        Object.assign(d.style, { height: `${h}px`, left: `${(vw - w) / 2}px`, top: `${vh - (h * (1 + fit)) / 2}px` });
        d.style.setProperty('--fit', fit);
        root.style.setProperty('--sheet', `${Math.floor(h * fit)}px`);
    }

    /* The trailer's screens take the side of the first screen that the headline and the buttons leave free. */
    function trailerLayout(d) {
        const vw = innerWidth;
        const vh = innerHeight;
        const pane = !d.classList.contains('handset');
        const note = $('.note', stops[active]);
        const under = (sel) => { const r = $(sel, note)?.getBoundingClientRect(); return r?.height ? r.bottom : 0; };
        const caption = $('.trailer-words', filmLayer)?.getBoundingClientRect();
        const upright = narrow();
        const left = upright ? 12 : Math.max(vw * 0.5, ...['h1', '.lede', ...(vh < 560 ? [] : ['.actions'])].map((sel) => $(sel, note)?.getBoundingClientRect().right ?? 0)) + 20;
        const top = upright ? Math.max(under('h1'), under('.lede')) + (vh < 740 ? 10 : 22) : vh < 560 ? 10 : 84;
        const room = { w: vw - left - 12, h: (caption?.top || vh * 0.8) - (vh < 740 ? 6 : 10) - top };
        const w = pane ? (upright ? Math.min(vw - 24, 440) : 600) : 330;
        Object.assign(d.style, { width: `${w}px`, height: upright ? 'auto' : `${pane ? 470 : 600}px` });
        const h = d.offsetHeight;
        const fit = Math.min(1.3, room.w / w, room.h / h);
        /* A phone stands to the right of its room, so that the barber at work beside it stays in the picture. */
        const x = left + (pane || upright ? room.w / 2 : Math.min(room.w * 0.7, room.w - (w * fit) / 2 - 24));
        Object.assign(d.style, { height: `${h}px`, left: `${x - w / 2}px`, top: `${top + (room.h - h) / 2}px` });
        d.style.setProperty('--fit', fit);
    }

    /* While a video has a screen up: beside the words, or above them on an upright phone. */
    function filmLayout(d) {
        if (keys[active] === 'open') return trailerLayout(d);
        const vw = innerWidth;
        const vh = innerHeight;
        const pane = !d.classList.contains('handset');
        if (!narrow()) {
            const short = vh < 560;
            const w = pane ? clamp(vw * 0.48, 540, 700) : short ? 340 : 318;
            const h = pane ? (short ? 420 : 500) : short ? 450 : 648;
            const top = short ? 8 : 128; // under the bar with the parts
            const room = vh - top - (short ? 8 : vh < 760 ? 16 : 88); // a low window gives up the menu below
            /* A wide screen may take everything the words leave free; a phone never needs that much. */
            const words = short ? vw * 0.46 : vw * 0.055 + Math.min(vw * 0.38, 560);
            const fit = Math.min(1, room / h, (pane ? vw - words - 32 : vw * 0.4) / w);
            const cx = Math.min(vw * (pane ? 0.72 : short ? 0.68 : 0.69), vw - (w * fit) / 2 - 16);
            Object.assign(d.style, { width: `${w}px`, height: `${h}px`, left: `${cx - w / 2}px`, top: `${top + room / 2 - h / 2}px` });
            d.style.setProperty('--fit', fit);
            return;
        }
        const width = Math.min(vw - (pane ? 20 : 28), pane ? 440 : 360);
        Object.assign(d.style, { width: `${width}px`, height: 'auto' });
        const cap = $('.beat.on :is(.cap, .cine.aside)', filmLayer);
        const back = $('[data-film-back]');
        const top = back && !back.hidden ? 132 : vh < 700 ? 74 : 86;
        const room = (cap ? cap.getBoundingClientRect().top : vh * 0.66) - 8 - top;
        const h = d.offsetHeight;
        const fit = Math.min((vw - 20) / width, 1.45, room / h); // on a tablet it may be drawn larger
        Object.assign(d.style, { height: `${h}px`, left: `${(vw - width) / 2}px`, top: `${top + (room - h) / 2}px` });
        d.style.setProperty('--fit', fit);
    }

    /* The screens as a film drives them: the customer's phone unless it names another. null: no screen just now. */
    const filmPhone = {
        screen(state) {
            if (!state || leaving !== null || !film?.playing(keys[active])) return letGo();
            const name = state.device ?? 'phone';
            const first = shownOn !== name;
            /* Anything that changes how tall the screen is. */
            const signature = [name, state.name, state.view, state.taken === 'gone', state.sent, state.made, state.pop, state.locked, state.phone].join();
            const moved = shown !== signature;
            shown = signature;
            screens.film(name, state);
            if (first) {
                shownOn = name;
                stage.classList.add('filming');
                root.classList.add('phoned');
                root.classList.toggle('paned', name === 'desk' || name === 'pos' || name === 'owner'); // a wide screen
                setDevice(name, undefined, state.from);
            } else if (moved) layout();
        },
        /* The visitor has tapped it. */
        take() {
            if (!shown) return;
            film.hold();
            screens.release();
            layout();
        },
    };

    function letGo() {
        if (!shown) return;
        shown = shownOn = null;
        screens.release();
        stage.classList.remove('filming');
        root.classList.remove('phoned', 'paned');
        /* A point that is a film shows no screen of its own. */
        const key = keys[active];
        setDevice(film?.has(key) ? null : DEVICE[key], key);
    }

    /* The screen grows out of the thing in the shop that it belongs to. */
    function zoomIn(d, anchor = world?.stop(active)?.anchor) {
        if (calm || !world || !anchor) return;
        const from = world.project(anchor);
        const x = parseFloat(d.style.left) + parseFloat(d.style.width) / 2;
        const y = parseFloat(d.style.top) + parseFloat(d.style.height) / 2;
        d.animate([
            { translate: `${from.x - x}px ${from.y - y}px`, scale: 0.08, opacity: 0 },
            { translate: '0px 0px', scale: d.style.getPropertyValue('--fit'), opacity: 1 },
        ], { duration: 720, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
    }

    function setDevice(name, key, anchor) {
        let entering = null;
        devices.forEach((d) => {
            const on = d.dataset.device === name;
            if (on && !d.classList.contains('on')) entering = d;
            d.classList.toggle('on', on);
            d.inert = !on;
        });
        stage.classList.toggle('on', Boolean(name));
        stage.classList.toggle('side', SIDE.has(key));
        root.classList.toggle('staged', Boolean(name) && !shown);
        layout();
        if (entering) {
            deviceAt = performance.now();
            zoomIn(entering, anchor);
        }
        /* A video draws every frame; a screen over a still shop can draw half as often. */
        world?.setThrottle(name && !shown && narrow() ? 2 : 1);
    }

    /* The booking leaves the customer's phone and lands on the shop's calendar. */
    function deliver(from) {
        if (calm || !from) return;
        const chip = document.createElement('div');
        chip.className = 'flying-ticket';
        chip.textContent = `${state.client} · ${state.service} · $${derived().subtotal}`;
        root.append(chip);
        setTimeout(() => {
            const to = $('[data-mine]', stage).getBoundingClientRect();
            chip.animate([
                { left: `${from.x}px`, top: `${from.y}px`, scale: 1.2, rotate: '0deg', opacity: 1 },
                { left: `${(from.x + to.left) / 2}px`, top: `${Math.min(from.y, to.top) - 90}px`, scale: 1.1, rotate: '-7deg', opacity: 1, offset: 0.5 },
                { left: `${to.left + to.width / 2}px`, top: `${to.top + to.height / 2}px`, scale: 0.7, rotate: '0deg', opacity: 0.2 },
            ], { duration: 900, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' }).onfinish = () => chip.remove();
        }, 80);
    }

    function setActive(i) {
        const before = keys[active];
        const jumped = jumping;
        /* The booking was made on the phone just left, or in the video that ends with it. */
        const phoneRect = before === 'booked' ? currentDevice()?.getBoundingClientRect() : null;
        const sent = before !== undefined && before === inside.get('booked')?.stop;
        stops[active]?.classList.remove('on', 'show');
        upwards = !jumping && active === i + 1;
        jumping = false;
        active = i;
        const key = keys[i];
        const stop = stops[i];
        stop.classList.add('on');
        root.dataset.at = key;
        root.dataset.part = stop.dataset.part;
        box = null;
        point(null);
        hideMarks();
        const filmed = Boolean(film?.has(key));
        if (!filmed) screens.enter(key);
        setDevice(filmed ? null : DEVICE[key], key);
        links.forEach((a) => (a.dataset.parts.split(' ').includes(stop.dataset.part) ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
        if (!filmed && key === 'calendar' && phoneRect) deliver({ x: phoneRect.left + phoneRect.width / 2, y: phoneRect.top + phoneRect.height / 2 });
        else if (!filmed && key === 'calendar' && sent) deliver({ x: innerWidth * (narrow() ? 0.5 : 0.62), y: innerHeight * 0.45 });
        film?.at(key);
        setTimeout(frame, 600);
        /* Back at the choice of problems by a link: the story is an extra again. */
        if (jumped && !folded && keys.includes('pick') && i < keys.indexOf(tale[0]?.dataset.stop)) fold(true);
    }

    /* ---- The label and its line ---- */
    function point(el) {
        if (pointed === el) return;
        pointed?.classList.remove('pointed');
        pointed = el;
        pointed?.classList.add('pointed');
    }

    function hideMarks() {
        leader.classList.remove('on');
        light.classList.remove('on');
        pins.forEach((p) => p.classList.remove('on'));
    }

    function targetFor(key) {
        if (DEVICE[key]) {
            const el = $$(`[data-at="${key}"]`, stage).find((e) => e.getClientRects().length && e.checkVisibility?.({ visibilityProperty: true }) !== false);
            point(el || null);
            return el ? { rect: el.getBoundingClientRect() } : null;
        }
        const station = world?.stop(active);
        if (!station?.anchor) return null;
        const p = world.project(station.anchor);
        return p.behind ? null : { x: p.x, y: p.y, r: station.r ? world.span(station.anchor, station.r) : 0 };
    }

    /* Beside the object, never on top of it. */
    function seat(note, target, preferRight) {
        const w = note.offsetWidth;
        const h = note.offsetHeight;
        const vw = innerWidth;
        const vh = innerHeight;
        const low = vh - h - (vh < 560 ? 12 : 92);
        const high = vh < 560 ? 58 : 92;
        let left = vw * 0.06;
        let top = vh * 0.3;

        if (target?.rect) {
            left = clamp(currentDevice().getBoundingClientRect().left - w - 64, 20, vw - w - 20);
            top = clamp(target.rect.top + target.rect.height / 2 - h / 2, high, low);
        } else if (target) {
            const gap = Math.max(vw * (preferRight ? 0.15 : 0.07), 60);
            left = clamp(!preferRight && target.x > vw * 0.5 ? target.x - gap - w : target.x + gap, 20, vw - w - 20);
            top = clamp(target.y - h - Math.max(vh * 0.07, 36), high, low);
            const covers = target.x > left - 30 && target.x < left + w + 30 && target.y > top - 30 && target.y < top + h + 30;
            if (covers) top = clamp(target.y + 70, high, low);
        }
        note.style.translate = `${Math.round(left)}px ${Math.round(top)}px`;
        return { left, top, right: left + w, bottom: top + h };
    }

    function mark(path, x, y) {
        line.setAttribute('d', path);
        [halo, dot].forEach((c) => { c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); });
        leader.classList.add('on');
    }

    /* On a phone the line runs from the sheet up into the shop: to the person or screen this belongs to. */
    function pointUp(from) {
        light.classList.remove('on');
        const station = world?.stop(active);
        const p = station?.anchor && world.project(station.anchor);
        const inView = p && !p.behind && p.x > 16 && p.x < innerWidth - 16 && p.y > 120 && p.y < from.top - 24;
        if (!inView) return leader.classList.remove('on');
        draw(from, p.x, p.y);
    }

    function draw(from, x, y) {
        const x1 = clamp(x, from.left + 18, from.right - 18);
        const y1 = clamp(y, from.top + 18, from.bottom - 18);
        const sx = x < from.left ? from.left : x > from.right ? from.right : x1;
        const sy = y < from.top ? from.top : y > from.bottom ? from.bottom : y1;
        mark(`M${sx.toFixed(1)} ${sy.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`, x, y);
    }

    function place(stop, key) {
        const note = $('.note', stop);

        if (key === 'open') {
            const from = $('[data-pointer]', note)?.getBoundingClientRect();
            const sign = targetFor(key);
            if (from && sign && !narrow() && innerHeight >= 560) draw(from, sign.x, sign.y);
            else hideMarks();
            return;
        }
        if (key === 'rules') {
            pins.forEach((pin, i) => {
                if (!world) return;
                const p = world.project(pin.dataset.point.split(',').map(Number));
                const half = pin.offsetWidth / 2 + 6;
                pin.style.translate = `${Math.round(clamp(p.x, half, innerWidth - half))}px ${Math.round(clamp(p.y, 130, innerHeight - 170))}px`;
                pin.style.transitionDelay = `${i * 90}ms`;
                pin.classList.add('on');
            });
            return;
        }
        if (['pick', 'turn', 'close', 'math'].includes(key)) return hideMarks();

        const target = targetFor(key);
        if (narrow()) {
            note.style.translate = '';
            box = note.getBoundingClientRect();
            if (DEVICE[key]) return pointUp(box);
        } else if (!box) {
            box = seat(note, target, LABEL_RIGHT.has(key));
        }
        if (!target) return hideMarks();

        let { x, y } = target;
        if (target.rect) {
            x = clamp((box.left + box.right) / 2, target.rect.left + 6, target.rect.right - 6);
            y = clamp((box.top + box.bottom) / 2, target.rect.top + 6, target.rect.bottom - 6);
        }
        draw(box, x, y);
        light.classList.toggle('on', Boolean(target.r));
        if (target.r) {
            light.style.setProperty('--x', `${Math.round(x / 4) * 4}px`);
            light.style.setProperty('--y', `${Math.round(y / 4) * 4}px`);
            light.style.setProperty('--r', `${Math.round(Math.max(target.r, 54) / 4) * 4}px`);
        }
    }

    /* A film is left through black, so the camera never drags through a wall on its way to the next point. */
    function cutAway(to) {
        leaving = to;
        origin = active;
        heading = Math.sign(to - active) || 1;
        const dark = curtain.classList.contains('on');
        curtain.classList.add('on');
        setTimeout(() => {
            film.stop({ cut: true });
            pinned = leaving;
            world?.to(pinned, { jump: true });
            leaving = null;
            onScroll();
            setTimeout(() => curtain.classList.remove('on'), 140);
        }, dark ? 0 : 210);
    }

    /* Show the label only once the page and the camera have both come to rest. */
    function frame() {
        const stop = stops[active];
        if (!stop || leaving !== null) return;
        const key = keys[active];
        const resting = Math.abs(u - active) < 0.06;
        const settled = !world || calm || Math.abs(world.at - active) < 0.14;
        /* A film brings its screens up when it likes: that says nothing about having arrived. */
        const ready = film?.has(key) || !DEVICE[key] || performance.now() - deviceAt > 560;
        const show = !root.classList.contains('past-journey') && resting && settled && ready;
        if (stop.classList.contains('show') !== show) stop.classList.toggle('show', show);
        if (film?.has(key)) {
            stop.classList.add('filmed');
            if (show) film.play(key, { back: upwards });
            else if (root.classList.contains('past-journey')) {
                film.stop();
                upwards = true; // from down there the only way back is up: the last part, complete
            }
            if (film.playing(key)) {
                box = null;
                hideMarks();
                film.sync();
                return;
            }
        } else if (film?.playing(key) && !root.classList.contains('past-journey')) {
            /* The trailer or a clip, on a point with words of its own. */
            box = null;
            hideMarks();
            film.sync();
            return;
        } else film?.stop();
        if (!show) {
            box = null;
            hideMarks();
            return;
        }
        place(stop, key);
    }

    function onScroll() {
        u = positionAt(scrollY);
        const past = scrollY > end - innerHeight * 0.55;
        /* A small nudge of the page does not end a film; leaving the point does. */
        if (leaving === null && !past && film?.playing(keys[active]) && Math.abs(u - active) > 0.25) {
            cutAway(Math.abs(u - active) > 1.1 ? Math.round(u) : clamp(active + Math.sign(u - active), 0, stops.length - 1));
        }
        const i = Math.round(u);
        if (i !== active) setActive(i);
        root.classList.toggle('past-journey', past);
        if (scrollY > end) world?.pause();
        else world?.resume();
        /* Let go once the page is there, has gone on past it, turned back, or is far off: never leave the camera behind. */
        if (pinned !== null && (Math.abs(u - pinned) < 0.05 || Math.abs(u - origin) < 0.05 || (u - pinned) * heading > 0.05 || Math.abs(u - pinned) > 1.1)) pinned = null;
        if (leaving === null) world?.to(pinned ?? u);
        frame();
    }

    /* ---- Moving through the story ---- */
    const steps = createSteps({
        count: () => stops.length,
        rest,
        end: () => end,
        position: () => positionAt(scrollY),
        move,
        aim,
    });

    /* A near point is glided to; a far one is reached behind a short curtain. */
    function travel(y) {
        const far = Math.abs(y - scrollY) > innerHeight * 1.6;
        if (!far || calm) return steps.glide(y);
        curtain.classList.add('on');
        setTimeout(() => {
            move(y);
            requestAnimationFrame(() => {
                onScroll();
                world?.to(u, { jump: true });
                setTimeout(() => curtain.classList.remove('on'), 120);
            });
        }, 220);
    }

    /* The points that are on the page now, in order. */
    function gather() {
        stops = $$('[data-stop]', journey).filter((s) => !s.hidden);
        stops.forEach((s, i) => s.classList.toggle('last', i === stops.length - 1)); // the last one needs room to rest before the page goes on
        keys = stops.map((s) => s.dataset.stop);
        measure();
        world?.setStops(keys, arrive);
    }

    /* Changes the journey without moving what somebody further down is reading. */
    function keepBelow(change) {
        const below = root.classList.contains('past-journey') && $('[data-after]');
        const top = below && below.getBoundingClientRect().top;
        change();
        if (below) requestAnimationFrame(() => scrollBy({ top: below.getBoundingClientRect().top - top, behavior: 'instant' }));
        return Boolean(below);
    }

    /* The whole story is for those who ask for it: otherwise the page goes on right after the choice of problems. */
    function fold(away) {
        folded = away;
        keepBelow(() => {
            tale.forEach((s) => { s.hidden = away; });
            gather();
        });
    }

    /* The words of a point, for the video that shows them. */
    function wordsOf(s) {
        return {
            key: s.dataset.stop,
            title: $('h2', s)?.textContent.trim() ?? '',
            name: s.dataset.name ?? '',
            body: $('.say', s)?.textContent.trim() ?? '',
            when: $('.when', s)?.textContent.trim() ?? '',
            tag: ($('.tag-text', s) ?? $('.tag-line', s))?.textContent.trim() ?? '',
            /* The fix of a problem, for its own short video: what it is, how it works, what the shop gets. */
            cure: s.dataset.cure ? Object.fromEntries(JSON.parse(s.dataset.cure).map((text, i) => [['name', 'title', 'tag'][i], text])) : null,
            fixes: s.dataset.fixes ?? '',
            /* Where a problem's answer is shown, if that point is on this page. */
            fix: stops.some((x) => x.dataset.stop === s.dataset.fix) ? s.dataset.fix : '',
            fixLabel: s.dataset.fixLabel ?? '',
            fine: $('.fine', s)?.textContent.trim() ?? '',
            cta: $('.btn-brass', s)?.textContent.trim() ?? '',
        };
    }

    /* Stops that are told as one film become one stop: one scroll, one video.
       Their words stay in the page, inside that stop, for screen readers and search engines. */
    function regroup(films) {
        const here = keys[active];
        const made = [];
        const parts = new Map(stops.map((s) => [s.dataset.stop, wordsOf(s)]));
        const past = keepBelow(() => {
            for (const { beats, next, then, cut, arrive: waits, story, front } of films) {
                const present = beats.map((k) => stops.find((s) => s.dataset.stop === k)).filter(Boolean);
                if (!present.length) continue;
                const [first, ...others] = present;
                const key = first.dataset.stop;
                present.forEach((s, chapter) => inside.set(s.dataset.stop, { stop: key, chapter }));
                made.push({
                    key, next, then, cut, story, front,
                    doors: present.map((s) => $('.doors', s)).find(Boolean),
                    beats: present.map((s) => parts.get(s.dataset.stop)),
                });
                if (waits) arrive[key] = waits;
                for (const other of others) {
                    first.append($('.note', other));
                    other.remove();
                }
                first.classList.add('filmed');
                if (!front) tale.push(first);
            }
            /* With problems to choose from, the page starts without the story. */
            folded = keys.includes('pick');
            tale.forEach((s) => { s.hidden = folded; });
            stops.forEach((s) => s.classList.remove('on', 'show'));
            active = -1;
            gather();
        });
        /* Whoever had already scrolled stays on the same part. A link to one part of the story opens it. */
        if (!past) {
            const part = inside.get(here);
            if (part && location.hash === `#stop-${here}`) wanted = here;
            const now = keys.indexOf(part && folded ? 'pick' : part?.stop ?? here);
            if (now > 0) move(rest(now));
        }
        return { films: made, parts };
    }

    /* moment: a product that is shown somewhere inside that part. */
    function goTo(key, moment) {
        const part = inside.get(key); // a point that is a part of a film is reached through that film
        if (part && folded) fold(false);
        const i = keys.indexOf(part ? part.stop : key);
        if (i < 0) return;
        /* A link to a part of a video plays it from there, even if it has been seen. */
        if (part) film?.ask(part.stop, part.chapter, moment);
        jumping = i !== active;
        upwards = false;
        /* Already standing on that film: only the part changes. */
        if (part && i === active && film?.playing(part.stop)) return;
        travel(rest(i));
    }

    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]');
        const id = link?.getAttribute('href').slice(1);
        if (!id || id === 'main') return;
        if (link.dataset.clip && film?.clip(link.dataset.clip, { mine: true })) return e.preventDefault(); // it plays right here
        const part = id.startsWith('stop-') ? id.slice(5) : '';
        const target = document.getElementById(id);
        if (!target && !inside.has(part)) return;
        e.preventDefault();
        if (inside.has(part)) goTo(part, link.dataset.moment);
        else if (target.dataset.stop) goTo(target.dataset.stop);
        else travel(target.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0));
    });
    /* Tapping a screen in the middle of a video stops the video: the screen is the visitor's. */
    devices.forEach((d) => {
        /* A click, not a touch or a focus: those come before the tap is over, and the screen must not move under the finger. */
        d.addEventListener('click', () => filmPhone.take(), true);
        d.addEventListener('focusin', (e) => { if (e.target.matches('input')) filmPhone.take(); });
    });
    /* Keyboard users who reach a hidden stop are taken to it. */
    journey.addEventListener('focusin', (e) => {
        const stop = e.target.closest('[data-stop]');
        if (stop && stop !== stops[active]) goTo(stop.dataset.stop);
    });

    let queued = false;
    addEventListener('scroll', () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; onScroll(); });
    }, { passive: true });

    let width = innerWidth;
    addEventListener('resize', () => {
        /* A phone keyboard only shrinks the height: leave the screen where the visitor is typing. */
        if (document.activeElement?.tagName === 'INPUT' && innerWidth === width) return;
        width = innerWidth;
        openWindow();
        /* A turned phone or a resized window keeps the point you were on. */
        const keep = document.body.classList.contains('past-journey') ? -1 : active;
        measure();
        if (keep >= 0) move(rest(keep));
        layout();
        box = null;
        onScroll();
    });

    measure();
    openWindow();
    onScroll();
    document.fonts.ready.then(() => { measure(); openWindow(); layout(); box = null; onScroll(); });

    return {
        phone: filmPhone,
        get keys() { return keys; },
        regroup,
        /** The shop has been drawn. Without motion that is once for each point: only now is the label's place known. */
        frame() { if (calm) box = null; frame(); },
        goTo,
        attachFilm(next) {
            film = next;
            if (film.has(keys[active])) setDevice(null, keys[active]); // its screen comes up when the film says
            frame();
            if (wanted) goTo(wanted);
        },
        attach(next) {
            world = next;
            openWindow();
            gather();
            world.to(positionAt(scrollY), { jump: true });
            onScroll();
        },
    };
}
