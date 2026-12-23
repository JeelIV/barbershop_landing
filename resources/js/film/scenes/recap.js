// The four of them together: the camera leaves the shop behind.
import { line, ramp, file } from '../timing.js';

const say = line('recap', 0.4);

export default {
    length: say.end + 2.6,
    say,
    station: 'closed',
    shade: { from: 0, side: 'middle' },

    shots: [
        {
            at: 0, pos: [[1.4, 2.4, 11], [-0.3, 3.7, 25]], target: [[1.4, 1.9, 0], [0, 2.9, 0]], fov: [36, 36], shift: [0, -0.04],
            tall: { fov: [66, 60], shift: [0, -0.08] },
        },
    ],

    act: (t) => ({ power: 0.16, closed: true, late: 0, souls: ramp(t, 0.4, say.end) }),

    words(w, info, { say: spoken }) {
        const stack = w.group('film-middle');
        const four = w.el('film-giant', '4', stack);
        w.slam(four, spoken.from[0], 3);
        w.spoken('people wanted your chair today.', spoken.from[0] + 0.45, spoken.to[0], 'film-sub', stack);
        w.spoken('How many did you keep?', spoken.from[1], spoken.to[1], 'film-ask', stack);
        /* The visitor's own answers, counted. Hidden until one of them was "yes". */
        const mine = w.el('film-tally', '', stack, 'div');
        mine.dataset.tally = 'day';
        w.rise(mine, spoken.from[1] + 0.8, { y: 14 }, 0.4);
    },

    sounds: [
        { url: file('night'), at: 0, volume: 0.2 },
        { url: file('whoosh'), at: 0.1, volume: 0.25 },
        { url: file('shimmer'), at: 0.55, volume: 0.15 },
        { url: file('thud'), at: say.from[1] - 0.15, volume: 0.3 },
    ],
};
