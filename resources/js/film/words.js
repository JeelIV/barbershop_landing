// The text of a scene: it moves like titles in an edited video, on the same clock as the camera.
import gsap from 'gsap';

/* Puts every word of a line in a window of its own, for it to rise into. GSAP's SplitText does this too, but it measures the
   page for each line, and the words of a whole film are written in the moment it starts. */
const slot = document.createElement('div');
slot.className = 'film-slot';
slot.append(document.createElement('div'));
function windows(node) {
    const found = [];
    const texts = [];
    const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) texts.push(walk.currentNode);
    texts.forEach((text) => text.replaceWith(...text.data.split(/(\s+)/).filter(Boolean).map((part) => {
        if (!part.trim()) return ' ';
        const word = slot.cloneNode(true);
        word.firstChild.textContent = part;
        found.push(word.firstChild);
        return word;
    })));
    return found;
}

const AHEAD = 0.16; // a word starts to rise this long before it is said, so it can be read when it is heard

export function writer(box) {
    /* The words of a scene go on the page at once, but setting them in motion makes the browser measure the page for every
       single one. So that waits in a list: a chapter that comes later is worked off a little at a time. */
    const timeline = gsap.timeline();
    const moves = [];
    const tl = {};
    for (const kind of ['set', 'to', 'fromTo']) tl[kind] = (...args) => { moves.push([kind, args]); return tl; };
    const pins = [];

    function el(className, text = '', parent = box, tag = 'p') {
        const node = document.createElement(tag);
        node.className = className;
        node.textContent = text;
        /* The page already holds these words for screen readers. Buttons and links are not hidden. */
        if (tag === 'p') node.setAttribute('aria-hidden', 'true');
        parent.append(node);
        return node;
    }

    /* Two wordings of one thing: the long one where there is room, the short one on a phone. */
    function either(long, short, parent) {
        el('wide', long, parent, 'span');
        el('slim', short, parent, 'span');
    }

    /* What makes a video part of a website: tap the problems that happen in your shop. It sits on the last
       chapter of a video, which stays put, so there is all the time in the world to use it. */
    function checks(question, list, at, parent, { asked = false } = {}) {
        const acts = el('cap-checks', '', parent, 'div');
        acts.setAttribute('role', 'group');
        acts.setAttribute('aria-label', question);
        /* Where the narrator has not just asked it, the question is written above the chips. */
        if (asked) el('cap-question', question, acts);
        for (const { key, name } of list) {
            const chip = el('cap-check', name, acts, 'button');
            chip.type = 'button';
            chip.dataset.check = key;
            chip.setAttribute('aria-pressed', 'false');
        }
        tl.fromTo(acts, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.4 }, at);
        return acts;
    }

    /* A short line nobody says: it arrives quickly, to be read. */
    const written = (text, at, className, parent) => spoken(text, at, at + 0.6, className, parent);

    const rise = (node, at, from = { y: 24 }, duration = 0.5, ease = 'power3.out') =>
        tl.fromTo(node, { autoAlpha: 0, ...from }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration, ease, overwrite: false }, at);

    /* A sentence whose words arrive as the narrator says them. It stays once it is there. A list has a line for each.
       said: when each word is said, where that is known; without it they are spread evenly. */
    function spoken(text, from, to, className, parent = box, said = []) {
        if (!text) return null;
        const list = Array.isArray(text);
        const node = el(className, list ? '' : text, parent);
        if (list) text.forEach((sentence) => el('cine-sentence', sentence, node, 'span'));
        const words = windows(node);
        const step = words.length > 1 ? ((to - from) * 0.6) / (words.length - 1) : 0;
        const known = said.length === words.length; // somebody may have written other words in the admin
        const first = Math.max(known ? said[0] - AHEAD : from - 0.05, 0);
        tl.fromTo(node, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, first)
            .fromTo(words, { yPercent: 118 }, { yPercent: 0, duration: 0.4, stagger: known ? (i) => Math.max(said[i] - AHEAD - first, 0) : step, ease: 'power3.out' }, first);
        return node;
    }

    const hide = (node, at, duration = 0.25) => tl.to(node, { autoAlpha: 0, duration }, at);

    /* Somebody's question has its answer: a green tick lands on the bubble. */
    function answered(node, at) {
        tl.fromTo(el('cap-mark is-done', '\u2713', node, 'span'), { autoAlpha: 0, scale: 2.6 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(2.2)' }, at);
    }

    /* One line of a trailer. A price in it is what the shop loses: it hits in red. */
    function caption(text, at, parent, sign) {
        if (!text) return null;
        const node = el(`trailer-line${sign ? ' last' : ''}`, text, parent);
        const words = windows(node);
        const loss = words.find((word) => /\$\d/.test(word.textContent));
        loss?.classList.add('gone');
        if (sign) words[0].classList.add('hit'); // the name of the product
        tl.fromTo(node, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, at)
            .fromTo(words, { yPercent: 118 }, { yPercent: 0, duration: 0.45, stagger: 0.07, ease: 'power4.out' }, at);
        if (loss) tl.set(loss.parentElement, { overflow: 'visible' }, at + words.indexOf(loss) * 0.07 + 0.2).fromTo(loss, { scale: 1.7 }, { scale: 1, duration: 0.35, ease: 'back.out(2.4)' }, at + words.indexOf(loss) * 0.07 + 0.2);
        return node;
    }

    return {
        tl,
        pins,
        el,
        rise,
        spoken,
        /* Small questions all over the picture, each at a spot of its own (see .asks in the styles). */
        asks(list, className = '') {
            const all = el(`asks ${className}`, '', box, 'div');
            return list.map((text) => {
                const bubble = el('ask', '', el('ask-spot', '', all, 'div'));
                el('', text, bubble, 'span');
                return bubble;
            });
        },
        answered,
        checks,
        group: (className, parent = box) => el(className, '', parent, 'div'),
        /* One problem, always told the same way: its name, what happens, and what it costs.
           The narrator says each sentence, with a breath between them. All stay until the chapter ends. */
        problem(info, say) {
            if (info.half) return this.half(info, say);
            const cap = el('cap', '', box, 'div');
            rise(el('cap-when', info.when, cap), 0.1, { y: 14 }, 0.4);
            rise(el('cap-name', info.name, cap), 0.2, { x: -44 }, 0.55, 'power4.out');
            const at = (n) => [say.from[n] ?? say.end, say.to[n] ?? say.end + 1];
            const lines = [info.title, info.body].filter(Boolean).map((text, n) => spoken(text, ...at(n), 'cap-line', cap));
            /* The sentence being said is the bright one. */
            lines.forEach((node, n) => tl.to(node, { opacity: 0.72, duration: 0.3 }, at(n + 1)[0] - 0.05));
            if (info.tag) {
                const [from, to] = at(lines.length);
                const card = el('cap-cost', '', cap, 'div');
                rise(card, from - 0.15, { y: 26 }, 0.35, 'back.out(1.6)');
                el('cap-label', 'What it costs you', card);
                spoken(info.tag, from, to, 'cap-figure', card);
            }
        },
        /* Half of a problem's own video: the problem in red, or its fix in green. Both are told in the same four
           steps, which half it is, its name, what happens, and what comes of it. */
        half(info, say, { tryIt = '' } = {}) {
            const fix = info.half === 'fix';
            const cap = el(`cap cap-half is-${info.half}`, '', box, 'div');
            const badge = el('cap-badge', '', cap);
            el('cap-mark', fix ? '\u2713' : '\u2715', badge, 'span');
            badge.append(fix ? 'The fix' : 'The problem');
            rise(el('cap-name', info.name, cap), 0, { x: -44 }, 0.5, 'power4.out');
            const lines = [info.title, info.body].filter(Boolean);
            const at = (n) => [say.from[n] ?? say.end, say.to[n] ?? say.end + 1];
            lines.forEach((text, n) => spoken(text, ...at(n), 'cap-line', cap));
            if (info.tag) {
                const [from, to] = at(lines.length);
                const card = el(`cap-cost${fix ? ' cap-fixes' : ''}`, '', cap, 'div');
                rise(card, from - 0.15, { y: 26 }, 0.35, 'back.out(1.6)');
                el('cap-label', fix ? `${info.of}: fixed` : 'What it costs you', card);
                spoken(info.tag, from, to, 'cap-figure', card);
            }
            if (tryIt) rise(el('cap-try', tryIt, cap), say.end + 0.5, { y: 10 }, 0.4);
        },
        /* The card between the halves: it crosses the whole screen, is read, and goes on in the same direction.
           `at` is when it covers everything. The first one comes in from black. */
        card(info, at, until) {
            const fix = info.half === 'fix';
            const card = el(`half-card is-${info.half}`, '', box, 'div');
            const face = el('half-face', '', card, 'div');
            el('cap-mark', fix ? '\u2713' : '\u2715', face, 'span');
            const word = el('half-word', fix ? 'The fix' : 'The problem', face);
            const of = el('half-of', '', face);
            const name = el('half-name', fix ? info.of : info.name, of, 'span');
            const enter = fix ? at - 0.36 : at;
            tl.set(card, { autoAlpha: 1 }, enter)
                .fromTo(card, { xPercent: 130 }, { xPercent: 0, duration: fix ? 0.36 : 0.28, ease: 'power2.out' }, enter)
                .fromTo(word, { scale: 1.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.35, ease: 'back.out(1.8)' }, at)
                .fromTo(of, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power3.out' }, at + 0.15);
            if (fix) tl.fromTo(name, { '--struck': 0 }, { '--struck': 1, duration: 0.35, ease: 'power2.inOut' }, at + 0.4); // the problem is crossed out
            tl.to(card, { xPercent: -130, duration: 0.42, ease: 'power2.in' }, until - 0.3).set(card, { autoAlpha: 0 }, until + 0.13);
        },
        /* A part of the day solved: a sentence or two, then the problem this screen answers (a green card) or one
           last written line. data-say numbers the sentences, so an upright phone can show one at a time. */
        story(info, say, { name, card = false, tryIt = '', tryUntil }) {
            const cap = el('cap cap-story', '', box, 'div');
            rise(el('cap-when', info.when, cap), 0.1, { y: 14 }, 0.4);
            rise(el('cap-name', name, cap), 0.2, { x: -44 }, 0.55, 'power4.out');
            const sentence = (text, n) => {
                if (say.from[n] === undefined) return null;
                const node = spoken(text, say.from[n], say.to[n], 'cap-line', cap);
                if (node) node.dataset.say = n;
                return node;
            };
            const first = sentence(info.title, 0);
            const second = sentence(info.body, 1);
            if (first && second) tl.to(first, { opacity: 0.72, duration: 0.3 }, say.from[1] - 0.05);
            const after = say.from.at(-1) + 0.5; // while the last sentence is being said
            if (card && info.tag) {
                const fixes = el('cap-cost cap-fixes', '', cap, 'div');
                rise(fixes, after, { y: 26 }, 0.35, 'back.out(1.6)');
                if (info.fixes) written(`This fixes: ${info.fixes}.`, after + 0.1, 'cap-label', fixes);
                written(info.tag, after + 0.15, 'cap-figure', fixes);
            } else if (info.tag) written(info.tag, after, 'cap-line cap-punch', cap);
            if (tryIt) {
                const hint = el('cap-try', tryIt, cap);
                /* Early, while there is still time to reach for the screen. */
                rise(hint, tryUntil === undefined ? say.from[0] + 0.8 : Math.min(say.from[0] + 0.8, tryUntil - 1.6), { y: 10 }, 0.4);
                if (tryUntil !== undefined) tl.set(hint, { autoAlpha: 0 }, tryUntil);
            }
            return cap;
        },
        /* A part of the story told in seconds, like a short film: one sentence at a time, large and in the middle,
           and under it the trouble so far, one name after another. */
        /* aside: beside a product screen instead of low in the middle. */
        cine(where = '') {
            const place = el(`cine ${where}`, '', box, 'div');
            const lines = el('cine-lines', '', place, 'div');
            const foot = el('cine-foot', '', place, 'div');
            const marks = el('cine-marks', '', foot, 'div');
            const trouble = [marks]; // the names of it, and what it costs
            return {
                say(text, from, to, until, extra = '', said) {
                    const node = spoken(where && !Array.isArray(text) ? text.split(/(?<=[.?])\s+/) : text, from, to, `cine-line ${extra}`, lines, said);
                    if (node) hide(node, until, 0.06);
                },
                /* done: when it is solved. The cross turns into a tick and the trouble is crossed off. */
                mark(name, at, { until, done } = {}) {
                    const node = el('cine-mark', '', marks);
                    const sign = el('cine-sign', '', node, 'span');
                    el('cap-mark', '\u2715', sign, 'span');
                    const text = el('cine-name', name, node, 'span');
                    rise(node, at, { scale: 1.7 }, 0.3, 'back.out(2)');
                    if (done !== undefined) {
                        const tick = el('cap-mark is-done', '\u2713', sign, 'span');
                        tl.fromTo(tick, { autoAlpha: 0, scale: 2.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2.2)' }, done)
                            .fromTo(text, { '--struck': 0 }, { '--struck': 1, duration: 0.3, ease: 'power2.inOut' }, done + 0.1)
                            .set(node, { '--edge': 'rgb(96, 224, 164)' }, done)
                            .fromTo(node, { scale: 1 }, { scale: 1.12, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, done);
                    }
                    if (until !== undefined) hide(node, until, 0.05);
                },
                /* What the trouble costs, over the words, for as long as it is not all solved. */
                debt(text, at, until) {
                    const node = el('cine-mark cine-debt', text, place);
                    trouble.push(node);
                    rise(node, at, { scale: 1.7 }, 0.3, 'back.out(2)');
                    hide(node, until, 0.05);
                },
                /* A scene that changes sides: here the trouble is only seen in these stretches, [from, until]. */
                during(...spans) {
                    tl.set(marks, { autoAlpha: 0 }, 0);
                    spans.forEach(([from, until]) => tl.set(trouble, { autoAlpha: 1 }, from).set(trouble, { autoAlpha: 0 }, until));
                },
                /* The question that a product screen answers, over the words. It gets its tick when it is answered. */
                asked(text, at, until, done) {
                    const node = el('ask', '', place);
                    el('', text, node, 'span');
                    rise(node, at, { scale: 0.6 }, 0.25, 'back.out(2)');
                    answered(node, done);
                    hide(node, until, 0.05);
                },
                /* The screens in the picture work: they can be tapped. */
                tryIt(text, at, until) {
                    const node = el('cap-try', text, place);
                    rise(node, at, { y: 10 }, 0.4);
                    hide(node, until, 0.1);
                },
                /* How the sum was worked out, where the names of the trouble were. */
                note: (text, at) => text && rise(el('cine-note', text, foot), at, { y: 10 }, 0.35),
            };
        },
        /* A loss that did not happen after all: crossed out, and it falls out of the picture. */
        drop(node, at) {
            tl.fromTo(node, { '--struck': 0 }, { '--struck': 1, duration: 0.28, ease: 'power3.in' }, at)
                .to(node, { y: 260, rotation: 17, duration: 0.6, ease: 'power2.in' }, at + 0.6)
                .to(node, { autoAlpha: 0, duration: 0.22 }, at + 0.98);
        },
        /* The moment a fix begins: what lets you down in grey, then what does not, with the product's name in gold, and
           at the top the label that turns over. `name` is when the voice says it. */
        switchOver(text, brand, { from, name, to, until, said = [] }) {
            const [down, ...up] = text.split(/(?<=[.?!])\s+/);
            const turn = down.split(/\s+/).length;
            const place = el('cine cine-switch', '', box, 'div');
            const first = spoken(down, from, name - 0.2, 'cine-line switch-down', place, said.slice(0, turn));
            const second = spoken(up.join(' '), name, to, 'cine-line first switch-up', place, said.slice(turn));
            tl.to(first, { opacity: 0.6, duration: 0.3 }, name);
            if (second) {
                [...second.querySelectorAll('.film-slot > div')].filter((word) => brand.split(/\s+/).includes(word.textContent)).forEach((word) => word.classList.add('hit'));
                tl.fromTo(second, { scale: 1.12 }, { scale: 1, duration: 0.45, ease: 'back.out(2.4)' }, name);
            }
            hide(place, until, 0.08);

            const label = el('switch-label', '', el('cine-top', '', box, 'div'));
            const without = el('switch-side', `Without ${brand}`, label, 'span');
            const withit = el('switch-side is-with', `With ${brand}`, label, 'span');
            rise(label, 0.12, { scale: 1.5 }, 0.3, 'back.out(2)');
            tl.fromTo(without, { rotationX: 0 }, { rotationX: 90, duration: 0.14, ease: 'power2.in' }, name - 0.1)
                .set(without, { autoAlpha: 0 }, name + 0.04)
                .fromTo(withit, { autoAlpha: 0, rotationX: -90 }, { autoAlpha: 1, rotationX: 0, duration: 0.4, ease: 'back.out(2.6)' }, name + 0.04);
            hide(label, until, 0.15);
        },
        /* When this is, at the top of the picture: "Earlier this week", "Today". */
        moment(text, from, until) {
            const label = el('cine-when', text, el('cine-top', '', box, 'div'));
            rise(label, from, { scale: 0.7 }, 0.25, 'back.out(2)');
            if (until !== undefined) hide(label, until, 0.05);
        },
        /* The lines of a trailer: each comes with its scene and goes with it. branded: the last one is the product's own name. */
        captions(lines, cuts, end, { branded = false } = {}) {
            const place = el('trailer-words', '', box, 'div');
            lines.forEach(({ text, of }, i) => {
                const last = i === lines.length - 1;
                const until = last ? end - 0.45 : cuts[i + 1] - 0.12;
                const cell = el('trailer-cell', '', place, 'div');
                /* What is on screen, by the name it has further down the page. */
                if (of) rise(el('trailer-of', of, cell), cuts[i] + 0.1, { x: -18 }, 0.3);
                caption(text, cuts[i] + (branded && last ? 0.35 : 0.15), cell, branded && last);
                hide(cell, until, last ? 0.4 : 0.12);
            });
        },
        /* Lands hard, like a title hitting the screen. */
        slam: (node, at, from = 2.3) => rise(node, at, { scale: from }, 0.38, 'back.out(2)'),
        hide,
        /* The headline, word by word out of a mask; its last word takes the accent. */
        headline(text, at, parent = box, extra = '') {
            const node = el(`film-line ${text.length > 30 ? 'long' : ''} ${extra}`, text, parent);
            const words = windows(node);
            words[words.length - 1]?.classList.add('hit');
            tl.fromTo(node, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, at)
                .fromTo(words, { yPercent: 118 }, { yPercent: 0, duration: 0.6, stagger: 0.09, ease: 'power4.out' }, at);
            return node;
        },
        /* Keeps a word on a thing in the shop: `where(t)` is its place in the world.
           `beside` is the column of words that the label must stay off. */
        pin(node, where, from, to, shake, beside) {
            pins.push({ node, where, from, to, shake, beside });
        },
        timeline,
        /* Sets the next `some` words in motion, or all that are left. Is that the last of them? */
        move(some = moves.length) {
            moves.splice(0, some).forEach(([kind, args]) => timeline[kind](...args));
            return !moves.length;
        },
    };
}
