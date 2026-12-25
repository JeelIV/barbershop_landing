import Lenis from 'lenis';
import { $, $$, calm, fine, store, state, DEFAULT_SHOP, derived, onRender, render } from './state.js';
import { createStory } from './story.js';
import { initForms } from './forms.js';
import { initChain } from './chain.js';
import { initReviews } from './reviews.js';
import { createSound } from './film/sound.js';

let world = null; // the 3D shop, once it has loaded
let accent = '#C69A45';

/* The loader is part of the page itself, so it is there before this file is. A page without one opens at once. */
const opening = window.opening ?? { step() {}, picture: async () => {}, done: (then) => then?.() };

/* Smooth wheel on a mouse under the journey. On the journey each gesture is taken by steps.js instead. */
const lenis = fine && !calm ? new Lenis({ autoRaf: true, virtualScroll: ({ event }) => !event.defaultPrevented }) : null;
function move(y) {
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: 'instant' });
}

const story = createStory({ move, aim: () => lenis?.targetScroll ?? scrollY });
initForms();
initChain();
initReviews();

onRender((values) => world?.setBooking({
    client: values.client, time: values.time, barber: values.barber, service: values.service,
    price: values.price, pomade: values.pomade, extra: values.extra, total: values.total,
}));

/* ---------- Shop name and colour ---------- */

const shopInput = $('[data-shop-input]');
const shopField = $('[data-shop-field]');
let autoFilled = !shopField?.value;

/* The signs over the two streets are painted for a name of ordinary length: a longer one gets smaller letters. */
function fitSigns() {
    $$('[data-sign]').forEach((sign) => sign.style.setProperty('--letters', Math.max(state.shop.length, 1)));
}

function setShop(name) {
    state.shop = name.trim() || DEFAULT_SHOP;
    if (shopField && autoFilled) shopField.value = name.trim();
    fitSigns();
    store.set('ct.shop', name.trim());
    world?.setShop(state.shop);
    render();
}
shopInput?.addEventListener('input', () => setShop(shopInput.value));
/* The demo form knows the name too: typed there, it goes on every sign as well. */
shopField?.addEventListener('input', () => {
    autoFilled = false;
    if (shopInput) shopInput.value = shopField.value.trim().slice(0, shopInput.maxLength);
    setShop(shopField.value);
});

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

/* data-reveal can say how much of it has to be on screen first: a picture that plays once should not play unseen. */
const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        if (e.intersectionRatio < (Number(e.target.dataset.reveal) || 0.2)) return;
        e.target.classList.add('in');
        seen.unobserve(e.target);
    });
}, { threshold: [0.2, 0.6] });
$$('[data-reveal]').forEach((el) => seen.observe(el));

/* On a small screen the picture cards sit side by side: the bar under them says how many are still to come. */
const extras = $('[data-extras]');
extras?.addEventListener('scroll', () => {
    $('[data-extras-bar]').style.setProperty('--k', extras.scrollLeft / Math.max(extras.scrollWidth - extras.clientWidth, 1));
}, { passive: true });

/* The bar at the top says which part of the page is being read. */
const menu = $$('[data-here]');
function mark(name) {
    menu.forEach((a) => {
        if (a.dataset.here.split(' ').includes(name)) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
    });
}
const reading = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        const stop = e.target.dataset.stop;
        if (e.isIntersecting) mark(stop ? (stop === 'open' ? '' : 'story') : e.target.id);
    });
}, { rootMargin: '-45% 0px -54% 0px' }); // whatever crosses the middle of the screen
$$('[data-stop], .after > section').forEach((el) => reading.observe(el));

if (fine) {
    $$('[data-spot]').forEach((el) => el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--x', `${e.clientX - r.left}px`);
        el.style.setProperty('--y', `${e.clientY - r.top}px`);
    }));
}

/* ---------- The film ---------- */

const sound = createSound();

/* The first screen starts the story with its sound: a tap is what a browser needs, and after it scrolling plays with sound.
   The small speaker beside the trailer turns it off and on again. */
const soundSwitch = $('[data-sound]');
const listen = $('[data-listen]');
let speaker = null; // the film, once it is here
sound.onChange = () => soundSwitch?.setAttribute('aria-pressed', sound.on);
listen?.addEventListener('click', () => { if (speaker && !sound.on) sound.enable(); }); // then the link does the rest
soundSwitch?.addEventListener('click', () => {
    if (sound.on) return sound.disable();
    sound.enable();
    speaker?.hello();
});

/* With motion turned down the stops stay still, with their words on a card. The stops read without the film too. */
const loadFilm = () => (calm || !$('[data-film]') ? null
    : Promise.all([import('./film/director.js'), import('./film/plan.js')]).catch(() => null));

/* Gets the film ready, and answers with what to do once the visitor is in. */
function startFilm([{ createFilm, clock }, { FILMS, shorts }]) {
    const captions = $$('[data-trailer] li').map((line) => ({ text: line.textContent.trim(), of: line.dataset.of }));
    const { films, parts } = story.regroup(FILMS);
    const film = createFilm({ world, sound, films, shorts: shorts(parts, captions), go: story.goTo, phone: story.phone });
    story.attach(world);
    if (!film) return null;
    story.attachFilm(film);
    speaker = film;
    /* Only where there are videos to hear. */
    if (soundSwitch) soundSwitch.hidden = false;
    if (listen) $('span', listen).textContent = 'Watch with sound';
    document.body.classList.toggle('clips', film.clips.length > 0);

    /* The whole story is an extra, and it says how long it takes before anybody starts it. */
    const watch = $('[data-watch]');
    if (watch) {
        $('[data-story-length]', watch).textContent = clock(film.length);
        watch.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            film.whole();
        });
    }

    /* The trailer waits for the camera to arrive at the shop, and gives way to a visitor who has started on something. */
    const atTop = () => document.body.dataset.at === 'open' && scrollY < 40;
    if (!film.trailer) return film.settle;
    shopInput?.addEventListener('focus', film.trailer.stop);
    $('.namer')?.addEventListener('pointerdown', film.trailer.stop); // the name and the colour are on the sign outside
    return () => setTimeout(() => {
        if (atTop() && document.activeElement !== shopInput && !film.playing('open')) film.trailer.start();
        else film.settle();
    }, 2700);
}

/* ---------- The 3D shop ---------- */

/* A processor pretending to be a graphics chip draws a frame a second and holds up the whole page: that counts as none. */
function canDraw() {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const named = gl.getExtension('WEBGL_debug_renderer_info');
    const chip = String(gl.getParameter(named ? named.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|basic render|software/i.test(chip);
}

async function loadWorld() {
    const canvas = $('#world');
    /* The page also reads without the 3D shop: a picture of it, and the words on cards. */
    const flat = () => {
        world = null;
        document.body.classList.add('no3d');
        opening.picture().then(() => opening.done());
    };
    if (!story || !canvas || navigator.connection?.saveData || !canDraw()) return flat();
    if (scrollY > innerHeight || location.hash.length > 1) opening.done(); // on the way to something further down: no waiting for a shop out of sight
    /* The sign, the price list and the bottles are painted with the page's own letters. */
    const letters = document.fonts.load('800 40px Archivo').catch(() => {});
    try {
        const [{ createWorld }, filmParts] = await Promise.all([import('./world/index.js'), loadFilm(), Promise.race([letters, new Promise((go) => { setTimeout(go, 2500); })])]);
        opening.step('files');
        world = await createWorld(canvas, { stops: story.keys, animate: !calm, onStep: opening.step, onFrame: () => story.frame() });
        world.setAccent(accent.toLowerCase());
        world.setShop(state.shop);
        render();
        if (!await world.warm()) return flat();
        let begin = null;
        if (filmParts) begin = startFilm(filmParts);
        else story.attach(world);
        canvas.classList.add('ready');
        opening.done(() => {
            document.body.classList.remove('late');
            world.enter({ fly: scrollY < 40 });
            begin?.();
        });
        if (!document.fonts.check('800 40px Archivo')) letters.then(() => world.refresh());
    } catch {
        flat();
    }
}

/* ---------- Start ---------- */

const savedShop = store.get('ct.shop');
if (savedShop && shopInput) { shopInput.value = savedShop.slice(0, shopInput.maxLength); state.shop = savedShop; if (autoFilled && shopField) shopField.value = savedShop; }
fitSigns();
setAccent(store.get('ct.accent') || '#C69A45');
render();
opening.step('page');
setTimeout(loadWorld); // the words and buttons work first
