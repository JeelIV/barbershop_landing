// Problem 5: closing time, the day is added up by hand, and one slip goes missing.
import { line, ramp, file } from '../timing.js';

const say = line('slips', 0.4);
const COUNT = 1.4;                 // adding it up by hand
const LOSE = say.from[1] - 0.2;    // "Lose one..."

export default {
    length: say.end + 2.2,
    say,
    shade: { from: 0, side: 'left' },

    shots: [
        {
            at: 0, pos: [[1.1, 2.65, -8.5], [1.8, 2.45, -9.4]], target: [[3.75, 1.3, -10.65], [3.75, 1.25, -10.65]], fov: [40, 36], shift: [0.2, 0],
            tall: { fov: [70, 64], shift: [0, 0.15] },
        },
        {
            at: COUNT, pos: [[2.55, 2.3, -9.75], [2.8, 2.12, -9.95]], target: [[3.72, 1.24, -10.6], [3.72, 1.22, -10.6]], fov: [38, 35], shift: [0.2, 0],
            tall: { fov: [64, 58], shift: [0, 0.17] },
        },
        {
            at: LOSE, pos: [[1.35, 2.05, -9.5], [1.95, 1.25, -10.25]], target: [[3.35, 1.18, -10.9], [2.72, 0.1, -11.15]], fov: [39, 33], shift: [0.2, 0],
            tall: { fov: [66, 58], shift: [0, 0.17] },
        },
    ],

    act: (t) => ({
        drop: ramp(t, 0.15, COUNT + 0.5),
        lone: ramp(t, say.from[1] - 0.1, say.from[1] + 1.6), // the slip leaves the counter
    }),

    words(w, info, { say: spoken }) {
        w.problem(info, spoken);
    },

    sounds: [
        { url: file('paper'), at: 0.2, volume: 0.3 },
        { url: file('keys'), at: COUNT, volume: 0.2 },
        { url: file('paper'), at: say.from[1] - 0.1, end: say.from[1] + 0.9, volume: 0.22 },
        { url: file('click'), at: say.from[1] + 1.55, volume: 0.2 },
        { url: file('whoosh'), at: COUNT - 0.22, volume: 0.2 },
        { url: file('whoosh'), at: LOSE - 0.22, volume: 0.2 },
    ],
};
