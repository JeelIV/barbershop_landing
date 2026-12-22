import Lenis from 'lenis';
import { $, $$, calm, fine, store, state, DEFAULT_SHOP, derived, onRender, render } from './state.js';
import { createStory } from './story.js';
import { initForms } from './forms.js';

let world = null; // the 3D shop, once it has loaded
let accent = '#C69A45';

/* Smooth wheel on a mouse under the journey. On the journey each gesture is taken by steps.js instead. */
const lenis = fine && !calm ? new Lenis({ autoRaf: true, virtualScroll: ({ event }) => !event.defaultPrevented }) : null;
function move(y) {
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: 'instant' });
}

const story = createStory({ move, aim: () => lenis?.targetScroll ?? scrollY });
initForms();

onRender((values) => world?.setBooking({
    client: values.client, time: values.time, barber: values.barber, service: values.service,
    price: values.price, total: values.total, today: values.today, tips: values.tips, earn: values.earn,
}));

/* ---------- Shop name and colour ---------- */

const shopInput = $('[data-shop-input]');
const shopField = $('[data-shop-field]');
let autoFilled = !shopField?.value;

function setShop(name) {
    state.shop = name.trim() || DEFAULT_SHOP;
    if (shopField && autoFilled) shopField.value = name.trim();
    store.set('ct.shop', name.trim());
    world?.setShop(state.shop);
    render();
}
shopInput?.addEventListener('input', () => setShop(shopInput.value));
shopField?.addEventListener('input', () => { autoFilled = false; });

function setAccent(hex) {
    const button = $(`[data-accent="${hex}"]`);
    if (!button) return;
    accent = hex;
    world?.setAccent(hex.toLowerCase());
    document.documentElement.style.setProperty('--shop', hex);
    document.documentElement.style.setProperty('--on-shop', hex === '#C69A45' ? '#101b2d' : '#ffffff');
    $$('[data-accent]').forEach((b) => b.setAttribute('aria-pressed', b === button));
    store.set('ct.accent', hex);
}
$$('[data-accent]').forEach((b) => b.addEventListener('click', () => setAccent(b.dataset.accent)));

/* ---------- Sections under the journey ---------- */

const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        seen.unobserve(e.target);
    });
}, { threshold: 0.2 });
$$('[data-reveal]').forEach((el) => seen.observe(el));

if (fine) {
    $$('[data-spot]').forEach((el) => el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--x', `${e.clientX - r.left}px`);
        el.style.setProperty('--y', `${e.clientY - r.top}px`);
    }));
}

/* ---------- The 3D shop ---------- */

function loadWorld() {
    const canvas = $('#world');
    const flat = () => document.body.classList.add('no3d');
    if (!story) return;
    if (!canvas || navigator.connection?.saveData || !document.createElement('canvas').getContext('webgl2')) return flat();
    import('./world/index.js').then(({ createWorld }) => {
        world = createWorld(canvas, {
            stops: story.keys,
            animate: !calm,
            onReady: () => canvas.classList.add('ready'),
            onFrame: () => story.frame(),
        });
        world.setAccent(accent.toLowerCase());
        world.setShop(state.shop);
        render();
        story.attach(world);
        document.fonts.ready.then(() => world.refresh());
    }).catch(flat); /* the story still reads without the 3D shop */
}

/* ---------- Start ---------- */

const savedShop = store.get('ct.shop');
if (savedShop && shopInput) { shopInput.value = savedShop; state.shop = savedShop; if (autoFilled && shopField) shopField.value = savedShop; }
setAccent(store.get('ct.accent') || '#C69A45');
render();
if ('requestIdleCallback' in window) requestIdleCallback(loadWorld, { timeout: 500 });
else setTimeout(loadWorld, 150);
