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

    /* What makes a chapter part of a website: say whether it happens to you, and go to its fix. */
    function choices(info, at, parent) {
        const acts = el('cap-acts', '', parent, 'div');
        const ask = el('cap-ask', '', acts, 'div');
        ask.setAttribute('role', 'group');
        ask.setAttribute('aria-label', `${info.name}: does this happen in your shop?`);
        either('Does this happen in your shop?', 'In your shop?', el('cap-q', '', ask, 'span'));
        for (const [value, text] of [['yes', 'Yes'], ['no', 'No']]) {
            const button = el('cap-answer', text, ask, 'button');
            button.type = 'button';
            button.dataset.answer = value;
            button.setAttribute('aria-pressed', 'false');
        }
        el('cap-tally', '', ask, 'span').dataset.tally = 'so-far';
        if (info.fix) {
            const link = el('cap-fix', '', acts, 'a');
            link.href = `#stop-${info.fix}`;
            link.dataset.fix = info.fix;
            either(`See the fix: ${info.fixLabel} →`, 'See the fix →', link);
        }
        tl.fromTo(acts, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.4 }, at);
    }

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
        group: (className, parent = box) => el(className, '', parent, 'div'),
        /* One problem, always told the same way: its name, what happens, and what it costs.
           The words are the narrator's words, and they all stay until the scene ends. */
        problem(info, say) {
            const cap = el('cap', '', box, 'div');
            rise(el('cap-when', info.when, cap), 0.1, { y: 14 }, 0.4);
            rise(el('cap-name', info.name, cap), 0.2, { x: -44 }, 0.55, 'power4.out');
            const first = spoken(info.title, say.from[0], say.to[0], 'cap-line', cap);
            const second = spoken(info.body, say.from[1], say.to[1], 'cap-line', cap);
            /* The sentence being said is the bright one. */
            if (first) tl.to(first, { opacity: 0.72, duration: 0.3 }, say.from[1] - 0.05);
            if (second) tl.to(second, { opacity: 0.72, duration: 0.3 }, say.from[2] - 0.05);
            if (info.tag) {
                const card = el('cap-cost', '', cap, 'div');
                rise(card, say.from[2] - 0.15, { y: 26 }, 0.35, 'back.out(1.6)');
                el('cap-label', 'What it costs you', card);
                spoken(info.tag, say.from[2], say.to[2], 'cap-figure', card);
            }
            choices(info, say.from[2] + 0.5, cap);
        },
        /* A part of the day solved: two sentences, then the problem this screen answers (a green card) or one
           last line. data-say numbers them, so an upright phone can show one at a time, like subtitles. */
        story(info, say, { name, card = false, tryIt = '', tryUntil }) {
            const cap = el('cap cap-story', '', box, 'div');
            rise(el('cap-when', info.when, cap), 0.1, { y: 14 }, 0.4);
            rise(el('cap-name', name, cap), 0.2, { x: -44 }, 0.55, 'power4.out');
            const sentence = (text, n, className = 'cap-line') => {
                const node = spoken(text, say.from[n], say.to[n], className, cap);
                if (node) node.dataset.say = n;
                return node;
            };
            const first = sentence(info.title, 0);
            const second = sentence(info.body, 1);
            if (first) tl.to(first, { opacity: 0.72, duration: 0.3 }, say.from[1] - 0.05);
            if (second && say.from[2] !== undefined) tl.to(second, { opacity: 0.72, duration: 0.3 }, say.from[2] - 0.05);
            if (card && info.tag) {
                const fixes = el('cap-cost cap-fixes', '', cap, 'div');
                fixes.dataset.say = 2;
                rise(fixes, say.from[2] - 0.15, { y: 26 }, 0.35, 'back.out(1.6)');
                if (info.fixes) spoken(`This fixes: ${info.fixes}.`, say.from[2], say.to[2], 'cap-label', fixes);
                spoken(info.tag, say.from[3], say.to[3], 'cap-figure', fixes);
            } else sentence(info.tag, 2, 'cap-line cap-punch');
            if (tryIt) {
                const hint = el('cap-try', tryIt, cap);
                /* Where the screen leaves before the words end, the hint has to come earlier. */
                rise(hint, tryUntil === undefined ? say.end + 0.2 : Math.min(say.end + 0.2, tryUntil - 2.2), { y: 10 }, 0.4);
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
