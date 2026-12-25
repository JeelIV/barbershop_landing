// Plays a run of scenes like one video that the visitor can also handle like a page. One clock drives the
// camera, the people, the words and the sound, so they can never come apart. Each scene is a chapter: they
// follow one another by themselves, a tab jumps to any of them, and one scroll leaves the whole video.
// A video that has been watched is not played again by itself when the visitor comes back to it.
// Two shorter kinds play on a point that has words of its own: the trailer beside the headline, which starts by
// itself, and a clip of one problem and its fix over the choice of problems.
import gsap from 'gsap';
import { writer } from './words.js';
import { clamp, file, spokenFile, LEAD } from './timing.js';
import { cameraAt } from './camera.js';
import { createSwitch } from './switch.js';
import { volumeAt } from './sound.js';
import { $$, shopProblems, saveShopProblems } from '../state.js';
import clients from './scenes/clients.js';
import clientsFix from './scenes/clients-fix.js';
import quit from './scenes/quit.js';
import quitFix from './scenes/quit-fix.js';
import more from './scenes/more.js';
import moreFix from './scenes/more-fix.js';
import ring from './scenes/ring.js';
import book from './scenes/book.js';
import walkin from './scenes/walkin.js';
import closed from './scenes/closed.js';
import recap from './scenes/recap.js';
import slips from './scenes/slips.js';
import payday from './scenes/payday.js';
import turn from './scenes/turn.js';
import jordan from './scenes/jordan.js';
import site from './scenes/site.js';
import time from './scenes/time.js';
import booked from './scenes/booked.js';
import { calendar, confirm } from './scenes/desk.js';
import { unlock, next, done } from './scenes/barber.js';
import { total, invoice } from './scenes/checkout.js';
import { money, perms, rules, close } from './scenes/owner.js';
import trailerScene from './scenes/trailer.js';
import * as fixes from './scenes/fixes.js';

const cures = Object.fromEntries(Object.entries(fixes).map(([name, scene]) => [`fix-${name}`, scene]));
const SCENES = { ...cures, trailer: trailerScene, clients, 'clients-fix': clientsFix, quit, 'quit-fix': quitFix, more, 'more-fix': moreFix, ring, book, walkin, closed, recap, slips, payday, turn, jordan, site, time, booked, calendar, confirm, unlock, next, done, total, invoice, money, perms, rules, close };
const NAMES = { // chapters that are not one problem
    clients: 'Losing clients', quit: 'Losing your barber', more: 'Every day',
    recap: 'Summary', turn: 'The fix', jordan: 'At home', site: 'Your website', time: 'Pick a time', booked: 'Booked',
    calendar: 'Your calendar', confirm: 'Confirm', unlock: 'The app', next: 'Next up', done: 'Cut done', total: 'Checkout', invoice: 'Invoice',
    money: 'Today’s money', perms: 'Permissions', rules: 'Your shop', close: 'The end',
};
const MODES = { pause: 'Pause', play: 'Play', replay: 'Play again' };
const PATIENCE = 1500; // ms to wait for the sound before starting without it
const BEHIND = 0.8; // seconds the sound may trail the picture (wireless headphones: up to 0.45) before it is started again
const IN_TOWN = new Set(['jordan', 'site', 'time', 'booked', 'fix-book', 'clients-fix', 'quit', 'quit-fix', 'more', 'more-fix']); // these need the streets, the home and the other places built

/* The stops of a film, plus the scene that only makes sense when its four subjects are all there. */
function cast({ key, beats }) {
    const list = [...beats];
    const has = (...keys) => keys.every((k) => beats.some((b) => b.key === k));
    if (has('ring', 'book', 'walkin', 'closed')) list.push({ key: 'recap' });
    let at = 0;
    return list.map((info) => {
        const scene = SCENES[info.key];
        /* id: a scene can be in a clip and in the story, and be new in the one while it is seen in the other. */
        const beat = { ...scene, key: info.key, id: `${key}/${info.key}`, info, at, dip: info.dip ?? scene.dip };
        /* from: when the scene itself begins. The halves of a problem's own video open with a card, and there
           the problem need not linger: the next card says what follows. */
        beat.own = scene.length - (info.half === 'problem' ? 0.5 : 0);
        beat.from = at + (info.half ? LEAD : 0);
        beat.length = beat.from - at + beat.own;
        at += beat.length;
        return beat;
    });
}

/* The music drops while somebody is speaking. `voices` are [from, to] in seconds; in a hush it stops altogether. */
/* hit: it does not creep in, it is there at once: a fix begins on this note. */
function duck(from, to, voices, hushes, hit) {
    const HIGH = 0.32;
    const LOW = 0.1;
    const merged = [];
    voices.filter(([a, b]) => b > from && a < to).forEach(([a, b]) => {
        const last = merged[merged.length - 1];
        if (last && a - last[1] < 0.8) last[1] = b;
        else merged.push([a, b]);
    });
    const points = hit ? [[from, 0.36], [from + 0.1, 0.36], [from + 0.32, LOW]] : [[from, 0], [from + 0.25, HIGH]];
    merged.forEach(([a, b]) => points.push(...(hit && a < from ? [] : [[a - 0.25, HIGH], [a, LOW]]), [b, LOW], [b + 0.4, HIGH]));
    points.push([to - 0.7, HIGH], [to + 0.7, 0]);
    /* Keep the times in order when a voice starts or ends right at an edge. */
    let last = from;
    let ordered = points.map(([t, v]) => [(last = Math.max(t, last)), v]);
    hushes.filter(([a, b]) => b > from && a < to).forEach(([a, b]) => {
        ordered = [
            ...ordered.filter(([t]) => t < a - 0.35), [a - 0.35, volumeAt(ordered, a - 0.35)], [a, 0],
            [b, 0], [b + 0.6, volumeAt(ordered, b + 0.6)], ...ordered.filter(([t]) => t > b + 0.6),
        ];
    });
    return ordered;
}

const plain = (text) => text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
/* The sentences of a scene as the page has them, in the order they are spoken. */
/* A problem is read whole: what happens, and what it costs. Turning to the fix starts with a line of its own.
   In the other chapters the narrator reads the heading and sometimes the line under it, and the rest of a stop's
   words are for the plain page (reduced motion, no 3D, screen readers). */
const problem = (i) => [i.title, i.body, i.tag].filter(Boolean);
const every = (i) => [i.title, ...i.body.split(/\n+/)]; // a part told in seconds: the heading, then a line for each scene
const PAGE = {
    clients: every, 'clients-fix': every, quit: every, 'quit-fix': every, more: every, 'more-fix': every,
    ring: problem, book: problem, walkin: problem, closed: problem, slips: problem, payday: problem,
    turn: (i) => ['There is a simpler way to run your shop.', i.title, i.body],
    recap: () => [],
    ...Object.fromEntries(Object.keys(fixes).map((name) => [`fix-${name}`, problem])),
};
/* If somebody has edited the words since they were recorded, the scene shows the new ones and
   the narrator keeps quiet: what is heard is never different from what is read. */
const recorded = (beat) => {
    if (!beat.say.clip) return false;
    const page = (PAGE[beat.key] ?? ((i) => [i.title, i.body].slice(0, beat.say.text.length)))(beat.info);
    if ([problem, every].includes(PAGE[beat.key]) && page.length !== beat.say.text.length) return false;
    return page.every((text, i) => plain(text ?? '') === plain(beat.say.text[i] ?? ''));
};

/* What is heard while a card crosses the screen: a heavy step for the problem, a bright one for the fix. */
const CARDS = {
    problem: [{ url: file('thud'), at: 0.05, volume: 0.34 }, { url: file('the-problem-voice'), at: 0.14 }],
    fix: [{ url: file('whoosh'), at: -0.4, volume: 0.32 }, { url: file('chime'), at: 0, volume: 0.32 }, { url: file('shimmer'), at: 0.3, volume: 0.2 }, { url: file('the-fix-voice'), at: 0.14 }],
};

function compose(film) {
    const beats = cast(film);
    const length = beats.reduce((sum, b) => sum + b.length, 0);
    const spoken = beats.filter(recorded);
    const voices = beats.flatMap((b) => [
        ...(b.info.half ? [[b.at, b.from - 0.1]] : []),
        ...(spoken.includes(b) ? b.say.from.map((from, i) => [b.from + from - 0.05, b.from + b.say.to[i]]) : []),
    ]);
    const sounds = beats.flatMap((b) => [
        ...(CARDS[b.info.half] ?? []).map((cue) => ({ ...cue, at: Math.max(b.at + cue.at, 0) })),
        ...(spoken.includes(b) ? [{ url: spokenFile(b.say.clip), at: b.from + b.say.at }] : []),
        ...b.sounds.map((cue) => ({
            ...cue,
            at: b.from + cue.at,
            end: cue.end === undefined ? undefined : b.from + cue.end,
            volume: Array.isArray(cue.volume) ? cue.volume.map(([t, v]) => [b.from + t, v]) : cue.volume,
        })),
    ]);
    /* One music bed runs under every stretch of scenes that asks for it. */
    const beds = [];
    beats.forEach((b) => {
        const name = b.music ?? (['slips', 'payday'].includes(b.key) ? 'money' : 'problems');
        const last = beds[beds.length - 1];
        if (last?.name === name) last.to = b.at + b.length;
        else beds.push({ name, from: b.at + (b.switch ?? 0), to: b.at + b.length, hit: b.switch !== undefined });
    });
    const hushes = beats.filter((b) => b.hush).map((b) => b.hush.map((t) => b.from + t));
    beds.forEach(({ name, from, to, hit }) => sounds.push({ url: file(`${name}-music`), at: from, end: to + 0.8, volume: duck(from, to, voices, hushes, hit) }));
    return { beats, length, sounds, host: film.host ?? film.key, title: film.title, problem: film.problem, next: film.next ?? '', then: film.then, cut: film.cut, story: film.story, front: film.front };
}

export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;

export function createFilm({ world, sound, films, shorts, go, phone }) {
    const layer = document.querySelector('[data-film]');
    if (!layer || !films.length) return null;
    const find = (name) => layer.querySelector(`[data-film-${name}]`);
    const [words, chapters, dip, end, next] = ['words', 'chapters', 'dip', 'end', 'next'].map(find);
    const soundButton = find('sound');
    const over = createSwitch(find('before'));
    const { brand } = layer.dataset;
    const playButton = find('play');
    const backButton = document.querySelector('[data-film-back]');
    const goNext = find('go'); // jumps up when a video is over: scroll on
    const offers = find('after'); // ... and what a clip offers when it is over
    const trailerButton = document.querySelector('[data-trailer-toggle]');
    const stage = document.querySelector('[data-stage]');

    const scenes = new Map([...films, ...shorts].map((film) => [film.key, compose(film)]));
    const story = films.filter((film) => !film.front).map((film) => film.key);
    const opening = films.filter((film) => film.front).map((film) => film.key); // plays before the choice of problems
    const clips = shorts.filter((film) => film.problem).map((film) => film.problem);
    const doors = films.find((f) => f.doors)?.doors;
    if (doors) end.append(doors);

    const problems = story.flatMap((name) => scenes.get(name).beats).filter((b) => b.info.name);
    const told = new Set(); // chapters whose words have all been said once
    const picked = new Set(); // problems whose clip has been opened
    const answers = shopProblems(); // does this happen in your shop: the problem's name, or false

    let key = null;
    let scene = null;
    let master = null;
    let writers = [];
    let boxes = [];
    let cards = null;
    let chips = [];
    let current = 0;
    let t = 0;
    let last = 0;
    let running = false; // the clock is moving
    let waiting = false; // holding a first frame until the sound has arrived
    let run = 0;         // changes whenever the film restarts, so a late download does nothing
    let cutAt = -1e9;    // when a chapter was chosen, so it can come up out of black
    let fixing = null;   // the chapter somebody left to look at its fix
    let asked = null;    // the chapter somebody asked for before its film was on screen
    let revisit = false; // the chapter is shown again, complete, and not played
    let touched = false; // the visitor is using the phone: its screen is theirs
    let building = false; // holding the clock until the town is built
    let saying = '';     // which sentence an upright phone is showing

    /* The last moment of a chapter, where everything it has said is still on screen. */
    const edge = (i) => scene.beats[i].at + scene.beats[i].length - 0.02;
    const resting = () => !running && t >= edge(current) - 0.03;
    /* Is it the trailer beside the headline? */
    const beside = () => scene?.host === 'open';

    /* Builds the words of every scene on one timeline, and a tab for every chapter. */
    function write() {
        master = gsap.timeline({ paused: true });
        writers = [];
        boxes = [];
        chips = scene.beats.map((beat, i) => {
            const box = document.createElement('div');
            box.className = `beat beat-${beat.key}`;
            words.append(box);
            const w = writer(box);
            beat.words(w, beat.info, {
                say: beat.say,
                end: beat.key === 'turn' && end.firstElementChild ? end : null,
                problems: scene.beats.filter((b) => b.info.name).map((b) => ({ key: b.key, name: b.info.name })),
                before: scene.beats[i - 1]?.info, // the words of the chapter this one answers
                brand,
            });
            master.add(w.timeline, beat.from);
            writers.push(w);
            boxes.push(box);

            const name = beat.info.chapter || beat.info.name || (beat.switch ? `With ${brand}` : NAMES[beat.key]) || `Part ${i + 1}`;
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.dataset.chapter = i;
            chip.setAttribute('aria-label', name);
            if (beat.info.half) chip.dataset.half = beat.info.half;
            if (beat.switch) chip.dataset.with = '';
            chip.innerHTML = '<b></b><span></span><i></i>';
            chip.querySelector('b').textContent = i + 1;
            chip.querySelector('span').textContent = name;
            chapters.append(chip);
            return chip;
        });
        /* The cards lie over both halves. */
        const halves = scene.beats.filter((beat) => beat.info.half);
        if (halves.length) {
            const box = document.createElement('div');
            box.className = 'half-cards';
            words.append(box);
            const w = writer(box);
            halves.forEach((beat) => w.card(beat.info, beat.at, beat.from));
            w.move();
            master.add(w.timeline, 0);
            writers.push(w);
            cards = box;
        }
        paint();
    }

    function unwrite() {
        master?.kill();
        master = null;
        boxes.forEach((box) => box.remove());
        cards?.remove();
        cards = null;
        chapters.replaceChildren();
        gsap.set(end, { clearProps: 'all' });
        writers = [];
        boxes = [];
        chips = [];
    }

    /* Shows what the visitor has ticked: the pressed chips, the count, and where "how it's fixed" leads. */
    function paint() {
        const yes = problems.filter((b) => answers[b.key]);
        $$('[data-check]', words).forEach((chip) => chip.setAttribute('aria-pressed', Boolean(answers[chip.dataset.check])));
        const here = yes.filter((b) => scene.beats.includes(b));
        const text = { day: `${here.length} of these happen in your shop.`, all: `${yes.length} of ${problems.length} happen in your shop.` };
        $$('[data-tally]', words).forEach((node) => {
            const kind = node.dataset.tally;
            node.textContent = text[kind];
            /* The count of this video's own problems keeps its link even when nothing is ticked. */
            if (kind === 'day') node.hidden = !here.length;
            else (node.closest('.film-mine') ?? node).hidden = !yes.length;
        });
        const go = words.querySelector('[data-fix]');
        if (go) {
            const to = here.find((b) => b.info.fix)?.info.fix ?? 'jordan';
            go.dataset.fix = to;
            go.href = `#stop-${to}`;
        }
    }

    /* Says that a problem does, or does not, happen in the visitor's shop. The demo form writes it down. */
    function answer(name, yes) {
        answers[name] = yes && problems.find((b) => b.key === name).info.name;
        /* Kept in the order of the story, whichever was ticked first. */
        saveShopProblems(Object.fromEntries(problems.filter((b) => b.key in answers).map((b) => [b.key, answers[b.key]])));
    }

    function label() {
        const text = sound.on ? 'Sound on' : 'Turn sound on';
        soundButton.setAttribute('aria-pressed', sound.on);
        soundButton.setAttribute('aria-label', text);
        soundButton.querySelector('span').textContent = text;
    }

    function quiet() {
        run++;
        waiting = false;
        sound.stop();
    }

    async function startSound() {
        if (!sound.on || !scene || !running || building) return;
        const mine = run;
        const playing = scene;
        waiting = t - scene.beats[current].at < 0.05;
        const patience = setTimeout(() => { if (mine === run) waiting = false; }, PATIENCE);
        try {
            await sound.load(playing.sounds.map((cue) => cue.url));
        } catch {
            waiting = false; // the film still plays, quietly
            return;
        } finally {
            clearTimeout(patience);
        }
        if (mine !== run) return;
        waiting = false;
        last = performance.now();
        sound.play(playing.sounds, t);
    }

    /* The streets and Jordan's home take a moment to build. Usually it has happened long before anybody needs
       them; if not, the clock stands still at the chapter that does. */
    function needTown() {
        building = false;
        if (!IN_TOWN.has(scene.beats[current].key) || world.prepared) return;
        const mine = scene;
        building = true;
        quiet();
        world.prepare().catch(() => {}).then(() => {
            if (scene !== mine || !building) return;
            building = false;
            last = performance.now();
            startSound();
        });
    }

    /* Goes to a chapter: from its start and playing, or complete and still. */
    function show(i, play, { cut = true, moment } = {}) {
        quiet();
        over.reset();
        current = i;
        running = play;
        revisit = !play;
        touched = false;
        saying = '';
        t = play ? scene.beats[i].from + (scene.beats[i].moments?.[moment] ?? scene.beats[i].at - scene.beats[i].from) : edge(i);
        if (!play) told.add(scene.beats[i].id);
        last = performance.now();
        if (cut) cutAt = last;
        needTown();
        startSound();
    }

    /* Time passes. At the end of a chapter the next one follows; the last one stays. */
    function advance(dt) {
        /* What the next chapter needs is built while this one plays, a little at a time. */
        const next = scene.beats[current + 1];
        if (next && !world.prepared && IN_TOWN.has(next.key) && t - scene.beats[current].at > 0.4) world.prepare().catch(() => {});
        let heard = sound.time();
        /* The sound was away for a while (a phone call, a loudspeaker asleep): it joins the picture where that is now. */
        if (heard !== null && t - heard > BEHIND) {
            sound.play(scene.sounds, t);
            heard = null;
        }
        let to = Math.min(heard === null ? t + dt : Math.max(heard, t), scene.length);
        if (to >= edge(current)) {
            const after = scene.beats[current + 1];
            if (!after) {
                running = false; // the music is left to run out by itself
                to = edge(current);
            } else if (to >= after.at) {
                current++;
                t = to;
                needTown();
            }
        }
        t = to;
    }

    /* Where the picture stands: a part seen before may rest on an earlier, better moment than its last. */
    const picture = () => {
        const beat = scene.beats[current];
        return revisit && !running && beat.rest !== undefined ? beat.rest : t - beat.from;
    };

    /* What the camera and the shop are doing right now. */
    function frameAt(aspect) {
        const beat = scene.beats[current];
        /* A fix opens on a photograph of its first moment: for one frame the shop has to stand still for it. */
        const local = over.wants(beat, picture()) ? 0 : Math.max(picture(), 0);
        return {
            ...cameraAt(beat, local, aspect),
            station: typeof beat.station === 'function' ? beat.station(local) : beat.station ?? beat.key,
            door: beat.door?.(local) ?? 0,
            act: { ring: 0, look: 0, snip: 1, quiet: true, ...beat.act(local) },
        };
    }

    /* A cut to another time of day goes through black, or through morning light. */
    function fade(now) {
        let dark = clamp(1 - (now - cutAt) / 280);
        let light = 0;
        scene.beats.forEach((beat, i) => {
            const around = (moment) => clamp(1 - Math.abs(t - moment) / 0.35);
            if (beat.dip && (i === current || (running && i === current + 1))) dark = Math.max(dark, around(beat.at));
            if (beat.flash !== undefined && i === current) light = Math.max(light, around(beat.from + beat.flash));
        });
        dip.style.background = light > dark ? '#fff6e3' : '#05070f';
        dip.style.opacity = Math.max(dark, light).toFixed(3);
    }

    /* Called by the 3D shop before it draws each frame. */
    function tick(aspect) {
        const now = performance.now();
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        if (running && !waiting && !building) advance(dt);

        const beat = scene.beats[current];
        const local = t - beat.from; // below nothing while a card says what is coming
        const final = scene.beats.length - 1;
        if (local >= beat.say.end) told.add(beat.id);
        boxes.forEach((box, i) => box.classList.toggle('on', i === current));
        writers.slice(0, current + 1).forEach((w) => w.move());
        if (running && local > 0.5) writers.every((w) => w.move(1)); // the chapters to come, one line with every picture
        master.time(t);
        if (!touched) phone?.screen((local < 0 ? null : beat.screen?.(picture())) ?? null);
        /* The sentence being said now; on an upright phone the others step aside. */
        const spoken = Math.min(Math.max(beat.say.from.filter((from) => local >= from - 0.1).length - 1, 0), 2);
        if (saying !== `${current}:${spoken}`) {
            saying = `${current}:${spoken}`;
            $$('[data-say]', boxes[current]).forEach((node) => node.classList.toggle('now', Number(node.dataset.say) === spoken));
        }
        chips.forEach((chip, i) => {
            chip.classList.toggle('seen', told.has(scene.beats[i].id));
            if (i === current) chip.setAttribute('aria-current', 'step');
            else chip.removeAttribute('aria-current');
            chip.lastElementChild.style.scale = `${i === current ? clamp((t - beat.at) / beat.length) : 0} 1`;
        });
        const mode = running ? 'pause' : resting() ? 'replay' : 'play';
        if (playButton.dataset.mode !== mode) {
            playButton.dataset.mode = mode;
            playButton.setAttribute('aria-label', MODES[mode]);
        }
        if (beside()) trailerState(mode);

        layer.dataset.half = beat.info.half ?? '';
        layer.classList.toggle('settled', Boolean(scene.cut) && current > 0); // the sound button has been seen by now
        layer.dataset.shade = [beat.shade].flat().findLast((s) => Math.max(local, 0) >= s.from)?.side ?? 'none';
        layer.classList.toggle('carded', local >= (beat.card ?? Infinity)); // the hint makes room
        /* The way on is offered once the video has said everything, or whenever it is stopped. */
        if (next.textContent !== scene.next) next.textContent = scene.next;
        layer.classList.toggle('told', !running || (current === final && local >= beat.say.end));
        /* Just finished, not merely come back to: then the card says to scroll on (on a phone it takes the tabs' place). */
        layer.classList.toggle('done', !running && !revisit && current === final && resting());
        fade(now);
        return frameAt(aspect);
    }

    /* The trailer's own button: how far it is, and pause, play or play again. */
    function trailerState(mode) {
        const k = mode === 'replay' ? 1 : (t / scene.length).toFixed(3);
        trailerButton.style.setProperty('--k', k);
        const text = `${MODES[mode]}: ${scene.title}`;
        if (trailerButton.dataset.mode === mode && trailerButton.getAttribute('aria-label') === text) return;
        trailerButton.dataset.mode = mode;
        trailerButton.setAttribute('aria-label', text);
    }
    /* It is not playing now: the button offers it again. */
    function trailerOver() {
        trailerButton.style.setProperty('--k', 1);
        trailerButton.dataset.mode = 'replay';
        trailerButton.setAttribute('aria-label', `${MODES.replay}: ${scene.title}`);
        stage.inert = false;
        settle();
    }

    /* A quiet moment: the town can be built now, long before a film goes there. */
    function settle() {
        if (world.prepared) return;
        const build = () => { if (!running) world.prepare().catch(() => {}); };
        setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(build) : build()), 900);
    }

    /* What to offer when a clip is over: the next problem that has not been looked at, or the whole story. */
    function offer() {
        const from = clips.indexOf(scene.problem);
        const following = [...clips.slice(from + 1), ...clips.slice(0, from)].find((name) => !picked.has(name));
        const button = offers.querySelector('[data-film-another]');
        button.dataset.filmAnother = following ?? '';
        button.querySelector('span').textContent = following ? `Next: ${scenes.get(`clip-${following}`).beats[0].info.name}` : 'Watch the full story';
    }

    /* Puts a film on the screen, with everything still to be said. */
    function begin(name) {
        halt();
        key = name;
        scene = scenes.get(name);
        current = 0;
        t = 0;
        write();
        layer.classList.add('on');
        layer.classList.toggle('story', Boolean(scene.story));
        layer.dataset.kind = scene.problem ? 'clip' : beside() ? 'trailer' : 'film'; // stays while it fades out
        label();
    }

    function halt({ cut = false } = {}) {
        if (!key) return;
        quiet();
        if (beside()) trailerOver();
        if (scene.problem) backButton.hidden = true;
        document.body.classList.remove('trailing', 'clip');
        key = null;
        scene = null;
        running = false;
        touched = false;
        building = false;
        over.reset();
        phone?.screen(null);
        world.film(null, { cut });
        unwrite();
        layer.classList.remove('on', 'done', 'carded', 'told', 'story', 'settled');
        layer.dataset.shade = 'none';
        dip.style.opacity = 0;
    }

    soundButton.addEventListener('click', () => {
        if (sound.on) sound.disable();
        else {
            sound.enable();
            startSound();
        }
        label();
    });
    playButton.addEventListener('click', () => {
        if (!scene) return;
        if (running) {
            running = false;
            quiet();
        } else if (resting()) {
            show(current === scene.beats.length - 1 ? 0 : current, true); // at the end: the whole video again
        } else {
            running = true;
            touched = false;
            revisit = false;
            last = performance.now();
            startSound();
        }
    });
    chapters.addEventListener('click', (e) => {
        const tab = e.target.closest('[data-chapter]');
        if (tab && scene) show(Number(tab.dataset.chapter), true); // a tab plays from there on
    });
    words.addEventListener('click', (e) => {
        if (!scene) return;
        const check = e.target.closest('[data-check]');
        if (check) {
            answer(check.dataset.check, !answers[check.dataset.check]);
            paint();
            return;
        }
        const fix = e.target.closest('[data-fix]');
        if (fix) {
            fixing = { film: key, chapter: current, name: fix.dataset.name, at: fix.dataset.fix };
            running = false;
            quiet(); // the link itself takes the page there
        }
    });
    /* Out of a clip: the choice of problems again, with the keyboard where it was. */
    function leave() {
        const { problem } = scene;
        halt({ cut: true });
        document.querySelector(`[data-clip="${problem}"]`)?.focus({ preventScroll: true });
    }
    backButton?.addEventListener('click', () => {
        if (scene?.problem) return leave();
        backButton.hidden = true;
        if (fixing) go(fixing.film);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && scene?.problem) leave(); });
    offers.querySelector('[data-film-another]').addEventListener('click', (e) => {
        const following = e.currentTarget.dataset.filmAnother;
        if (following) clip(following);
        else whole();
    });
    function holdOrGo() {
        running = !running;
        last = performance.now();
        if (running) startSound();
        else quiet();
    }
    trailerButton?.addEventListener('click', () => (beside() ? holdOrGo() : trailer.start()));
    document.addEventListener('visibilitychange', () => {
        if (!key) return;
        run++;
        waiting = false;
        if (document.hidden) return sound.stop();
        last = performance.now();
        startSound();
    });

    /* One problem and its fix, over the choice of problems. A tap asked for it, so it plays with sound, unless
       the visitor has turned that off. */
    function clip(problem, { mine = false } = {}) {
        const name = `clip-${problem}`;
        if (!scenes.has(name)) return false;
        if (mine) answer(problem, true);
        if (!sound.muted) sound.enable();
        begin(name);
        if (scene.beats.some((b) => IN_TOWN.has(b.key))) world.prepare().catch(() => {}); // the fix comes in seconds
        document.body.classList.add('clip');
        picked.add(problem);
        document.querySelector(`[data-clip="${problem}"]`)?.classList.add('seen');
        offer();
        backButton.hidden = false;
        backButton.textContent = '← All problems';
        show(0, true);
        world.film(tick, { cut: true });
        playButton.focus({ preventScroll: true });
        return true;
    }

    /* The whole story, from the top, even if parts of it have been seen. */
    function whole() {
        if (!sound.muted) sound.enable();
        story.forEach((name) => scenes.get(name).beats.forEach((b) => told.delete(b.id)));
        fixing = null;
        if (key === story[0]) show(0, true);
        else go(scenes.get(story[0]).beats[0].key);
    }

    const trailer = trailerButton && scenes.has('trailer') ? {
        start() {
            begin('trailer');
            document.body.classList.add('trailing');
            stage.inert = true; // its screens are a picture here, not something to tap
            show(0, true, { cut: false });
            world.film(tick, { cut: true });
        },
        stop() { if (beside()) halt({ cut: true }); },
    } : null;
    if (trailer) trailerButton.hidden = false;

    world.hush(); // the film rings the phone itself

    return {
        trailer,
        clip,
        whole,
        settle,
        clips,
        length: story.reduce((sum, name) => sum + scenes.get(name).length, 0),
        has: (name) => scenes.has(name),
        /* Is something playing on this point of the page? */
        playing: (stop) => key !== null && scene.host === stop,
        /* `back`: the visitor came up from below. A video starts where the visitor has not been yet; one that
           has been seen, or is come back to from below, shows the last part they saw, complete. */
        play(name, { back = false } = {}) {
            if (key === name) return;
            begin(name);
            const following = opening[opening.indexOf(name) + 1 || opening.length] ?? (scene.front && document.getElementById('stop-pick') ? 'pick' : story[story.indexOf(name) + 1]);
            const after = [scene.then, 'pricing'].find((id) => id && document.getElementById(id)) ?? 'demo';
            goNext.href = `#${following ? `stop-${following}` : after}`;
            goNext.querySelector('small').textContent = scene.next.replace(/^Scroll /, '');
            const arrive = { cut: Boolean(scene.cut) };
            const unseen = scene.beats.findIndex((b) => !told.has(b.id));
            const final = scene.beats.length - 1;
            if (fixing?.film === name) show(fixing.chapter, false, arrive);
            else if (asked?.film === name) show(asked.chapter, true, { ...arrive, moment: asked.moment });
            else if (back) show(unseen > 0 ? unseen - 1 : final, false, arrive);
            else if (unseen < 0) show(final, false, arrive);
            else show(unseen, true, arrive);
            asked = null;
            if (fixing?.film === name) fixing = null;
            world.film(tick, arrive);
        },
        /* A link to one chapter, or a moment in it: played at once if its video is on screen, otherwise when the page gets there. */
        ask(name, chapter, moment) {
            if (key === name) show(chapter, true, { moment });
            else asked = { film: name, chapter, moment };
        },
        /* The visitor has touched the phone: stop, and leave its screen to them. */
        hold() {
            if (!scene) return;
            touched = true;
            running = false;
            quiet();
        },
        /* Sound has just been switched on away from a video: one small pop says that it works. */
        hello() {
            const cue = { url: file('pop'), at: 0, volume: 0.5 };
            if (key) return startSound(); // the trailer is playing: it simply gets its sound
            sound.load([cue.url]).then(() => { if (!key) sound.play([cue]); }).catch(() => {});
        },
        /* Which point the page is on: the way back is offered where a fix link led. */
        at(stop) {
            if (stop !== 'open') settle();
            if (!backButton) return;
            /* The fix may be a chapter inside another film: then it is that film's stop. */
            const holds = (name) => scenes.get(name)?.beats.some((b) => b.key === fixing.at);
            backButton.hidden = !(fixing && (stop === fixing.at || (stop !== fixing.film && holds(stop))));
            if (!backButton.hidden) backButton.textContent = `← Back to ${fixing.name}`;
        },
        stop: halt,
        /* After the shop has been drawn: words that belong to a thing in it stay on that thing. */
        sync() {
            if (!scene) return;
            if (beside() && !running && resting()) return halt(); // over: the first screen as it was
            /* On an upright phone the trailer's labels stay under the headline. */
            const above = beside() && innerWidth < 900 && innerHeight >= innerWidth ? document.querySelector('.lede') : null;
            const roof = above ? above.getBoundingClientRect().bottom + 8 : 0;
            const beat = scene.beats[current];
            const local = t - beat.from;
            over.photograph(world.canvas, world.whole);
            over.draw(beat, local);
            for (const pin of writers[current].pins) {
                if (local < pin.from || local >= pin.to) continue;
                const p = world.project(pin.where(local));
                const half = pin.node.offsetWidth / 2 + 10;
                const tall = pin.node.offsetHeight;
                let x = clamp(p.x, half, innerWidth - half);
                /* Under the buttons with the parts, however large it is. */
                const over = innerHeight < 560 ? 0 : 134 + tall;
                let y = clamp(p.y, roof ? roof + tall : Math.max(Math.min(190, innerHeight * 0.3), over), innerHeight - 90);
                /* A label never lies on the words, nor under the scroll hint. */
                const hits = (r) => r.width && x + half > r.left && x - half < r.right && y > r.top - 6 && y - tall < r.bottom + 6;
                for (const word of pin.beside?.children ?? []) {
                    const r = word.getBoundingClientRect();
                    if (hits(r) && r.right + half * 2 < innerWidth) x = r.right + half;
                }
                const under = next.getBoundingClientRect();
                if (hits(under)) y = under.top - 8;
                /* On a phone the sound button hangs in the picture: a label goes below it. */
                const button = soundButton.getBoundingClientRect();
                if (hits(button)) y = button.bottom + 8 + tall;
                pin.node.style.translate = `calc(${x.toFixed(1)}px - 50%) calc(${y.toFixed(1)}px - 100%)`;
                pin.node.style.rotate = pin.shake?.(local) ? `${(Math.sin(local * 58) * 2.6).toFixed(2)}deg` : '0deg';
            }
        },
    };
}
