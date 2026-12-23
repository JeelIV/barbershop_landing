import Lenis from 'lenis';
import { $, $$, calm, fine, store, state, DEFAULT_SHOP, derived, onRender, render } from './state.js';
import { createStory } from './story.js';
import { initForms } from './forms.js';
import { createSound } from './film/sound.js';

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
    price: values.price, pomade: values.pomade, extra: values.extra, total: values.total,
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

/* ---------- The film ---------- */

const sound = createSound();
const watchButton = $('[data-watch]');
let filmed = null;
// A browser only allows sound from inside a click, so it is switched on here, before the page glides off.
watchButton?.addEventListener('click', () => {
    if (!filmed) return;
    sound.enable();
    filmed.fresh(watchButton.dataset.watch); // watched before: this button still plays it from the start
});

/* The first screen's sound switch. A tap is what a browser needs; after it, scrolling plays with sound. */
const soundSwitch = $('[data-sound]');
let speaker = null; // the film, once it is here
sound.onChange = () => {
    if (!soundSwitch) return;
    soundSwitch.setAttribute('aria-pressed', sound.on);
    soundSwitch.querySelector('.wide').textContent = sound.on ? 'Sound is on' : 'Turn sound on';
    soundSwitch.querySelector('.slim').textContent = sound.on ? 'Sound on' : 'Sound off';
};
soundSwitch?.addEventListener('click', () => {
    if (sound.on) return sound.disable();
    sound.enable();
    speaker?.hello();
});

/* With motion turned down the stops stay still, with their words on a card. The stops read without the film too. */
const loadFilm = () => (calm || !$('[data-film]') ? null
    : Promise.all([import('./film/director.js'), import('./film/plan.js')]).catch(() => null));

function startFilm([{ createFilm }, { FILMS }]) {
    const films = story.regroup(FILMS);
    world.setStops(story.keys, Object.fromEntries(films.filter((f) => f.arrive).map((f) => [f.key, f.arrive])));
    const film = createFilm({ world, sound, films, go: story.goTo, phone: story.phone });
    story.attach(world);
    if (!film) return;
    story.attachFilm(film);
    speaker = film;
    if (soundSwitch) soundSwitch.hidden = false; // only where there are videos to hear
    /* The streets and Jordan's home are built in a quiet moment, long before the film that needs them. */
    if (films.some((f) => f.town)) {
        setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(() => world.prepare()) : world.prepare()), 4000);
    }
    if (watchButton && film.has(watchButton.dataset.watch)) {
        filmed = film;
        watchButton.innerHTML = '<svg class="play" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z"/></svg>Watch how it works';
    }
}

/* ---------- The 3D shop ---------- */

function loadWorld() {
    const canvas = $('#world');
    const flat = () => document.body.classList.add('no3d');
    if (!story) return;
    if (!canvas || navigator.connection?.saveData || !document.createElement('canvas').getContext('webgl2')) return flat();
    Promise.all([import('./world/index.js'), loadFilm()]).then(([{ createWorld }, filmParts]) => {
        world = createWorld(canvas, {
            stops: story.keys,
            animate: !calm,
            onReady: () => canvas.classList.add('ready'),
            onFrame: () => story.frame(),
        });
        world.setAccent(accent.toLowerCase());
        world.setShop(state.shop);
        render();
        if (filmParts) startFilm(filmParts);
        else story.attach(world);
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
