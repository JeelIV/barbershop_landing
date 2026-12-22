// What happens on the phone, calendar, checkout and permission screens: by itself, or when the visitor taps.
import { $, $$, state, render, onRender } from './state.js';

export function initScreens(stage, { goTo }) {
    const device = (name) => $(`[data-device="${name}"]`, stage);
    const phone = device('phone');
    const desk = device('desk');
    const app = device('app');
    const pos = device('pos');
    const owner = device('owner');

    let timers = [];
    let touched = false;
    /* A step the screen takes on its own, unless the visitor has started tapping. */
    const later = (ms, fn) => timers.push(setTimeout(() => { if (!touched) fn(); }, ms));
    stage.addEventListener('pointerdown', () => { touched = true; });
    stage.addEventListener('keydown', () => { touched = true; });

    const press = (buttons, isOn) => buttons.forEach((b) => b.setAttribute('aria-pressed', isOn(b)));
    const show = (root, attr, name) => $$(`[${attr}]`, root).forEach((v) => v.classList.toggle('on', v.getAttribute(attr) === name));

    /* ---- Availability and the calendar ---- */
    const cells = $$('[data-cell]', desk);
    const isBusy = (barber, time) => cells.some((c) => c.dataset.barber === barber && c.dataset.time === time && $('.block:not(.mine)', c));
    const mine = $('[data-mine]', desk);
    const cal = $('.cal', desk);
    const hint = $('[data-cal-hint]', desk);
    let confirmed = false;

    function setConfirmed(value) {
        confirmed = value;
        mine.classList.toggle('ok', value);
        $('[data-mine-status]', desk).textContent = value ? 'Confirmed' : 'Pending';
        const button = $('[data-confirm]', desk);
        button.textContent = value ? 'Confirmed' : 'Confirm';
        button.classList.toggle('done', value);
    }

    function picking(on) {
        cal.classList.toggle('picking', on);
        $$('[data-free]', cal).forEach((b) => { b.disabled = !on; });
        hint.textContent = on ? 'Tap an open time, in any chair.' : '';
    }

    $('[data-confirm]', desk).addEventListener('click', () => setConfirmed(!confirmed));
    $('[data-resched]', desk).addEventListener('click', () => picking(!cal.classList.contains('picking')));
    mine.addEventListener('click', () => picking(!cal.classList.contains('picking')));
    $$('[data-free]', desk).forEach((button) => button.addEventListener('click', () => {
        state.barber = button.parentElement.dataset.barber;
        state.time = button.parentElement.dataset.time;
        picking(false);
        render();
        hint.textContent = `Moved to ${state.time} with ${state.barber}.`;
    }));

    /* ---- Booking on the customer's phone ---- */
    const picks = $$('[data-pick]', phone);
    let picked = null;
    function pickBarber(name) {
        picked = name;
        state.barber = name === 'first' ? 'Sam' : name;
        if (isBusy(state.barber, state.time)) {
            state.time = $$('.slots [data-time]', phone).map((b) => b.dataset.time).find((t) => !isBusy(state.barber, t));
        }
        render();
    }
    function setSent(value) {
        $('[data-screen="booked"]', phone).classList.toggle('sent', value);
    }

    picks.forEach((b) => b.addEventListener('click', () => pickBarber(b.dataset.pick)));
    $$('[data-service]', phone).forEach((b) => b.addEventListener('click', () => {
        state.service = b.dataset.service;
        state.price = Number(b.dataset.price);
        render();
    }));
    $$('.slots [data-time]', phone).forEach((b) => b.addEventListener('click', () => {
        state.time = b.dataset.time;
        render();
    }));
    $$('[data-go]', phone).forEach((b) => b.addEventListener('click', () => goTo(b.dataset.go)));
    $('[data-client]', phone).addEventListener('input', (e) => {
        state.client = e.target.value.trim() || 'Jordan';
        render();
    });
    $('[data-submit]', phone).addEventListener('click', () => setSent(true));

    /* Fields fill in letter by letter, the way a person would type them. */
    function type() {
        $$('[data-type]', phone).forEach((field, row) => {
            const text = field.dataset.type;
            field.textContent = '\u00a0';
            [...text].forEach((_, i) => timers.push(setTimeout(() => { field.textContent = text.slice(0, i + 1); }, 250 + row * 520 + i * 26)));
        });
    }

    /* ---- The barber's app ---- */
    const lock = $('[data-lock]', app);
    const tabs = $$('[data-tab]', app);
    function view(name) {
        show(app, 'data-view', name);
        tabs.forEach((t) => t.setAttribute('aria-selected', t.dataset.tab === name || (name === 'detail' && t.dataset.tab === 'appointments')));
    }
    function setComplete(value) {
        const button = $('[data-complete]', app);
        button.textContent = value ? 'Completed' : 'Complete';
        button.classList.toggle('ok', value);
        $('[data-done-pill]', app).textContent = value ? 'Done' : 'Confirmed';
        $('[data-toast]', app).classList.toggle('on', value);
    }
    tabs.forEach((t) => t.addEventListener('click', () => view(t.dataset.tab)));
    $('[data-unlock]', app).addEventListener('click', () => { lock.classList.add('open'); view('home'); });
    $('[data-complete]', app).addEventListener('click', () => setComplete(true));

    /* ---- Checkout ---- */
    const receipt = $('.receipt', pos);
    const setReceipt = (value) => {
        receipt.classList.toggle('on', value);
        $('[data-create]', pos).textContent = value ? 'Invoice created' : 'Create invoice';
    };
    $$('[data-tip]', pos).forEach((b) => b.addEventListener('click', () => { state.tipPct = Number(b.dataset.tip); render(); }));
    $$('[data-method]', pos).forEach((b) => b.addEventListener('click', () => { state.method = b.dataset.method; render(); }));
    $('[data-pomade]', pos).addEventListener('click', () => { state.pomade = !state.pomade; render(); });
    $('[data-create]', pos).addEventListener('click', () => setReceipt(true));

    /* ---- Permissions ---- */
    const perm = $('[data-perm]', owner);
    function allow(value) {
        perm.setAttribute('aria-checked', value);
        $('[data-perm-item]', owner).classList.toggle('gone', !value);
    }
    perm.addEventListener('click', () => allow(perm.getAttribute('aria-checked') !== 'true'));

    onRender(() => {
        const cell = cells.find((c) => c.dataset.barber === state.barber && c.dataset.time === state.time);
        if (cell && mine.parentElement !== cell) cell.append(mine);
        $$('.slots [data-time]', phone).forEach((b) => {
            b.hidden = isBusy(state.barber, b.dataset.time);
            b.setAttribute('aria-pressed', b.dataset.time === state.time);
        });
        press($$('[data-service]', phone), (b) => b.dataset.service === state.service);
        press(picks, (b) => b.dataset.pick === (picked === 'first' ? 'first' : picked && state.barber));
        press($$('[data-tip]', pos), (b) => Number(b.dataset.tip) === state.tipPct);
        press($$('[data-method]', pos), (b) => b.dataset.method === state.method);
        press($$('[data-pomade]', pos), () => state.pomade);
        $$('[data-pomade-line]', pos).forEach((el) => { el.hidden = !state.pomade; });
    });

    /* What each stop shows when you arrive on it. */
    const scenes = {
        site: () => {},
        time: () => { picked = null; render(); later(1100, () => pickBarber('first')); },
        booked: () => { setSent(false); type(); later(2600, () => setSent(true)); },
        calendar: () => { picking(false); setConfirmed(false); },
        confirm: () => { picking(false); setConfirmed(false); later(2000, () => setConfirmed(true)); },
        unlock: () => { lock.classList.remove('open'); view('home'); },
        next: () => { lock.classList.add('open'); view('home'); },
        done: () => { lock.classList.add('open'); view('detail'); setComplete(false); later(2200, () => setComplete(true)); },
        total: () => {
            state.pomade = false;
            state.tipPct = 0;
            render();
            later(1000, () => { state.pomade = true; render(); });
            later(1900, () => { state.tipPct = 15; render(); });
        },
        invoice: () => { setReceipt(false); later(1500, () => setReceipt(true)); },
        perms: () => { allow(true); later(1700, () => allow(false)); },
    };
    const views = { phone, pos };

    return {
        enter(key) {
            timers.forEach(clearTimeout);
            timers = [];
            touched = false;
            Object.values(views).forEach((root) => {
                if ($(`[data-screen="${key}"]`, root)) show(root, 'data-screen', key);
            });
            scenes[key]?.();
        },
    };
}
