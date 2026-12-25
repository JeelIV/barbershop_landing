// Part 3, the problem, in nine seconds. Two problems are solved, and the day goes on: everybody in the shop comes to you with
// a question, and you see them as you would, from behind the chair. Then the picture steps back. There you are, still cutting,
// with all of them round you.
import { line, ramp, file } from '../timing.js';
import { EVERYBODY } from '../../world/spots.js';

const say = line('more', 0.1);
const [, FRIDAY, SHARE, RECEIPT, ALL] = say.from;
const RILEY = FRIDAY - 0.1;
const ALEX = SHARE - 0.08;
const GUEST = RECEIPT - 0.08;
const EVERY = ALL - 0.14;             // the whole shop, and you in the middle of it
const END = say.end + 0.7;
const CUTS = [RILEY, ALEX, GUEST, EVERY];

/* What was solved before this. */
const SOLVED = ['Losing clients', 'Losing your barber'];
/* The small ones, only seen. The product answers each: prices on the website, holidays, discounts on the bill, next up in the app, reports. */
export const SMALL = ['How much is a fade?', 'Open on New Year’s Day?', 'Any discount?', 'Who’s next?', 'What sold best?'];
/* You at your chair, with everybody round it. The fix begins with this picture. */
export const ROUND = {
    pos: [0.4, 2, -7.9], target: [-4.2, 1.4, -9.8], fov: 46, shift: [0, 0.03],
    tall: { pos: [2, 2.3, -8.6], target: [-4.2, 1.4, -9.65], fov: 64, shift: [0, 0.08] },
};
const still = ({ pos, target, fov, shift }) => ({ pos: [pos, pos], target: [target, target], fov: [fov, fov], shift });
export const held = (shot) => ({ ...still(shot), tall: still({ ...shot, ...shot.tall }) });
const nod = (t, from, to) => 0.05 + 0.05 * Math.sin((t - from) * 13) * (t > from && t < to ? 1 : 0); // while they speak

export default {
    length: END,
    say,
    shade: [{ from: 0, side: 'low' }, { from: RILEY, side: 'none' }, { from: EVERY, side: 'low' }],
    hush: [say.end - 0.1, END + 1], // nobody has an answer yet
    station: 'yours',

    shots: [
        {   /* A good day: Marcus in your chair, Alex at work beside you. */
            at: 0, pos: [[-0.7, 1.9, -7.7], [-1.35, 1.86, -8.05]], target: [[-4.45, 1.5, -9.7], [-4.5, 1.55, -9.65]], fov: [45, 42], shift: [0, 0.06],
            tall: { pos: [[-0.2, 1.95, -7.4], [-0.75, 1.92, -7.7]], fov: [60, 57], shift: [0, 0.1] },
        },
        {   /* From behind the chair, as you see them. */
            at: RILEY, pos: [[-4.25, 1.82, -8.7], [-4.2, 1.82, -8.55]], target: [[-3.62, 1.62, -6.9], [-3.62, 1.62, -6.9]], fov: [44, 42], shift: [0, -0.1],
            tall: { fov: [60, 57], shift: [0, -0.05] },
        },
        {
            at: ALEX, pos: [[-4.2, 1.82, -10.35], [-4.15, 1.82, -10.5]], target: [[-3.7, 1.62, -12.3], [-3.7, 1.62, -12.3]], fov: [44, 42], shift: [0, -0.1],
            tall: { fov: [60, 57], shift: [0, -0.05] },
        },
        {
            at: GUEST, pos: [[-3.55, 1.82, -9.3], [-3.42, 1.82, -9.35]], target: [[-1.5, 1.62, -9.95], [-1.5, 1.62, -9.95]], fov: [44, 42], shift: [0, -0.1],
            tall: { fov: [60, 57], shift: [0, -0.05] },
        },
        { at: EVERY, ...held(ROUND) },
    ],

    act(t) {
        const act = { still: true, alone: true, mine: true, third: 'cut', swivel: 1.08 };
        if (t < RILEY) return act;
        if (t < ALEX) return { ...act, first: 'seated', team: { riley: { at: [-3.62, -6.85], ry: Math.PI + 0.32, look: [nod(t, FRIDAY, say.to[1]), 0] } } };
        if (t < GUEST) return { ...act, third: 'seated', team: { alex: { at: [-3.7, -12.35], ry: -0.26, pose: 'ask', apron: true, look: [nod(t, SHARE, say.to[2]), 0] } } };
        if (t < EVERY) return { ...act, team: { guest: { at: [-1.45, -9.98], ry: -1.26, look: [nod(t, RECEIPT, say.to[3]), 0] } } };
        return { ...EVERYBODY, look: 0.5 * ramp(t, EVERY + 0.1, EVERY + 0.5) };
    },

    words(w, info) {
        const lines = [info.title, ...info.body.split(/\n+/)];
        const low = w.cine();
        low.say(lines[0], say.from[0], say.to[0], CUTS[0] - 0.04, '', say.words[0]);
        SOLVED.forEach((name, i) => low.mark(name, 0.15 + i * 0.1, { until: RILEY, done: 0.55 + i * 0.3 }));
        /* The three questions, each over the head of whoever asks it. */
        const heads = [[-3.62, 2.2, -6.85], [-3.7, 2.24, -12.35], [-1.45, 2.2, -9.98]];
        lines.slice(1, 4).forEach((text, i) => {
            const n = i + 1;
            const bubble = w.group('ask ask-said');
            w.spoken(text, say.from[n], say.to[n], 'ask-words', bubble, say.words[n]);
            w.rise(bubble, CUTS[i] + 0.04, { scale: 0.6 }, 0.22, 'back.out(2)');
            w.tl.set(bubble, { autoAlpha: 0 }, CUTS[n]);
            w.pin(bubble, () => heads[i], CUTS[i], CUTS[n]);
        });
        low.say(lines[4], say.from[4], say.to[4], END + 2, 'first', say.words[4]);
        /* All of them at once, and more and more of them. */
        w.asks([...lines.slice(1, 4), ...SMALL]).forEach((bubble, i) => w.rise(bubble, i < 3 ? EVERY + 0.02 : EVERY + 0.3 + (i - 3) * 0.17, { scale: 0.5 }, 0.22, 'back.out(2)'));
    },

    sounds: [
        { url: file('room'), at: 0, loop: true, end: END, volume: [[0, 0.2], [EVERY, 0.26], [say.end, 0.1], [END, 0]] },
        { url: file('clippers'), at: 0, end: RILEY, loop: true, volume: [[0, 0.06], [RILEY - 0.2, 0.06], [RILEY, 0]] },
        { url: file('pop'), at: 0.55, volume: 0.22 },
        { url: file('pop'), at: 0.85, volume: 0.22 },
        ...CUTS.slice(0, 3).map((at) => ({ url: file('pop'), at: at + 0.02, volume: 0.32 })),
        { url: file('whoosh'), at: EVERY - 0.2, volume: 0.2 },
        ...SMALL.map((_, i) => ({ url: file('pop'), at: EVERY + 0.3 + i * 0.17, volume: 0.2 })),
    ],
};
