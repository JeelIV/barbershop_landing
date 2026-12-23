// Problem 3: somebody walks in while the chair is busy, the barber has to guess, and they go.
import { line, ramp, file } from '../timing.js';

const say = line('walkin', 0.5);
const GUESS = say.from[0] + (say.to[0] - say.from[0]) * 0.55; // "You can only guess."
const GO = say.from[1] - 0.2;                                  // "So they walk out."
const IN = [0.1, say.from[0] + 0.9];
const OUT = [GO + 0.2, GO + 1.8];

const room = { pos: [[-2.3, 2.15, -6.7], [-1.5, 2.08, -5.8]], target: [[1.05, 1.4, -0.8], [0.45, 1.55, -2.7]], fov: [37, 34], shift: [0.2, 0], tall: { fov: [64, 58], shift: [0, 0.14] } };

export default {
    length: say.end + 2.2,
    say,
    shade: { from: 0, side: 'left' },

    shots: [
        { at: 0, ...room },
        {
            at: GUESS, pos: [[-0.85, 2.35, -7.1], [-1.55, 2.2, -7.45]], target: [[-4.45, 1.74, -9.2], [-4.55, 1.76, -9.25]], fov: [35, 32], shift: [0.2, 0],
            tall: { fov: [62, 56], shift: [0, 0.16] },
        },
        { at: GO, ...room, pos: [[-1.7, 2.1, -6], [-2.3, 2.2, -6.8]], target: [[0.7, 1.45, -2], [1.05, 1.4, -0.8]], fov: [34, 37] },
    ],

    door: (t) => ramp(t, 0, 0.55) - ramp(t, 1.7, 2.4) + ramp(t, OUT[0] + 0.4, OUT[0] + 1.2),

    act: (t) => ({
        walk: t < GO ? ramp(t, ...IN) : 1 - 0.75 * ramp(t, ...OUT),
        back: t >= GO, // on the way out again
        look: ramp(t, GUESS + 0.2, GUESS + 0.7) - ramp(t, GO - 0.3, GO), // a glance up from the cut
        snip: 1 - ramp(t, GUESS + 0.2, GUESS + 0.5),
    }),

    words(w, info, { say: spoken }) {
        w.problem(info, spoken);
    },

    sounds: [
        { url: file('door'), at: 0.05, volume: 0.25 },
        { url: file('clippers'), at: GUESS, end: GO, loop: true, volume: [[GUESS, 0], [GUESS + 0.3, 0.07], [GO - 0.3, 0.07], [GO, 0]] },
        { url: file('door'), at: OUT[0] + 0.5, volume: 0.25 },
        { url: file('whoosh'), at: GUESS - 0.22, volume: 0.22 },
        { url: file('whoosh'), at: GO - 0.22, volume: 0.22 },
    ],
};
