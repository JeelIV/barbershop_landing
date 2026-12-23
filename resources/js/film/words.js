// The text of a scene: it moves like titles in an edited video, on the same clock as the camera.
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

export function writer(box) {
    const tl = gsap.timeline();
    const splits = [];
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

    const split = (node) => {
        const parts = new SplitText(node, { type: 'words', mask: 'words', aria: 'none' });
        splits.push(parts);
        return parts.words;
    };

    /* A sentence whose words arrive as the narrator says them. It stays once it is there. */
    function spoken(text, from, to, className, parent = box) {
        if (!text) return null;
        const node = el(className, text, parent);
        const words = split(node);
        const step = words.length > 1 ? ((to - from) * 0.6) / (words.length - 1) : 0;
        tl.fromTo(node, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, from - 0.05)
            .fromTo(words, { yPercent: 118 }, { yPercent: 0, duration: 0.4, stagger: step, ease: 'power3.out' }, from - 0.05);
        return node;
    }

    return {
        tl,
        pins,
        el,
        rise,
        spoken,
        checks,
        group: (className, parent = box) => el(className, '', parent, 'div'),
        /* One problem, always told the same way: its name, what happens, and what it costs.
           The narrator says each sentence, with a breath between them. All stay until the chapter ends. */
        problem(info, say) {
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
        /* Lands hard, like a title hitting the screen. */
        slam: (node, at, from = 2.3) => rise(node, at, { scale: from }, 0.38, 'back.out(2)'),
        hide: (node, at, duration = 0.25) => tl.to(node, { autoAlpha: 0, duration }, at),
        /* The headline, word by word out of a mask; its last word takes the accent. */
        headline(text, at, parent = box, extra = '') {
            const node = el(`film-line ${text.length > 30 ? 'long' : ''} ${extra}`, text, parent);
            const words = split(node);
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
        revert: () => splits.forEach((s) => s.revert()),
    };
}
