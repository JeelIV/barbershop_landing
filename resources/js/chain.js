// One booking goes through the four products: the client's tap, the front desk, the barber's phone, the owner's money.
// It plays once when it is on the screen. After that a visitor can tap another time and see it go through again.
import { $, $$, calm } from './state.js';

const AT = [450, 1200, 2000, 2800, 3700, 4500]; // when each step happens: received, on the calendar, confirmed, in the app, paid, counted
const BEFORE = 412;
const CUT = 35;

export function initChain() {
    const chain = $('[data-chain]');
    if (!chain) return;
    const slots = $$('[data-chain-time]', chain);
    const total = $('[data-chain-total]', chain);
    const hint = $('[data-chain-hint]', chain);
    let timers = [];
    let counting = 0;

    function count() {
        const from = performance.now();
        const tick = (now) => {
            const k = Math.min((now - from) / 600, 1);
            total.textContent = Math.round(BEFORE + CUT * (1 - (1 - k) ** 3));
            if (k < 1) counting = requestAnimationFrame(tick);
        };
        counting = requestAnimationFrame(tick);
    }

    function show(step) {
        chain.dataset.step = step;
        if (step === 0) total.textContent = BEFORE;
        if (step === AT.length) {
            if (calm) total.textContent = BEFORE + CUT;
            else count();
            hint.hidden = false;
        }
    }

    function play(slot, picked) {
        timers.forEach(clearTimeout);
        cancelAnimationFrame(counting);
        slots.forEach((b) => b.setAttribute('aria-pressed', b === slot));
        $$('[data-chain-says]', chain).forEach((el) => { el.textContent = slot.dataset.chainTime; });
        chain.style.setProperty('--row', slots.indexOf(slot));
        if (picked) hint.textContent = `Booked for ${slot.dataset.chainTime}. All four screens have it.`;
        if (calm) return show(AT.length);
        chain.classList.add('reset'); // back to the start at once, not played backwards
        show(0);
        void chain.offsetWidth;
        chain.classList.remove('reset');
        timers = AT.map((ms, i) => setTimeout(() => show(i + 1), picked ? ms - 350 : ms));
    }

    slots.forEach((slot) => slot.addEventListener('click', () => play(slot, true)));

    if (calm || !('IntersectionObserver' in window)) {
        hint.hidden = false;
        return;
    }
    const first = slots.find((b) => b.getAttribute('aria-pressed') === 'true') ?? slots[0];
    show(0);
    chain.classList.add('waiting');
    new IntersectionObserver((entries, watch) => {
        if (!entries.some((e) => e.intersectionRatio >= 0.65 || e.intersectionRect.height > innerHeight * 0.7)) return;
        watch.disconnect();
        chain.classList.remove('waiting');
        play(first, false);
    }, { threshold: [0.3, 0.4, 0.5, 0.6, 0.65, 0.7, 0.8] }).observe(chain);
}
