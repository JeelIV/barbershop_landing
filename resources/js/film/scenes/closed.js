// Problem 4: late at night somebody wants a time, the door is locked, and they go.
import { line, ramp, file } from '../timing.js';

const say = line('closed', 0.6);
const NOBODY = say.from[0] + 1.1;  // "...nobody answers your phone."
const DOOR = NOBODY - 0.1;
const THEM = say.from[1] - 0.2;    // "So they book somewhere else."
const FLIP = 1.5;
const ARRIVE = [0.9, NOBODY + 0.6];
const AWAY = [THEM + 0.1, THEM + 1.8];
/* The lamps go out one after another. */
const SWITCHES = [0.6, 0.9, 1.2];
const power = (t) => [1, 0.66, 0.4, 0.16][SWITCHES.filter((s) => t >= s).length];

export default {
    length: say.end + 2.2,
    say,
    dip: true, // the day has turned into night
    shade: { from: 0, side: 'left' },

    shots: [
        {
            at: 0, pos: [[-0.3, 2.8, 14.5], [0.9, 2.35, 11.2]], target: [[0.4, 2.1, 0], [1.4, 1.95, 0]], fov: [38, 35], shift: [0.19, 0],
            tall: { fov: [64, 58], shift: [0, 0.13] },
        },
        {
            at: DOOR, pos: [[2.7, 2.05, 7.8], [2.5, 1.95, 6.9]], target: [[1.7, 1.75, 0], [1.75, 1.7, 0]], fov: [37, 35], shift: [0.2, 0],
            tall: { fov: [62, 58], shift: [0, 0.16] },
        },
        { // back far enough to watch them go
            at: THEM, pos: [[2.4, 2.2, 10], [2, 2.45, 11.8]], target: [[2.9, 1.7, 0], [2.9, 1.75, 0]], fov: [38, 38], shift: [0.17, 0],
            tall: { fov: [66, 66], shift: [0, 0.15] },
        },
    ],

    act: (t) => ({
        power: power(t),
        still: true,
        closed: t >= FLIP + 0.3,
        flip: ramp(t, FLIP, FLIP + 0.6),
        late: t < AWAY[0] ? ramp(t, ...ARRIVE) : 1 - 0.9 * ramp(t, ...AWAY),
        leaving: t >= AWAY[0],
        word: ramp(t, NOBODY + 0.3, NOBODY + 0.7), // "...nobody answers."
    }),

    words(w, info, { say: spoken }) {
        w.problem(info, spoken);
    },

    sounds: [
        { url: file('night'), at: 0, volume: 0.22 },
        ...SWITCHES.map((at) => ({ url: file('click'), at, volume: 0.35 })),
        { url: file('click'), at: FLIP + 0.3, volume: 0.25 },
        { url: file('thud'), at: NOBODY + 0.35, volume: 0.3 },
        { url: file('whoosh'), at: DOOR - 0.22, volume: 0.22 },
    ],
};
