// Problem 2: two people write two names into the same half hour.
import { line, ramp, file } from '../timing.js';

const say = line('book', 0.45);
const CLOSE = say.from[1] - 0.2;
const ONE = [0.55, 1.35];
const TWO = [1.6, 2.4];

export default {
    length: say.end + 2.2,
    say,
    shade: { from: 0, side: 'deep' }, // the white page is bright behind the words

    shots: [
        {
            at: 0, pos: [[3.3, 2.75, -4.55], [3.55, 2.45, -4.98]], target: [[3.74, 1.13, -5.55], [3.82, 1.15, -5.53]], fov: [45, 41], shift: [0.27, 0],
            tall: { fov: [68, 64], shift: [0, 0.18] },
        },
        {
            at: CLOSE, pos: [[3.74, 2.22, -4.98], [3.8, 2.06, -5.05]], target: [[3.9, 1.16, -5.5], [3.9, 1.16, -5.5]], fov: [44, 40], shift: [0.27, 0],
            tall: { fov: [60, 56], shift: [0, 0.18] },
        },
    ],

    act: (t) => ({
        page: { one: ramp(t, ...ONE), two: ramp(t, ...TWO), circle: ramp(t, CLOSE + 0.45, CLOSE + 1) },
        hands: [
            { reach: ramp(t, 0.1, ONE[0]) - ramp(t, ONE[1], ONE[1] + 0.45), write: ramp(t, ...ONE) },
            { reach: ramp(t, TWO[0] - 0.45, TWO[0]) - ramp(t, TWO[1] + 0.2, TWO[1] + 0.75), write: ramp(t, ...TWO) },
        ],
    }),

    words(w, info, { say: spoken }) {
        w.problem(info, spoken);
    },

    sounds: [
        { url: file('scribble'), at: ONE[0], volume: 0.3 },
        { url: file('scribble'), at: TWO[0], volume: 0.3 },
        { url: file('whoosh'), at: CLOSE - 0.22, volume: 0.22 },
        { url: file('thud'), at: CLOSE + 0.9, volume: 0.3 },
    ],
};
