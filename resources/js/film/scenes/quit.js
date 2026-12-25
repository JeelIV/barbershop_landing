// Part 2, the problem, in ten seconds. Your best barber gives you back the key of the shop. Over one haircut: nine
// cuts on paper slips, and one of them on the floor. The barber saw it on payday, you did not. Then no more words: Alex
// crosses the road, two of your clients go along, and the little $35 turns into what it really costs.
import { line, ramp, clamp, file, sentences } from '../timing.js';

const say = line('quit', 0.12);
const DROP = say.to[0] - 0.42;        // "... quit.": the key falls on your counter
const ONE = say.from[1] - 0.12;       // "Over one haircut."
const SLIPS = say.from[2] - 0.08;     // nine cuts, on paper
const PAY = say.from[3] - 0.08;       // the two of you at the counter
const SEES = say.inside[3][1];        // "Alex did."
const LEAVE = say.end + 0.02;         // over the road
const COST = LEAVE + 0.5;             // what the $35 grows into
const END = 10;

const CUTS = [ONE, SLIPS, PAY, LEAVE]; // how long each sentence stays
/* What went wrong. The fix crosses them off, one by one. */
export const TROUBLE = ['Lost slip', 'Wrong pay', 'Clients gone'];
/* Slip number nine on the floor. The fix begins with this picture. */
export const FLOOR = {
    pos: [2.12, 1.35, -10.2], target: [2.74, 0.06, -11.0], fov: 38, shift: [0, 0.08],
    tall: { pos: [2.1, 1.5, -10.15], fov: 50, shift: [0, 0.09] },
};
/* The two of you across the counter. The fix comes back to it. */
export const COUNTER = {
    pos: [[3.55, 1.92, -6.55], [3.6, 1.9, -6.8]], target: [[3.9, 1.5, -10.72], [3.9, 1.5, -10.72]], fov: [36, 35], shift: [0, 0.03],
    tall: { pos: [[0.9, 2.1, -8.05], [1, 2.07, -8.2]], target: [[3.62, 1.5, -10.72], [3.62, 1.5, -10.72]], fov: [63, 61], shift: [0, 0.03] },
};
const walked = (t) => (t - LEAVE) * 1.45;

export default {
    length: END,
    say,
    music: 'money',
    shade: { from: 0, side: 'low' },
    hush: [LEAVE, END], // no music while they go
    station: (t) => (t < LEAVE ? 'slips' : 'quit'),

    shots: [
        {   /* From your side of the counter: Alex holds out the key of your shop. */
            at: 0, pos: [[4.8, 1.68, -10.6], [4.68, 1.66, -10.62]], target: [[3.0, 1.5, -10.66], [3.0, 1.5, -10.66]], fov: [50, 48], shift: [0, 0.02],
            tall: { fov: [60, 57], shift: [0, 0.08] },
        },
        {   /* One slip of paper on the floor. */
            at: ONE, pos: [[2.05, 1.6, -10.05], FLOOR.pos], target: [FLOOR.target, FLOOR.target], fov: [44, FLOOR.fov], shift: FLOOR.shift,
            tall: { pos: [[2.02, 1.8, -9.95], FLOOR.tall.pos], fov: [56, FLOOR.tall.fov], shift: FLOOR.tall.shift },
        },
        {
            at: SLIPS, pos: [[2.98, 2.55, -10.62], [3.02, 2.45, -10.63]], target: [[3.83, 1.19, -10.72], [3.83, 1.19, -10.72]], fov: [40, 38.5], shift: [0, 0.02],
            tall: { pos: [[2.95, 2.75, -10.6], [3, 2.66, -10.61]], fov: [48, 46], shift: [0, 0.05] },
        },
        { at: PAY, ...COUNTER },
        {   /* From behind your own door. */
            at: LEAVE, pos: [[1.55, 1.9, -3.6], [1.55, 1.9, -3.2]], target: [[1.72, 1.45, 8], [1.72, 1.45, 8]], fov: [33, 32], shift: [0, 0.04],
            tall: { pos: [[1.6, 1.95, -2.3], [1.6, 1.95, -1.9]], fov: [48, 47], shift: [0, 0.07] },
        },
    ],

    door: (t) => (t >= LEAVE ? 1 : 0),

    act(t) {
        const act = { still: true, alone: true, third: 'empty', swivel: 1.08 };
        if (t < ONE) return { ...act, power: 0.8, team: { alex: { spot: 'counter', pose: 'give', reach: 1, look: [0.06, 0] }, key: Math.max(0, (t - DROP) / 0.2), sway: 0.16 * Math.sin(t * 7) * (1 - ramp(t, 0.3, DROP)) } };
        if (t < SLIPS) return { ...act, power: 0.75, team: { slip: true } };
        if (t < PAY) return { ...act, power: 0.8, team: { dealt: 8 * clamp((t - SLIPS + 0.2) / 1) + clamp((t - say.inside[2][1] - 0.15) / 0.2) } };
        if (t < LEAVE) { // you are busy with something else; Alex counts, and looks up at you
            const up = ramp(t, SEES - 0.12, SEES + 0.22);
            return { ...act, power: 0.75, team: { alex: { spot: 'counter', pose: 'hold', pay: true, look: [0.4 * (1 - up), 0] }, owner: { happy: true, ry: -0.35, look: [0.12, 0.3] } } };
        }
        return { ...act, time: 0.5, rival: true, team: { alex: { at: [1.72, 6.6 + walked(t)], ry: 0, pose: 'walk', step: walked(t), look: [0.1, 0] }, clients: walked(t) } };
    },

    words(w, info) {
        const film = w.cine();
        const [cost, ...how] = sentences(info.tag); // "−$1,400 a week." and how it is worked out
        const [one] = how.join(' ').match(/\$\d+/) ?? []; // the price of the one cut in it
        [info.title, ...info.body.split(/\n+/)].forEach((text, n) => film.say(text, say.from[n], say.to[n], CUTS[n] - 0.05, n < 2 ? 'first' : '', say.words[n]));
        w.moment('Payday', PAY, LEAVE - 0.05);
        [say.to[1] - 0.35, say.to[2] - 0.55].forEach((at, i) => film.mark(TROUBLE[i], at, { until: LEAVE }));
        film.note(how.join(' '), COST + 0.25);

        const tag = (className, text, at, until, place, from = 1.6) => {
            const node = w.el(`film-tag ${className}`, text);
            w.slam(node, at, from);
            if (until < END) w.tl.set(node, { autoAlpha: 0 }, until);
            w.pin(node, place, at - 0.05, until);
        };
        tag('', 'Alex', 0.35, ONE, () => [2.72, 1.88, -10.28]); // beside the face
        tag('', 'Alex', PAY + 0.1, LEAVE, () => [2.72, 2.24, -10.72]);
        tag('cine-yours', 'You', PAY + 0.18, LEAVE, () => [5.05, 2.24, -10.72]);
        /* It is the same red label: first the one cut, then everything that left with it. */
        const over = (t) => [1.72, 2.3, 6.6 + walked(t)];
        if (one) tag('cine-lost', `−${one}`, LEAVE + 0.06, COST, over, 1.4);
        tag('cine-lost', cost, COST, END + 9, over, 2);
    },

    sounds: [
        { url: file('keys'), at: 0, end: 0.4, volume: 0.24 }, // it swings from the hand
        { url: file('thud'), at: DROP + 0.16, volume: 0.36 }, // ... and falls on the counter
        { url: file('click'), at: DROP + 0.17, volume: 0.5 },
        { url: file('room'), at: 0, end: LEAVE, volume: [[0, 0.14], [LEAVE - 0.1, 0.14], [LEAVE, 0]] },
        { url: file('paper'), at: ONE - 0.02, volume: 0.36 },
        { url: file('paper'), at: SLIPS - 0.05, volume: 0.28 },
        { url: file('paper'), at: SLIPS + 0.5, volume: 0.22 },
        { url: file('thud'), at: say.inside[2][1] + 0.3, volume: 0.24 },
        { url: file('whoosh'), at: PAY - 0.15, volume: 0.14 },
        { url: file('door'), at: LEAVE - 0.08, volume: 0.28 },
        { url: file('thud'), at: COST + 0.08, volume: 0.44 },
    ],
};
