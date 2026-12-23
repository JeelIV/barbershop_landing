// Plays a run of scenes like one video that the visitor can also handle like a page. One clock drives the
// camera, the people, the words and the sound, so they can never come apart. Each scene is a chapter: a
// scroll or a click moves to it, and one that has been told already is shown complete, not played again.
import gsap from 'gsap';
import { writer } from './words.js';
import { clamp, file } from './timing.js';
import { cameraAt } from './camera.js';
import { volumeAt } from './sound.js';
import { $$, fine, shopProblems, saveShopProblems } from '../state.js';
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

const SCENES = { ring, book, walkin, closed, recap, slips, payday, turn, jordan, site, time, booked, calendar, confirm, unlock, next, done, total, invoice, money, perms, rules, close };
const NAMES = { // chapters that are not one problem
    recap: 'Summary', turn: 'The fix', jordan: 'At home', site: 'Your website', time: 'Pick a time', booked: 'Booked',
    calendar: 'Your calendar', confirm: 'Confirm', unlock: 'The app', next: 'Next up', done: 'Cut done', total: 'Checkout', invoice: 'Invoice',
    money: 'Today’s money', perms: 'Permissions', rules: 'Your shop', close: 'The end',
};
const MODES = { pause: 'Pause', play: 'Play', replay: 'Play this part again' };
const PATIENCE = 1500; // ms to wait for the sound before starting without it

/* The stops of a film, plus the scene that only makes sense when its four subjects are all there. */
function cast(beats) {
    const list = [...beats];
    const has = (...keys) => keys.every((k) => beats.some((b) => b.key === k));
    if (has('ring', 'book', 'walkin', 'closed')) list.push({ key: 'recap' });
    let at = 0;
    return list.map((info) => {
        const scene = SCENES[info.key];
        const beat = { ...scene, key: info.key, info, at };
        at += scene.length;
        return beat;
    });
}

/* The music drops while somebody is speaking. `voices` are [from, to] in seconds; in a hush it stops altogether. */
function duck(from, to, voices, hushes) {
    const HIGH = 0.32;
    const LOW = 0.1;
    const merged = [];
    voices.filter(([a, b]) => b > from && a < to).forEach(([a, b]) => {
        const last = merged[merged.length - 1];
        if (last && a - last[1] < 0.8) last[1] = b;
        else merged.push([a, b]);
    });
    const points = [[from, 0], [from + 0.25, HIGH]];
    merged.forEach(([a, b]) => points.push([a - 0.25, HIGH], [a, LOW], [b, LOW], [b + 0.4, HIGH]));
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
const solved = (i) => [i.title, i.body, i.fixes ? `This fixes: ${i.fixes}.` : '', i.tag]; // screens that fix a problem
const PAGE = { turn: (i) => [null, i.title, i.body], recap: () => [], site: solved, time: solved, booked: solved, calendar: solved, total: solved, money: solved };
/* If somebody has edited the words since they were recorded, the scene shows the new ones and
   the narrator keeps quiet: what is heard is never different from what is read. */
const recorded = (beat) => (PAGE[beat.key] ?? ((i) => [i.title, i.body, i.tag]))(beat.info)
    .every((text, i) => text === null || plain(text) === plain(beat.say.text[i] ?? ''));

function compose(film) {
    const beats = cast(film.beats);
    const length = beats.reduce((sum, b) => sum + b.length, 0);
    const spoken = beats.filter(recorded);
    const voices = spoken.flatMap((b) => b.say.from.map((from, i) => [b.at + from - 0.05, b.at + b.say.to[i]]));
    const sounds = beats.flatMap((b) => [
        ...(spoken.includes(b) ? [{ url: file(`${b.say.clip}-voice`), at: b.at + b.say.at }] : []),
        ...b.sounds.map((cue) => ({
            ...cue,
            at: b.at + cue.at,
            end: cue.end === undefined ? undefined : b.at + cue.end,
            volume: Array.isArray(cue.volume) ? cue.volume.map(([t, v]) => [b.at + t, v]) : cue.volume,
        })),
    ]);
    /* One music bed runs under every stretch of scenes that asks for it. */
    const beds = [];
    beats.forEach((b) => {
        const name = b.music ?? (['slips', 'payday'].includes(b.key) ? 'money' : 'problems');
        const last = beds[beds.length - 1];
        if (last?.name === name) last.to = b.at + b.length;
        else beds.push({ name, from: b.at, to: b.at + b.length });
    });
    const hushes = beats.filter((b) => b.hush).map((b) => b.hush.map((t) => b.at + t));
    beds.forEach(({ name, from, to }) => sounds.push({ url: file(`${name}-music`), at: from, end: to + 0.8, volume: duck(from, to, voices, hushes) }));
    return { beats, length, sounds, next: film.next, cut: film.cut, town: film.town, story: film.story };
}

export function createFilm({ world, sound, films, go, phone }) {
    const layer = document.querySelector('[data-film]');
    if (!layer || !films.length) return null;
    const find = (name) => layer.querySelector(`[data-film-${name}]`);
    const [words, chapters, dip, end, next] = ['words', 'chapters', 'dip', 'end', 'next'].map(find);
    const soundButton = find('sound');
    const playButton = find('play');
    const backButton = document.querySelector('[data-film-back]');

    const scenes = new Map(films.map((film) => [film.key, compose(film)]));
    const doors = films.find((f) => f.doors)?.doors;
    if (doors) end.append(doors);

    const every = [...scenes.values()].flatMap((s) => s.beats);
    const problems = every.filter((b) => b.info.name);
    const told = new Set(); // chapters whose words have all been said once
    const answers = shopProblems(); // does this happen in your shop: the problem's name, or false

    let key = null;
    let scene = null;
    let master = null;
    let writers = [];
    let boxes = [];
    let chips = [];
    let current = 0;
    let t = 0;
    let last = 0;
    let running = false; // the clock is moving
    let through = false; // play on over chapters already told, after "play again"
    let waiting = false; // holding a first frame until the sound has arrived
    let run = 0;         // changes whenever the film restarts, so a late download does nothing
    let cutAt = -1e9;    // when a chapter was chosen, so it can come up out of black
    let busyUntil = 0;   // the visitor is using the buttons under the words: do not move on yet
    let held = false;    // ... and the chapter is over, waiting for them
    let fixing = null;   // the chapter somebody left to look at its fix
    let asked = null;    // the chapter somebody asked for before its film was on screen
    let revisit = false; // the chapter is shown again, complete, and not played
    let touched = false; // the visitor is using the phone: its screen is theirs
    let building = false; // holding the clock until the town is built
    let saying = '';     // which sentence an upright phone is showing

    /* The last moment of a chapter, where everything it has said is still on screen. */
    const edge = (i) => scene.beats[i].at + scene.beats[i].length - 0.02;
    const resting = () => !running && t >= edge(current) - 0.03;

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
            beat.words(w, beat.info, { say: beat.say, end: beat.key === 'turn' && end.firstElementChild ? end : null });
            master.add(w.tl, beat.at);
            writers.push(w);
            boxes.push(box);

            const name = beat.info.name || NAMES[beat.key] || `Part ${i + 1}`;
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.dataset.chapter = i;
            chip.setAttribute('aria-label', name);
            chip.innerHTML = '<b></b><span></span><i></i>';
            chip.querySelector('b').textContent = i + 1;
            chip.querySelector('span').textContent = name;
            chapters.append(chip);
            return chip;
        });
        paint();
    }

    function unwrite() {
        master?.kill();
        master = null;
        writers.forEach((w) => w.revert());
        boxes.forEach((box) => box.remove());
        chapters.replaceChildren();
        gsap.set(end, { clearProps: 'all' });
        writers = [];
        boxes = [];
        chips = [];
    }

    /* Shows the visitor's own answers: the pressed buttons and the running count. */
    function paint() {
        const yes = problems.filter((b) => answers[b.key]);
        boxes.forEach((box, i) => {
            const own = scene.beats[i].key;
            $$('[data-answer]', box).forEach((button) => {
                button.setAttribute('aria-pressed', own in answers && (button.dataset.answer === 'yes') === Boolean(answers[own]));
            });
        });
        const today = yes.filter((b) => scene.beats.includes(b)).length;
        const text = {
            'so-far': `${yes.length} of ${problems.length} so far`,
            day: `You said ${today} of these happen in your shop.`,
            all: `${yes.length} of ${problems.length} happen in your shop.`,
        };
        $$('[data-tally]', words).forEach((node) => {
            const kind = node.dataset.tally;
            node.textContent = text[kind];
            (node.closest('.film-mine') ?? node).hidden = !(kind === 'day' ? today : yes.length);
        });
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

    /* Goes to a chapter: from its start and playing, or complete and still. */
    function show(i, play, { cut = true } = {}) {
        quiet();
        held = false;
        busyUntil = 0;
        current = i;
        running = play;
        revisit = !play;
        touched = false;
        saying = '';
        t = play ? scene.beats[i].at : edge(i);
        if (!play) told.add(scene.beats[i].key);
        last = performance.now();
        if (cut) cutAt = last;
        startSound();
    }

    /* One scroll, swipe or arrow key. False when there is no chapter that way, so the page moves on. */
    function step(dir) {
        if (!scene) return false;
        const i = current + dir;
        if (i < 0 || i >= scene.beats.length) return false;
        through = false;
        show(i, dir > 0 && !told.has(scene.beats[i].key));
        return true;
    }

    /* Time passes. At the end of a chapter the next one follows, unless it has been told already. */
    function advance(dt) {
        const heard = sound.time();
        let to = Math.min(heard === null ? t + dt : Math.max(heard, t), scene.length);
        if (to >= edge(current)) {
            const after = scene.beats[current + 1];
            if (after && (through || !told.has(after.key))) {
                if (performance.now() < busyUntil) {
                    held = true;
                    running = false;
                    to = edge(current);
                    quiet();
                } else if (to >= after.at) current++;
            } else {
                running = false;
                to = edge(current);
                if (after) quiet(); // at the very end the music is left to run out by itself
            }
        }
        t = to;
    }

    /* Where the picture stands: a part seen before may rest on an earlier, better moment than its last. */
    const picture = () => {
        const beat = scene.beats[current];
        return revisit && !running && beat.rest !== undefined ? beat.rest : t - beat.at;
    };

    /* What the camera and the shop are doing right now. */
    function frameAt(aspect) {
        const beat = scene.beats[current];
        const local = picture();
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
            if (beat.flash !== undefined && i === current) light = Math.max(light, around(beat.at + beat.flash));
        });
        dip.style.background = light > dark ? '#fff6e3' : '#05070f';
        dip.style.opacity = Math.max(dark, light).toFixed(3);
    }

    /* Called by the 3D shop before it draws each frame. */
    function tick(aspect) {
        const now = performance.now();
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        if (held && now >= busyUntil) {
            held = false;
            running = true;
            startSound();
        }
        if (running && !waiting && !building) advance(dt);

        const beat = scene.beats[current];
        const local = t - beat.at;
        const final = scene.beats.length - 1;
        if (local >= beat.say.end) told.add(beat.key);
        boxes.forEach((box, i) => box.classList.toggle('on', i === current));
        master.time(t);
        if (!touched) phone?.screen(beat.screen?.(picture()) ?? null);
        /* The sentence being said now; on an upright phone the others step aside. */
        const spoken = Math.min(Math.max(beat.say.from.filter((from) => local >= from - 0.1).length - 1, 0), 2);
        if (saying !== `${current}:${spoken}`) {
            saying = `${current}:${spoken}`;
            $$('[data-say]', boxes[current]).forEach((node) => node.classList.toggle('now', Number(node.dataset.say) === spoken));
        }
        chips.forEach((chip, i) => {
            chip.classList.toggle('seen', told.has(scene.beats[i].key));
            if (i === current) chip.setAttribute('aria-current', 'step');
            else chip.removeAttribute('aria-current');
            chip.lastElementChild.style.scale = `${i === current ? clamp(local / beat.length) : 0} 1`;
        });
        const mode = running || held ? 'pause' : resting() ? 'replay' : 'play';
        if (playButton.dataset.mode !== mode) {
            playButton.dataset.mode = mode;
            playButton.setAttribute('aria-label', MODES[mode]);
        }

        layer.dataset.shade = [beat.shade].flat().findLast((s) => local >= s.from)?.side ?? 'none';
        layer.classList.toggle('carded', local >= (beat.card ?? Infinity)); // the hint makes room
        /* The hint appears once everything has been said. */
        const hint = current < final ? 'Scroll for the next one' : scene.next;
        if (next.textContent !== hint) next.textContent = hint;
        layer.classList.toggle('told', !running || local >= beat.say.end);
        layer.classList.toggle('done', !running && current === final && resting());
        fade(now);
        return frameAt(aspect);
    }

    function halt({ cut = false } = {}) {
        if (!key) return;
        quiet();
        key = null;
        scene = null;
        running = false;
        held = false;
        touched = false;
        building = false;
        phone?.screen(null);
        world.film(null, { cut });
        unwrite();
        layer.classList.remove('on', 'done', 'carded', 'told', 'story');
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
        if (running || held) {
            running = false;
            held = false;
            quiet();
        } else if (resting()) {
            through = true;
            show(current, true);
        } else {
            running = true;
            touched = false;
            revisit = false;
            last = performance.now();
            startSound();
        }
    });
    chapters.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-chapter]');
        if (!chip || !scene) return;
        const i = Number(chip.dataset.chapter);
        through = false;
        show(i, !told.has(scene.beats[i].key) || (i === current && resting()));
    });
    words.addEventListener('click', (e) => {
        if (!scene) return;
        const beat = scene.beats[current];
        const answer = e.target.closest('[data-answer]');
        if (answer) {
            answers[beat.key] = answer.dataset.answer === 'yes' ? beat.info.name : false;
            /* Kept in the order of the story, whichever was answered first. */
            saveShopProblems(Object.fromEntries(problems.filter((b) => b.key in answers).map((b) => [b.key, answers[b.key]])));
            paint();
            busyUntil = performance.now() + 1200; // long enough to see the answer land
            return;
        }
        const fix = e.target.closest('[data-fix]');
        if (fix) {
            fixing = { film: key, chapter: current, name: beat.info.name, at: fix.dataset.fix };
            running = false;
            quiet(); // the link itself takes the page there
        }
    });
    /* A pointer moving over the buttons means somebody is about to use them. */
    words.addEventListener('pointermove', (e) => {
        if (fine && e.target.closest('.cap-acts')) busyUntil = performance.now() + 2500;
    });
    words.addEventListener('focusin', (e) => {
        if (e.target.matches(':focus-visible')) busyUntil = performance.now() + 6000;
    });
    backButton?.addEventListener('click', () => {
        backButton.hidden = true;
        if (fixing) go(fixing.film);
    });
    document.addEventListener('visibilitychange', () => {
        if (!key) return;
        run++;
        waiting = false;
        if (document.hidden) return sound.stop();
        last = performance.now();
        startSound();
    });

    world.hush(); // the film rings the phone itself

    return {
        has: (name) => scenes.has(name),
        playing: (name) => key === name,
        /* `back`: the visitor came up from below, so they land on the last chapter, complete. */
        play(name, { back = false } = {}) {
            if (key === name) return;
            halt();
            key = name;
            scene = scenes.get(name);
            current = 0;
            t = 0;
            through = false;
            write();
            layer.classList.add('on');
            layer.classList.toggle('story', Boolean(scene.story));
            label();
            building = Boolean(scene.town) && !world.prepared;
            if (building) {
                const mine = scene;
                world.prepare().catch(() => {}).then(() => {
                    if (scene !== mine) return;
                    building = false;
                    last = performance.now();
                    startSound();
                });
            }
            const arrive = { cut: Boolean(scene.cut) };
            if (asked?.film === name) show(asked.chapter, !told.has(scene.beats[asked.chapter].key), arrive);
            else if (fixing?.film === name) show(fixing.chapter, false, arrive);
            else if (back) show(scene.beats.length - 1, false, arrive);
            else show(0, !told.has(scene.beats[0].key), arrive);
            asked = null;
            if (fixing?.film === name) fixing = null;
            world.film(tick, arrive);
        },
        /* A link to one chapter: shown at once if its film is on screen, otherwise when the page gets there. */
        ask(name, chapter) {
            if (key === name) {
                through = false;
                show(chapter, !told.has(scene.beats[chapter].key));
            } else asked = { film: name, chapter };
        },
        /* The visitor has touched the phone: stop, and leave its screen to them. */
        hold() {
            if (!scene) return;
            touched = true;
            running = false;
            held = false;
            quiet();
        },
        /* "Watch it with sound" means from the top, even if it has been seen. */
        fresh(name) {
            scenes.get(name)?.beats.forEach((b) => told.delete(b.key));
            fixing = null;
            if (key === name) show(0, true);
        },
        step,
        /* Which point the page is on: the way back is offered where a fix link led. */
        at(stop) {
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
            const beat = scene.beats[current];
            const local = t - beat.at;
            for (const pin of writers[current].pins) {
                if (local < pin.from || local >= pin.to) continue;
                const p = world.project(pin.where(local));
                const half = pin.node.offsetWidth / 2 + 10;
                const tall = pin.node.offsetHeight;
                let x = clamp(p.x, half, innerWidth - half);
                let y = clamp(p.y, 190, innerHeight - 90);
                /* A label never lies on the words, nor under the scroll hint. */
                const hits = (r) => r.width && x + half > r.left && x - half < r.right && y > r.top - 6 && y - tall < r.bottom + 6;
                for (const word of pin.beside?.children ?? []) {
                    const r = word.getBoundingClientRect();
                    if (hits(r) && r.right + half * 2 < innerWidth) x = r.right + half;
                }
                const under = next.getBoundingClientRect();
                if (hits(under)) y = under.top - 8;
                pin.node.style.translate = `calc(${x.toFixed(1)}px - 50%) calc(${y.toFixed(1)}px - 100%)`;
                pin.node.style.rotate = pin.shake?.(local) ? `${(Math.sin(local * 58) * 2.6).toFixed(2)}deg` : '0deg';
            }
        },
    };
}
