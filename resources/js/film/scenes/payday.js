// Problem 6: the barber's count and yours do not match.
import { line, ramp, file } from '../timing.js';

const say = line('payday', 0.4);
const MINE = say.from[0] + (say.to[0] - say.from[0]) * 0.27; // "...you say seven cuts."
const HIS = say.from[0] + (say.to[0] - say.from[0]) * 0.64;  // "Your barber says nine."
const ARGUE = say.from[1] - 0.2;

export default {
    length: say.end + 2.2,
    say,
    shade: { from: 0, side: 'left' },

    shots: [
        {
            at: 0, pos: [[-0.1, 2.75, -8], [0.7, 2.45, -9]], target: [[3.25, 1.55, -11.1], [3.15, 1.55, -11.2]], fov: [40, 37], shift: [0.2, 0],
            tall: { fov: [70, 64], shift: [0, 0.14] },
        },
        {
            at: ARGUE, pos: [[0.95, 2.15, -10], [1.2, 2.1, -10.25]], target: [[2.55, 1.72, -11.6], [2.57, 1.74, -11.6]], fov: [36, 33], shift: [0.2, 0],
            tall: { fov: [60, 54], shift: [0, 0.16] },
        },
    ],

    act: (t) => ({ shake: ramp(t, ARGUE, ARGUE + 0.3) - ramp(t, say.end + 0.6, say.end + 1.1) }),

    words(w, info, { say: spoken }) {
        w.problem(info, spoken);
        /* The two counts, each on the side of the shop it belongs to. */
        const mine = w.el('film-tag', 'You: 7 cuts');
        const theirs = w.el('film-tag film-tag-red', 'Barber: 9 cuts');
        w.slam(mine, MINE, 1.8);
        w.slam(theirs, HIS, 1.8);
        w.tl.set([mine, theirs], { autoAlpha: 0 }, ARGUE);
        w.pin(mine, () => [3.45, 1.7, -10.7], MINE, ARGUE);
        w.pin(theirs, () => [2.6, 2.35, -11.6], HIS, ARGUE);
    },

    sounds: [
        { url: file('pop'), at: MINE, volume: 0.22 },
        { url: file('pop'), at: HIS, volume: 0.22 },
        { url: file('thud'), at: ARGUE, volume: 0.3 },
        { url: file('whoosh'), at: ARGUE - 0.22, volume: 0.2 },
    ],
};
