// Part 1, the problem, in ten seconds. Your best client sits in another barber's chair, and your own shop is across the
// street. Then the three times Marcus tried you first. Then today: Marcus walks past your window, and you do not look up.
import { line, ramp, clamp, file, sentences } from '../timing.js';

const say = line('clients', 0.08);
const REVEAL = say.from[1] - 0.42;    // the camera pulls back: this is not your shop
const SEEN = REVEAL + 0.72;           // ... and your own one stands in the window
const CALL = say.from[2] - 0.1;       // Marcus called
const CAME = say.from[3] - 0.08;      // ... came in
const NIGHT = say.from[4] - 0.08;     // ... tried at night
const TODAY = say.from[5] - 0.2;      // the shop is empty, and Marcus goes by
const COST = say.from[5] + 0.62;
const END = 10;

const BELL = [CALL - 0.02, CALL + 1.08]; // one ring of phone.m4a
const TURNS = [CAME + 0.5, CAME + 0.95]; // no free chair: Marcus turns round ...
const LEAVES = CAME + 0.9;               // ... and goes
const SHUT = [NIGHT + 0.42, NIGHT + 0.86];
const PAST = [TODAY - 0.1, END + 0.6];   // the walk along your window
const CUTS = [say.from[1] - 0.06, CALL, CAME, NIGHT, TODAY, END + 2]; // how long each sentence stays
/* The three times Marcus tried. The fix crosses them off, one by one. */
export const TROUBLE = ['No answer', 'Shop full', 'Closed'];
const mix = (a, b, k) => a + (b - a) * k;
const passing = (t) => mix(-1.15, -3.6, clamp((t - PAST[0]) / (PAST[1] - PAST[0])));

export default {
    length: END,
    say,
    shade: { from: 0, side: 'low' },
    hush: [TODAY, END], // no music while Marcus goes by
    station: (t) => (t < CALL ? 'clients' : t < CAME ? 'ring' : t < NIGHT ? 'full' : t < TODAY ? 'closed' : 'sweep'),

    shots: [
        {   /* Close: a happy face, a fresh cut. It could be your own shop. */
            at: 0, pos: [[-0.3, 1.84, 16.55], [-0.5, 1.82, 16.4]], target: [[-2.66, 1.68, 15.42], [-2.66, 1.68, 15.42]], fov: [37, 35], shift: [0, 0],
            tall: { pos: [[-0.1, 1.9, 16.75], [-0.3, 1.88, 16.6]], target: [[-2.66, 1.72, 15.42], [-2.66, 1.72, 15.42]], fov: [58, 54], shift: [0, 0.02] },
        },
        {   /* One move back and round, until the window is in the picture. */
            at: REVEAL, pos: [[-0.5, 1.82, 16.4], [0.2, 1.95, 17.9], [-0.75, 2.1, 19.1]], target: [[-2.66, 1.68, 15.42], [-2.3, 1.8, 9], [-2.5, 2.1, 0]], fov: [35, 38], shift: [0, 0.03],
            tall: { pos: [[-0.3, 1.88, 16.6], [-0.7, 2.1, 18.2], [-2.2, 2.3, 19.5]], target: [[-2.66, 1.72, 15.42], [-2.5, 1.8, 9], [-0.6, 2.35, 0]], fov: [54, 61], shift: [0, 0.07] },
        },
        {
            at: SEEN, pos: [[-0.75, 2.1, 19.1], [-0.65, 2.1, 18.85]], target: [[-2.5, 2.1, 0], [-2.3, 2.15, 0]], fov: [38, 36.5], shift: [0, 0.03],
            tall: { pos: [[-2.2, 2.3, 19.5], [-2.15, 2.3, 19.25]], target: [[-0.6, 2.35, 0], [-0.55, 2.4, 0]], fov: [61, 59], shift: [0, 0.07] },
        },
        {   /* The phone large in front, the barber at work behind it. */
            at: CALL, pos: [[4.35, 1.74, -3.85], [4.2, 1.7, -4]], target: [[0.5, 0.86, -7.1], [0.5, 0.86, -7.1]], fov: [37, 35], shift: [0, 0],
            tall: { pos: [[4.5, 1.78, -4.5], [4.36, 1.74, -4.62]], target: [[1.6, 1.24, -6.35], [1.6, 1.24, -6.35]], fov: [60, 57], shift: [0, 0.1] },
        },
        {   /* From the door: three chairs, three clients, somebody waiting, and Marcus. */
            at: CAME, pos: [[3.6, 2.25, -0.55], [3.45, 2.2, -0.7]], target: [[-1.9, 1.2, -7.4], [-1.9, 1.2, -7.4]], fov: [37, 35], shift: [0, 0.03],
            tall: { pos: [[3.4, 2.5, -0.5], [3.3, 2.45, -0.6]], target: [[-1.2, 1.2, -7.6], [-1.2, 1.2, -7.6]], fov: [62, 59], shift: [0, 0.1] },
        },
        {
            at: NIGHT, pos: [[2.1, 1.9, 6.9], [2.1, 1.9, 6.4]], target: [[1.75, 1.72, 0], [1.75, 1.72, 0]], fov: [35, 34], shift: [0, 0.09],
            tall: { pos: [[2, 1.95, 7], [2, 1.95, 6.5]], target: [[1.75, 1.75, 0], [1.75, 1.75, 0]], fov: [60, 58], shift: [0, 0.13] },
        },
        {   /* From inside, past the owner and out of the window. */
            at: TODAY, pos: [[-2, 1.98, -7.3], [-2.1, 1.96, -7]], target: [[-1.95, 2, 0], [-2.1, 2, 0]], fov: [36, 34.5], shift: [0, -0.01],
            tall: { pos: [[-1.55, 2, -7.5], [-1.65, 1.98, -7.2]], target: [[-1.6, 2, 0], [-1.75, 2, 0]], fov: [58, 55], shift: [0, 0.03] },
        },
    ],

    door: (t) => (t >= CAME && t < NIGHT ? 0.55 * ramp(t, LEAVES, LEAVES + 0.4) : 0),

    act(t) {
        const act = { ring: t >= BELL[0] && t < BELL[1] ? 1 : 0, time: t >= NIGHT && t < TODAY ? undefined : 0.5, still: true, alone: true };
        if (t < CALL) return { ...act, rival: true, over: true };
        if (t < CAME) return { ...act, hour: 14, look: ramp(t, CALL + 0.35, CALL + 0.75), snip: 1 - ramp(t, CALL + 0.35, CALL + 0.6) };
        if (t < NIGHT) {
            const round = ramp(t, ...TURNS);
            const off = clamp((t - LEAVES) / 0.7);
            const near = clamp((t - CAME) / 0.4); // the last step in
            return { ...act, marcus: { at: [mix(2.05, 1.85, near) - 0.05 * off, mix(-2.55, -2.95, near) + 0.7 * off], ry: mix(-2.45, 0.25, round), step: 0.5 * near + off * 0.8, pace: near < 1 || off ? 1 : 0, look: [0.24 * round, 0.35 * (1 - round) * Math.sin((t - CAME) * 7)] } };
        }
        if (t < TODAY) {
            const round = ramp(t, ...SHUT);
            return { ...act, power: 0.1, sign: 0, shut: 0.35, closed: true, late: 0, marcus: { at: [2.02, 1.1], ry: mix(Math.PI + 0.35, 6.1, round), step: 0, look: [0.22 * round, 0] } };
        }
        return { ...act, hour: 14.6, rival: true, marcus: { at: [passing(t), 1.75], ry: -Math.PI / 2, step: -passing(t) * 1.25, mood: 'fresh', look: [-0.05, 0] } };
    },

    words(w, info) {
        const film = w.cine();
        const [cost, ...how] = sentences(info.tag); // "−$600 a year." and how it is worked out
        [info.title, ...info.body.split(/\n+/)].forEach((text, n) => film.say(text, say.from[n], say.to[n], CUTS[n] - 0.05, n < 2 ? 'first' : '', say.words[n]));
        w.moment('Earlier this week', CALL, TODAY - 0.05);
        w.moment('Today', TODAY);
        [say.to[2] - 0.55, say.to[3] - 0.5, say.to[4] - 0.5].forEach((at, i) => film.mark(TROUBLE[i], at, { until: TODAY }));
        film.note(how.join(' '), COST + 0.25);

        const tag = (className, text, at, until, place, from = 1.6) => {
            const node = w.el(`film-tag ${className}`, text);
            w.slam(node, at, from);
            if (until < END) w.tl.set(node, { autoAlpha: 0 }, until);
            w.pin(node, place, at - 0.05, until);
        };
        tag('', 'Marcus', 0.35, REVEAL + 0.1, () => [-2.55, 2.14, 15.4]);
        tag('cine-yours', 'Your shop', SEEN - 0.12, CALL, () => [-2.7, 1.95, 0.2]); // in its window, under its own name
        tag('cine-lost', cost, COST, END + 9, (t) => [passing(t), 2.3, 1.75], 2); // it walks away with Marcus
    },

    sounds: [
        { url: file('clippers'), at: 0, end: REVEAL, loop: true, volume: [[0, 0.05], [REVEAL - 0.3, 0.05], [REVEAL, 0]] },
        { url: file('whoosh'), at: REVEAL - 0.05, volume: 0.2 },
        { url: file('thud'), at: SEEN - 0.08, volume: 0.4 },
        { url: file('phone'), at: BELL[0] - 0.02, end: BELL[1] + 0.25, volume: [[BELL[0], 0.3], [BELL[0] + 0.24, 0.3], [BELL[0] + 0.4, 0.08], [BELL[1] + 0.25, 0.06]] },
        { url: file('click'), at: BELL[1] + 0.2, volume: 0.4 }, // Marcus hangs up
        { url: file('room'), at: CAME, end: NIGHT, volume: [[CAME, 0.2], [NIGHT - 0.2, 0.2], [NIGHT, 0]] },
        { url: file('clippers'), at: CAME, end: NIGHT, loop: true, volume: 0.03 },
        { url: file('door'), at: LEAVES, volume: 0.16 },
        { url: file('click'), at: NIGHT, volume: 0.45 }, // the lights
        { url: file('night'), at: NIGHT, end: TODAY + 0.1, volume: [[NIGHT, 0.2], [TODAY - 0.1, 0.2], [TODAY + 0.1, 0]] },
        { url: file('thud'), at: COST + 0.08, volume: 0.42 },
    ],
};
