// Scrolling moves through the day: the camera travels, stops, and only then the words point at something.
import { $, $$, calm, state, derived } from './state.js';
import { initScreens } from './screens.js';
import { createSteps } from './steps.js';

const DEVICE = {
    site: 'phone', time: 'phone', booked: 'phone',
    calendar: 'desk', confirm: 'desk', unlock: 'app', next: 'app', done: 'app', total: 'pos', invoice: 'pos', perms: 'owner',
};
/* Here the device sits to one side, so the shop behind it stays visible. */
const SIDE = new Set(['done', 'total', 'invoice']);
/* The label goes to the right here, so it does not cover what you are reading about. */
const LABEL_RIGHT = new Set(['book', 'walkin', 'payday']);
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const narrow = () => innerWidth < 900 && innerHeight >= innerWidth;

export function createStory({ move, aim }) {
    const journey = $('[data-journey]');
    const stops = journey ? $$('[data-stop]', journey) : [];
    if (!stops.length) return null;

    const keys = stops.map((s) => s.dataset.stop);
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
    let holds = [];
    let end = 0;
    let u = 0;
    let active = -1;
    let deviceAt = 0;
    let box = null;      // where the label sits, fixed while you read it
    let pointed = null;  // the element on a screen that the label talks about

    const screens = initScreens(stage, { goTo });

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

    /* ---- The device on screen ---- */
    const currentDevice = () => devices.find((d) => d.classList.contains('on'));

    function layout() {
        const d = currentDevice();
        if (!d) return;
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

    /* The screen grows out of the thing in the shop that it belongs to. */
    function zoomIn(d) {
        const station = world?.stop(active);
        if (calm || !station?.anchor) return;
        const from = world.project(station.anchor);
        const x = parseFloat(d.style.left) + parseFloat(d.style.width) / 2;
        const y = parseFloat(d.style.top) + parseFloat(d.style.height) / 2;
        d.animate([
            { translate: `${from.x - x}px ${from.y - y}px`, scale: 0.08, opacity: 0 },
            { translate: '0px 0px', scale: d.style.getPropertyValue('--fit'), opacity: 1 },
        ], { duration: 720, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
    }

    function setDevice(name, key) {
        let entering = null;
        devices.forEach((d) => {
            const on = d.dataset.device === name;
            if (on && !d.classList.contains('on')) entering = d;
            d.classList.toggle('on', on);
            d.inert = !on;
        });
        stage.classList.toggle('on', Boolean(name));
        stage.classList.toggle('side', SIDE.has(key));
        root.classList.toggle('staged', Boolean(name));
        layout();
        if (entering) {
            deviceAt = performance.now();
            zoomIn(entering);
        }
        world?.setThrottle(name && narrow() ? 2 : 1);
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
        const phoneRect = before === 'booked' ? currentDevice()?.getBoundingClientRect() : null;
        stops[active]?.classList.remove('on', 'show');
        active = i;
        const key = keys[i];
        const stop = stops[i];
        stop.classList.add('on');
        root.dataset.at = key;
        root.dataset.part = stop.dataset.part;
        box = null;
        point(null);
        hideMarks();
        screens.enter(key);
        setDevice(DEVICE[key], key);
        links.forEach((a) => (a.dataset.parts.split(' ').includes(stop.dataset.part) ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
        if (key === 'calendar' && phoneRect) deliver({ x: phoneRect.left + phoneRect.width / 2, y: phoneRect.top + phoneRect.height / 2 });
        setTimeout(frame, 600);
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
        if (key === 'turn' || key === 'close' || key === 'math') return;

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

    /* Show the label only once the page and the camera have both come to rest. */
    function frame() {
        const stop = stops[active];
        if (!stop) return;
        const key = keys[active];
        const resting = Math.abs(u - active) < 0.06;
        const settled = !world || calm || Math.abs(world.at - active) < 0.14;
        const ready = !DEVICE[key] || performance.now() - deviceAt > 560;
        const show = !root.classList.contains('past-journey') && resting && settled && ready;
        if (stop.classList.contains('show') !== show) stop.classList.toggle('show', show);
        if (!show) {
            box = null;
            hideMarks();
            return;
        }
        place(stop, key);
    }

    function onScroll() {
        u = positionAt(scrollY);
        const i = Math.round(u);
        if (i !== active) setActive(i);
        const past = scrollY > end - innerHeight * 0.55;
        root.classList.toggle('past-journey', past);
        if (scrollY > end) world?.pause();
        else world?.resume();
        world?.to(u);
        frame();
    }

    /* ---- Moving through the story ---- */
    const steps = createSteps({
        count: stops.length,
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

    function goTo(key) {
        const i = keys.indexOf(key);
        if (i < 0) return;
        travel(rest(i));
    }

    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]');
        const id = link?.getAttribute('href').slice(1);
        const target = id && document.getElementById(id);
        if (!target || id === 'main') return;
        e.preventDefault();
        if (target.dataset.stop) goTo(target.dataset.stop);
        else travel(target.getBoundingClientRect().top + scrollY);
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
        /* A turned phone or a resized window keeps the point you were on. */
        const keep = document.body.classList.contains('past-journey') ? -1 : active;
        measure();
        if (keep >= 0) move(rest(keep));
        layout();
        box = null;
        onScroll();
    });

    measure();
    onScroll();
    document.fonts.ready.then(() => { measure(); layout(); box = null; onScroll(); });

    return {
        keys,
        frame,
        attach(next) {
            world = next;
            measure();
            world.to(positionAt(scrollY), { jump: true });
            onScroll();
        },
    };
}
