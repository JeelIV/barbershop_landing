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
    /* Once the visitor has picked something themself, the video leaves their booking alone. */
    let chosen = false;
    phone.addEventListener('click', (e) => { if (e.target.closest('[data-service], [data-pick], .slots [data-time]')) chosen = true; });
    $('[data-client]', phone).addEventListener('input', () => { chosen = true; });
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

    /* ---- The videos work these screens too: what is on one at this moment of a film ---- */
    const nameField = $('[data-client]', phone);
    const numberField = $('[data-type]', phone);
    const slots = $('.slots', phone);
    const mark = (nodes, name, on) => nodes.forEach((n) => n.classList.toggle(name, Boolean(on)));
    const typed = (text, share) => text.slice(0, Math.round(text.length * share));

    /* Marks that belong to the video only, and come off when the visitor takes the screen. */
    const MARKS = ['glow', 'tapping', 'unpicked', 'falling', 'all', 'gold', 'ping', 'offering', 'away'];
    function unmark() {
        $$(MARKS.map((m) => `.${m}`).join(), stage).forEach((n) => n.classList.remove(...MARKS));
        $('[data-pop]', desk).classList.remove('quiet');
    }

    function filmPhone(st) {
        show(phone, 'data-screen', st.name);
        if (st.name === 'site') {
            const view = $('[data-screen="site"]', phone);
            mark($$('.web-head b', phone), 'glow', st.glow === 'name');
            mark($$('.row b', view), 'glow', st.glow === 'services');
            mark($$('.row em', view), 'glow', st.glow === 'prices');
            mark($$('.web-hero button', view), 'tapping', st.tap === 'book');
        }
        if (st.name === 'time') {
            const barber = chosen ? picked : state.barber;
            if (!chosen && picked !== barber) { picked = barber; render(); }
            const parts = [$('.svc', phone), $('.chips', phone), slots];
            parts.forEach((part, i) => part.classList.toggle('unpicked', !chosen && st.picked <= i));
            slots.classList.toggle('all', st.taken !== 'gone');
            slots.classList.toggle('gold', st.gold);
            mark($$('button', slots), 'falling', st.taken === 'falling');
            const where = { service: '.svc', barber: '.chips', time: '.slots' }[st.tap];
            const tapped = where && $(`${where} [aria-pressed="true"]`, phone);
            $$('[data-screen="time"] button', phone).forEach((b) => b.classList.toggle('tapping', b === tapped));
        }
        if (st.name === 'booked') {
            if (!chosen) nameField.value = typed(state.client, st.typedName);
            numberField.textContent = typed(numberField.dataset.type, st.typedNumber) || '\u00a0';
            mark($$('[data-submit]', phone), 'tapping', st.tap === 'send');
            setSent(st.sent);
        }
    }

    /* Somebody who came in off the street, written into a free time with one tap. */
    const walkIn = document.createElement('div');
    walkIn.className = 'block walkin';
    walkIn.innerHTML = '<b>Walk-in</b><small>Haircut</small>';
    const spot = () => [['Riley', '1:45 PM'], ['Alex', '2:30 PM']]
        .map(([who, at]) => cells.find((c) => c.dataset.barber === who && c.dataset.time === at))
        .find((c) => c && !c.contains(mine));

    function filmDesk(st) {
        picking(false);
        mine.classList.toggle('away', !st.landed);
        mine.classList.toggle('landing', st.landed);
        if (confirmed !== Boolean(st.ok)) setConfirmed(Boolean(st.ok));
        $('[data-pop]', desk).classList.toggle('quiet', !st.pop);
        mark($$('.cal-who', desk), 'glow', st.heads);
        cal.classList.toggle('offering', Boolean(st.gaps));
        cal.classList.toggle('day-off', Boolean(st.off));
        $('[data-cal-day]', desk).textContent = st.date ?? 'Today';
        const cell = spot();
        if (st.walkin && walkIn.parentElement !== cell) cell.append(walkIn);
        else if (!st.walkin) walkIn.remove();
        cells.forEach((c) => c.classList.toggle('tapping', st.tap === 'walkin' && c === cell));
        $('[data-confirm]', desk).classList.toggle('tapping', st.tap === 'confirm');
    }

    function filmApp(st) {
        lock.classList.toggle('open', !st.locked);
        if (!$(`[data-view="${st.view}"]`, app).classList.contains('on')) view(st.view);
        $('[data-unlock]', app).classList.toggle('tapping', st.tap === 'finger');
        $('.next-card', app).classList.toggle('ping', Boolean(st.ping));
        $('[data-earned]', app).classList.toggle('on', Boolean(st.added));
        /* The last cut of a long day: everybody else is done. */
        app.classList.toggle('last-cut', Boolean(st.finished));
        $('[data-finished]', app).textContent = st.finished ?? '3 of 6 finished';
        const button = $('[data-complete]', app);
        if (button.classList.contains('ok') !== Boolean(st.done)) setComplete(Boolean(st.done));
        button.classList.toggle('tapping', st.tap === 'complete');
    }

    function filmPos(st) {
        show(pos, 'data-screen', st.view);
        if (st.view !== 'total' && state.method !== 'Cash') {
            state.method = 'Cash';
            render();
        }
        $('[data-pomade]', pos).classList.toggle('tapping', st.tap === 'pomade');
        $$('[data-tip]', pos).forEach((b) => b.classList.toggle('tapping', st.tap === 'tip' && Number(b.dataset.tip) === st.tip));
        $('.total', $('[data-screen="total"]', pos)).classList.toggle('ping', Boolean(st.summed));
        $('[data-by]', pos).classList.toggle('glow', Boolean(st.by));
        $('[data-clients]', pos).classList.toggle('on', Boolean(st.listed));
        if (st.view !== 'invoice') return;
        const paid = $('[data-method="Cash"]', pos);
        paid.parentElement.classList.toggle('unpicked', !st.method);
        paid.classList.toggle('tapping', st.tap === 'method');
        $('[data-create]', pos).classList.toggle('tapping', st.tap === 'create');
        if (receipt.classList.contains('on') !== st.made) setReceipt(st.made);
        $('.r-actions', receipt).classList.toggle('ping', Boolean(st.send));
        const mail = $('[data-mail]', receipt);
        mail.classList.toggle('tapping', st.tap === 'mail');
        mail.classList.toggle('sent', Boolean(st.mailed));
        mail.lastElementChild.textContent = st.mailed ? 'Sent' : 'Email';
    }

    function filmOwner(st) {
        ownerView(st.view);
        owner.classList.toggle('with-phone', Boolean(st.phone));
        $('[data-login]', owner).classList.toggle('tapping', st.tap === 'login');
        $('[data-show]', owner).classList.toggle('tapping', st.tap === 'show');
        $$('.by-barber p > span', owner).forEach((n) => n.classList.toggle('glow', Boolean(st.names) || (st.star !== undefined && n.dataset.who === st.star)));
        if (amounts !== Boolean(st.shown)) showAmounts(Boolean(st.shown));
        if (st.view !== 'perms') return;
        if (perm.getAttribute('aria-checked') !== String(st.reports)) allow(st.reports);
        perm.classList.toggle('tapping', st.tap === 'perm');
    }

    const played = { phone: filmPhone, desk: filmDesk, app: filmApp, pos: filmPos, owner: filmOwner };
    function film(device, st) {
        timers.forEach(clearTimeout);
        timers = [];
        /* Each story has its own client, barber and day, until the visitor has made a booking of their own. */
        const { client = 'Jordan', barber = 'Sam', time = '2:30 PM', day = 'usual' } = st;
        const own = { day, ...(!chosen && { client, barber, time }), ...(st.pomade !== undefined && { pomade: st.pomade, tipPct: st.tip }) };
        if (Object.keys(own).some((k) => state[k] !== own[k])) {
            Object.assign(state, own);
            render();
        }
        played[device](st);
    }

    /* The video is over, or the visitor has it now: everything reads as a finished screen. */
    function release() {
        unmark();
        $('[data-pop]', desk).classList.remove('quiet'); // the visitor's desk has its buttons
        cal.classList.remove('day-off');
        $('[data-cal-day]', desk).textContent = 'Today';
        if (!chosen) nameField.value = state.client;
        numberField.textContent = numberField.dataset.type;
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

    /* ---- The owner: signed in on the computer and on the phone ---- */
    const ownerView = (name) => show(owner, 'data-view', name);
    const figures = {}; // filled in with every render
    let amounts = false;
    function showAmounts(on) {
        amounts = on;
        const money = (value) => (on ? `$${value}` : '••••'); // the app hides money until it is asked for
        $('[data-amount]', owner).textContent = money(figures.today);
        $('[data-amount-tips]', owner).textContent = money(figures.tips);
        $$('[data-op-earn]', owner).forEach((el) => { el.textContent = money(figures[el.dataset.opEarn]); });
        const button = $('[data-show]', owner);
        button.textContent = on ? 'Hide amount' : 'Show amount';
        button.setAttribute('aria-pressed', on);
    }
    /* An upright phone has room for one at a time: signing in shows the computer's reports, not the app over them. */
    const upright = matchMedia('(max-width: 899px) and (orientation: portrait)');
    $('[data-login]', owner).addEventListener('click', () => { ownerView('reports'); owner.classList.toggle('with-phone', !upright.matches); });
    $('[data-show]', owner).addEventListener('click', () => showAmounts(!amounts));

    /* ---- Permissions ---- */
    const perm = $('[data-perm]', owner);
    function allow(value) {
        perm.setAttribute('aria-checked', value);
        $('[data-perm-item]', owner).classList.toggle('gone', !value);
    }
    perm.addEventListener('click', () => allow(perm.getAttribute('aria-checked') !== 'true'));

    onRender((values) => {
        Object.assign(figures, { today: values.today, tips: values.tips });
        Object.entries(values.team).forEach(([who, [cuts, made]]) => {
            figures[who] = made;
            $(`[data-earn="${who}"]`, owner).textContent = made;
            $(`[data-cuts="${who}"]`, owner).textContent = `${cuts} cuts`;
        });
        showAmounts(amounts);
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
        money: () => { ownerView('reports'); owner.classList.add('with-phone'); showAmounts(true); },
        perms: () => { ownerView('perms'); owner.classList.remove('with-phone'); allow(true); later(1700, () => allow(false)); },
    };
    const views = { phone, pos };

    return {
        film,
        release,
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
