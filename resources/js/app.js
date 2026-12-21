import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const root = document.documentElement;

const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

/* ---------- One booking, shared by every mock-up on the page ---------- */

const DEFAULT_SHOP = 'Your Barbershop';
const state = {
    shop: DEFAULT_SHOP, client: 'Jordan', service: 'Skin fade', price: 35,
    barber: 'Sam', time: '2:30 PM', tipPct: 15, pomade: false, method: 'Cash',
};
const taxRate = Number(document.body.dataset.tax) || 0;

function derived() {
    const subtotal = state.price + (state.pomade ? 18 : 0);
    const tax = subtotal * taxRate / 100;
    const tip = subtotal * state.tipPct / 100;
    const slug = state.shop.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbarbershop';

    return {
        subtotal,
        tax: tax.toFixed(2),
        tip: tip.toFixed(2),
        total: (subtotal + tax + tip).toFixed(2),
        today: 412 + subtotal,
        tipsToday: (58 + tip).toFixed(2),
        domain: `${slug}.com`,
    };
}

function render() {
    const values = { ...state, ...derived() };
    $$('[data-bind]').forEach((el) => {
        const next = String(values[el.dataset.bind] ?? '');
        if (el.textContent !== next) el.textContent = next;
    });

    const base = { Sam: 180, Alex: 146, Riley: 86 };
    $$('[data-earn]').forEach((el) => {
        el.textContent = base[el.dataset.earn] + (el.dataset.earn === state.barber ? values.subtotal : 0);
    });
    $$('[data-pomade-line]').forEach((el) => { el.hidden = !state.pomade; });
    $$('[data-service]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.service === state.service));
    $$('button[data-barber]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.barber === state.barber));
    $$('.slots [data-time]').forEach((b) => {
        b.disabled = isBusy(state.barber, b.dataset.time);
        b.setAttribute('aria-pressed', b.dataset.time === state.time);
    });
    placeBlock();
    setStatus();
}

/* ---------- Availability and the calendar ---------- */

const cells = $$('[data-cell]');
const isBusy = (barber, time) => cells.some((c) => c.dataset.barber === barber && c.dataset.time === time && c.querySelector('.block:not(.mine)'));
const mineBlock = $('[data-mine-block]');
const cal = mineBlock?.closest('.cal');
const calHint = $('[data-cal-hint]');

function placeBlock() {
    if (!mineBlock) return;
    const cell = cells.find((c) => c.dataset.barber === state.barber && c.dataset.time === state.time);
    if (cell && mineBlock.parentElement !== cell) cell.append(mineBlock);
}

function picking(on) {
    cal.classList.toggle('picking', on);
    $$('[data-free]', cal).forEach((b) => { b.disabled = !on; });
}

mineBlock?.addEventListener('click', () => {
    const on = !cal.classList.contains('picking');
    picking(on);
    calHint.textContent = on ? 'Now tap an open time, in any chair.' : `Tap ${state.client}’s booking to reschedule it.`;
});

$$('[data-free]').forEach((button) => button.addEventListener('click', () => {
    const cell = button.parentElement;
    const before = mineBlock.getBoundingClientRect();
    state.barber = cell.dataset.barber;
    state.time = cell.dataset.time;
    picking(false);
    render();
    const after = mineBlock.getBoundingClientRect();
    if (!calm) gsap.from(mineBlock, { x: before.left - after.left, y: before.top - after.top, duration: 0.55, ease: 'power3.out' });
    calHint.textContent = `Moved to ${state.time} with ${state.barber}. The rest of the page updated too.`;
    mineBlock.focus({ preventScroll: true });
}));

/* ---------- Shop name and colour ---------- */

const shopInput = $('[data-shop-input]');
const shopField = $('[data-shop-field]');
let autoFilled = !shopField?.value;

function setShop(name) {
    state.shop = name.trim() || DEFAULT_SHOP;
    if (shopField && autoFilled) shopField.value = name.trim();
    store.set('ct.shop', name.trim());
    render();
}
shopInput?.addEventListener('input', () => setShop(shopInput.value));
shopField?.addEventListener('input', () => { autoFilled = false; });

function setAccent(hex) {
    const button = $(`[data-accent="${hex}"]`);
    if (!button) return;
    root.style.setProperty('--shop', hex);
    root.style.setProperty('--on-shop', hex === '#C69A45' ? '#101b2d' : '#ffffff');
    $$('[data-accent]').forEach((b) => b.setAttribute('aria-pressed', b === button));
    store.set('ct.accent', hex);
}
$$('[data-accent]').forEach((b) => b.addEventListener('click', () => setAccent(b.dataset.accent)));

/* ---------- Booking demo ---------- */

const booking = $('[data-booking]');
let step = 0;
let userDriven = false;

function setStep(next) {
    step = next;
    $$('[data-panel]', booking).forEach((p) => p.classList.toggle('on', Number(p.dataset.panel) === step));
    $$('[data-step]', booking).forEach((b) => b.setAttribute('aria-current', Number(b.dataset.step) === step ? 'step' : 'false'));
    $('[data-next]', booking).textContent = step === 2 ? `Book ${state.time}` : step === 3 ? 'Book another' : 'Continue';
}

function pickTime(time) {
    state.time = time;
    render();
    if (step === 2) setStep(2);
}

if (booking) {
    booking.addEventListener('click', (e) => {
        const target = e.target.closest('button');
        if (!target) return;
        userDriven = true;
        if (target.dataset.step !== undefined) setStep(Number(target.dataset.step));
        else if (target.hasAttribute('data-next')) setStep(step === 3 ? 0 : step + 1);
    });
}

$$('[data-service]').forEach((b) => b.addEventListener('click', () => {
    state.service = b.dataset.service;
    state.price = Number(b.dataset.price);
    render();
}));
$$('button[data-barber]').forEach((b) => b.addEventListener('click', () => {
    state.barber = b.dataset.barber;
    if (isBusy(state.barber, state.time)) {
        state.time = $$('[data-panel="2"] [data-time]').map((s) => s.dataset.time).find((t) => !isBusy(state.barber, t));
    }
    render();
}));
$$('.slots [data-time]').forEach((b) => b.addEventListener('click', () => pickTime(b.dataset.time)));

/* ---------- Staff app ---------- */

const app = $('[data-app]');
if (app) {
    const show = (view) => {
        $$('[data-view]', app).forEach((v) => v.classList.toggle('on', v.dataset.view === view));
        $$('[data-tab]', app).forEach((t) => t.setAttribute('aria-selected', t.dataset.tab === view));
    };
    $$('[data-tab]', app).forEach((t) => t.addEventListener('click', () => show(t.dataset.tab)));

    $('[data-confirm]', app).addEventListener('click', (e) => {
        const done = e.currentTarget.classList.toggle('ok');
        e.currentTarget.textContent = done ? 'Confirmed' : 'Confirm';
        const pill = $('[data-pill]', app);
        pill.textContent = done ? 'Confirmed' : 'Pending';
        pill.classList.toggle('ok', done);
    });

    const lock = $('[data-lock-screen]', app);
    $('[data-lock]', app).addEventListener('click', () => {
        lock.hidden = false;
        lock.classList.remove('open');
        $('[data-unlock]', lock).focus({ preventScroll: true });
    });
    $('[data-unlock]', lock).addEventListener('click', () => {
        lock.classList.add('open');
        show('home');
        setTimeout(() => { lock.hidden = true; }, 380);
    });

    const lights = $('[data-lights]');
    lights.addEventListener('click', () => {
        const off = lights.getAttribute('aria-checked') !== 'true';
        lights.setAttribute('aria-checked', off);
        $('[data-app-section]').classList.toggle('lights-off', off);
        $('[data-app-section]').classList.toggle('dark', off);
        app.classList.toggle('dark-app', off);
    });
}

/* ---------- Checkout ---------- */

const press = (buttons, active) => buttons.forEach((b) => b.setAttribute('aria-pressed', b === active));
$$('[data-tip]').forEach((b, _, all) => b.addEventListener('click', () => { state.tipPct = Number(b.dataset.tip); press(all, b); render(); }));
$$('[data-method]').forEach((b, _, all) => b.addEventListener('click', () => { state.method = b.dataset.method; press(all, b); render(); }));
$('[data-pomade]')?.addEventListener('click', (e) => {
    state.pomade = !state.pomade;
    e.currentTarget.setAttribute('aria-pressed', state.pomade);
    render();
});

const printer = $('.printer');
const stamp = $('[data-stamp]');
function printReceipt() {
    stamp.classList.remove('on');
    if (calm) { stamp.classList.add('on'); return; }
    printer.classList.add('reprint');
    printer.offsetHeight; // restart the slide
    printer.classList.remove('reprint');
    setTimeout(() => stamp.classList.add('on'), 1100);
}
if (printer) {
    const receipt = $('.receipt', printer);
    const paper = document.createElement('div');
    paper.className = 'paper';
    receipt.before(paper);
    paper.append(receipt);
    $('[data-invoice]')?.addEventListener('click', () => { printer.classList.add('landed'); printReceipt(); });
}

/* ---------- Permissions ---------- */

$('[data-perm]')?.addEventListener('click', (e) => {
    const allowed = e.currentTarget.getAttribute('aria-checked') !== 'true';
    e.currentTarget.setAttribute('aria-checked', allowed);
    $('[data-perm-item]').classList.toggle('gone', !allowed);
    $('[data-perm-note]').textContent = allowed
        ? 'This is Alex’s menu.'
        : 'Alex’s app says: your access was updated by an administrator.';
});

/* ---------- Cost calculator: shows the real difference, either way ---------- */

const calc = $('[data-calc]');
if (calc) {
    const range = $('#calcNow', calc);
    const plan = $('#calcPlan', calc);
    const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
    const update = () => {
        const [setup, monthly] = plan.value.split('|').map(Number);
        const current = Number(range.value) * 36;
        const ours = setup + monthly * 36;
        $('[data-calc-now]', calc).textContent = range.value;
        $('[data-calc-old]', calc).textContent = money(current);
        $('[data-calc-new]', calc).textContent = money(ours);
        $('[data-calc-verdict]', calc).textContent = current > ours
            ? `That is ${money(current - ours)} less over three years, on your own website.`
            : `That is ${money(ours - current)} more over three years. The difference buys a website and brand of your own.`;
    };
    range.addEventListener('input', update);
    plan.addEventListener('change', update);
    update();
}

/* ---------- Demo request ---------- */

const form = $('[data-lead]');
if (form) {
    const message = $('[data-message]', form);
    let autoMessage = '';
    $$('[data-plan]').forEach((a) => a.addEventListener('click', () => {
        if (message.value && message.value !== autoMessage) return;
        autoMessage = `I am interested in the ${a.dataset.plan} plan.`;
        message.value = autoMessage;
    }));

    const error = $('[data-form-error]', form);
    const fail = (text) => { error.textContent = text; error.hidden = false; };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const button = $('button[type="submit"]', form);
        error.hidden = true;
        $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
        button.disabled = true;
        try {
            const res = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                const ok = document.createElement('p');
                ok.className = 'form-ok';
                ok.setAttribute('role', 'status');
                ok.textContent = data.message;
                form.prepend(ok);
                form.classList.add('sent');
            } else if (res.status === 422) {
                const names = Object.keys(data.errors || {});
                names.forEach((n) => form.elements[n]?.setAttribute('aria-invalid', 'true'));
                fail(data.errors[names[0]][0]);
                form.elements[names[0]]?.focus();
            } else if (res.status === 429) {
                fail('Too many tries. Please wait a minute and send it again.');
            } else {
                fail('That did not go through. Reload the page and try again.');
            }
        } catch {
            fail('No connection. Check your internet and try again.');
        } finally {
            button.disabled = false;
        }
    });
}

/* ---------- The thread and the travelling ticket ---------- */

const dock = $('[data-dock]');
const sections = $$('main > section, main > .pin-spacer > section');
const nodes = $$('[data-node]');
const threadFill = $('[data-thread]');
const progressBar = $('[data-progress]');
let active = 'hero';

const STORY = ['problem', 'booking', 'calendar', 'app', 'checkout', 'reports'];
const statusFor = {
    problem: () => 'On your own site',
    booking: () => 'Booked online',
    calendar: () => 'On the calendar',
    app: () => `Next up for ${state.barber}`,
    checkout: () => `Paid $${derived().total}`,
    reports: () => 'In today’s revenue',
};

function setStatus() {
    const el = $('[data-status]');
    if (el && statusFor[active]) el.textContent = statusFor[active]();
}

function setActive(id) {
    active = id;
    nodes.forEach((n) => (n.dataset.node === id ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current')));
    dock.classList.toggle('away', !STORY.includes(id));
    setStatus();
}

dock.hidden = false;
dock.classList.add('away');

const middle = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.isIntersecting && setActive(e.target.id || 'footer'));
}, { rootMargin: '-45% 0px -54% 0px' });
[...sections, $('.footer')].forEach((s) => middle.observe(s));

let ticking = false;
function progress() {
    ticking = false;
    const marks = nodes.map((n) => document.getElementById(n.dataset.node));
    const here = scrollY + innerHeight * 0.5;
    const tops = marks.map((s) => (s.closest('.pin-spacer') || s).getBoundingClientRect().top + scrollY);
    let i = tops.findLastIndex((top) => top <= here);
    i = Math.max(i, 0);
    const span = (tops[i + 1] ?? document.body.scrollHeight) - tops[i];
    const along = Math.min(Math.max((here - tops[i]) / span, 0), 1);
    const ratio = scrollY < 40 ? 0 : Math.min((i + along) / Math.max(marks.length - 1, 1), 1);
    threadFill.style.setProperty('--p', ratio);
    progressBar.style.setProperty('--p', Math.min(scrollY / (document.body.scrollHeight - innerHeight), 1));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(progress); } }, { passive: true });
addEventListener('resize', progress);

/* The ticket leaves the dock and lands in the screen you are reading. */
function arrive(target) {
    target.classList.add('landed');
    if (target === printer) printReceipt();
    if (target.hasAttribute('data-today-bar')) target.style.setProperty('--h', '74%');
}

function fly(target) {
    if (target.classList.contains('landed')) return;
    const source = $('.ticket', dock);
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    if (calm || !from.width || !to.width || active === 'hero') { arrive(target); return; }

    const ghost = source.cloneNode(true);
    ghost.classList.add('flying');
    Object.assign(ghost.style, { left: `${from.left + scrollX}px`, top: `${from.top + scrollY}px`, width: `${from.width}px` });
    document.body.append(ghost);
    const scale = Math.min(Math.max(to.width / from.width, 0.45), 1.15);
    gsap.timeline({ onComplete: () => { ghost.remove(); arrive(target); } })
        .to(ghost, {
            x: to.left + to.width / 2 - (from.left + from.width / 2),
            y: to.top + Math.min(to.height / 2, 120) - (from.top + from.height / 2),
            scale, duration: 0.75, ease: 'power3.inOut',
        })
        .fromTo(ghost, { rotation: 0 }, { rotation: -5, duration: 0.37, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
        .to(ghost, { opacity: 0, duration: 0.18 }, 0.6);
}

const landing = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        if (!e.isIntersecting) return;
        landing.unobserve(e.target);
        setTimeout(() => fly(e.target), 200);
    });
}, { threshold: 0.3, rootMargin: '0px 0px -10% 0px' });
$$('[data-drop]').forEach((el) => (calm ? arrive(el) : landing.observe(el)));

/* ---------- Scroll scenes ---------- */

const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        seen.unobserve(e.target);
        const count = $('[data-count]', e.target);
        if (count && !calm) {
            const n = { v: 0 };
            gsap.to(n, { v: derived().today, duration: 1.3, ease: 'power2.out', onUpdate: () => { count.textContent = Math.round(n.v); }, onComplete: render });
        }
    });
}, { threshold: 0.25 });
$$('[data-reveal], [data-reports]').forEach((el) => seen.observe(el));

const crowd = $('.crowd');
if (crowd) {
    if (calm) crowd.style.setProperty('--c', 1);
    else gsap.fromTo(crowd, { '--c': 0 }, { '--c': 1, ease: 'none', scrollTrigger: { trigger: crowd, start: 'center 72%', end: 'center 34%', scrub: 0.4 } });
}

const media = gsap.matchMedia();
media.add('(min-width: 961px) and (prefers-reduced-motion: no-preference)', () => {
    const stage = $('[data-stage-inner]');
    if (!stage) return;
    gsap.fromTo(stage, { '--ry': '-9deg', '--rx': '4deg', '--spread': '0px' }, {
        '--ry': '0deg', '--rx': '0deg', '--spread': () => (innerWidth >= 1200 ? '28px' : '0px'), ease: 'none',
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom 35%', scrub: 0.5, invalidateOnRefresh: true },
    });
});
media.add('(min-width: 961px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)', () => {
    if (!booking) return;
    ScrollTrigger.create({
        trigger: booking, start: 'top top', end: '+=1500', pin: true,
        onUpdate: (self) => { if (!userDriven) setStep(Math.min(3, Math.floor(self.progress * 4))); },
    });
});

/* ---------- Pointer depth and smooth wheel (mouse only) ---------- */

if (fine && !calm) {
    const hero = $('#hero');
    const stage = $('[data-stage-inner]');
    hero?.addEventListener('pointermove', (e) => {
        gsap.to(stage, { '--px': `${(e.clientX / innerWidth - 0.5) * 8}deg`, '--py': `${(0.5 - e.clientY / innerHeight) * 6}deg`, duration: 0.6, overwrite: 'auto' });
    });

    $$('[data-tilt]').forEach((el) => {
        el.addEventListener('pointermove', (e) => {
            const r = el.getBoundingClientRect();
            el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
            el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 8}deg`);
        });
        el.addEventListener('pointerleave', () => { el.style.removeProperty('--ry'); el.style.removeProperty('--rx'); });
    });

    $$('[data-spot]').forEach((el) => el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--x', `${e.clientX - r.left}px`);
        el.style.setProperty('--y', `${e.clientY - r.top}px`);
    }));

    const lenis = new Lenis({ anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
}

/* ---------- Start ---------- */

const savedShop = store.get('ct.shop');
if (savedShop && shopInput) { shopInput.value = savedShop; state.shop = savedShop; if (autoFilled && shopField) shopField.value = savedShop; }
setAccent(store.get('ct.accent') || '#C69A45');
render();
progress();
document.fonts.ready.then(() => ScrollTrigger.refresh());
