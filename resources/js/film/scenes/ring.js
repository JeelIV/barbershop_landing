// Problem 1: the desk phone rings while the barber is mid-cut, and stops before anyone can answer.
import { line, ramp, file } from '../timing.js';

const say = line('ring', 0.9); // the first ring is heard on its own
const CUTTING = say.from[0] + 1.05; // "...while you're cutting."
const GONE = say.from[2] - 0.2;
// The rings inside phone.m4a, which is played twice.
const AGAIN = 3.3;
const BELLS = [[0.15, 1.24], [1.7, 2.79], [AGAIN, AGAIN + 1.09]];
const ringing = (t) => (BELLS.some(([a, b]) => t >= a && t < b) ? 1 : 0);

const phone = { pos: [[4.4, 2.08, -3.85], [3.9, 1.86, -4.3]], target: [[3.08, 1.25, -5.4], [3.08, 1.25, -5.4]], fov: [37, 34], shift: [0.2, -0.02], tall: { fov: [62, 58], shift: [0, 0.17] } };

export default {
    length: say.end + 2.6,
    say,
    shade: { from: 0, side: 'left' },

    /* Each shot runs until the next one cuts in. [start, end] for everything that moves.
       fov is for a wide screen; tall holds what differs on a phone held upright. */
    shots: [
        { at: 0, ...phone },
        {
            at: CUTTING, pos: [[-0.85, 2.32, -7.15], [-1.6, 2.14, -7.52]], target: [[-4.5, 1.72, -9.25], [-4.55, 1.74, -9.25]], fov: [34, 31], shift: [0.2, 0],
            tall: { fov: [62, 56], shift: [0, 0.16] },
        },
        { at: GONE, ...phone, pos: [[3.95, 1.9, -4.2], [4.15, 2, -4.05]], fov: [34, 36] }, // the phone has gone quiet
    ],

    act: (t) => ({
        ring: ringing(t),
        look: ramp(t, say.from[1], say.from[1] + 0.6), // the barber looks across, hands full
        snip: 1 - ramp(t, say.from[1], say.from[1] + 0.3),
    }),

    words(w, info, { say: spoken }) {
        w.problem(info, spoken);
        const shout = w.el('film-shout', 'RING RING');
        w.slam(shout, 0.2);
        w.tl.set(shout, { autoAlpha: 0 }, CUTTING);
        w.pin(shout, () => [3.08, 1.62, -5.4], 0.15, CUTTING, ringing);
    },

    sounds: [
        { url: file('phone'), at: 0.15, volume: [[0.15, 0.4], [say.from[0] - 0.2, 0.4], [say.from[0], 0.08]] },
        { url: file('clippers'), at: CUTTING, end: GONE, loop: true, volume: [[CUTTING, 0], [CUTTING + 0.3, 0.07], [GONE - 0.3, 0.07], [GONE, 0]] },
        { url: file('phone'), at: AGAIN, end: AGAIN + 1.3, volume: 0.08 },
        { url: file('click'), at: say.from[2] - 0.35, volume: 0.45 }, // the caller hangs up
        { url: file('whoosh'), at: CUTTING - 0.22, volume: 0.25 },
        { url: file('whoosh'), at: GONE - 0.22, volume: 0.22 },
    ],
};
