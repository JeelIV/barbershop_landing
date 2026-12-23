// The turn: the tangle pulls straight, and it is morning outside the shop.
import { line, ramp, file } from '../timing.js';

const say = line('turn', 0.4);
const OUT = say.from[1] - 0.45; // "Meet ChairThread..."

export default {
    length: say.end + 2.6,
    say,
    music: 'turn',
    flash: OUT,
    card: say.from[2], // the four things the shop gets
    shade: { from: 0, side: 'bottom' },
    station: (t) => (t < OUT ? 'slips' : 'turn'),

    shots: [
        {
            at: 0, pos: [[0.2, 2.85, -6.6], [0.5, 2.6, -5.6]], target: [[2.7, 1.55, -10.4], [1.5, 1.7, -3.4]], fov: [44, 42], shift: [0, 0],
            tall: { fov: [70, 66], shift: [0, 0.04] },
        },
        {
            at: OUT, pos: [[1.2, 2.3, 9], [0, 2.9, 19.5]], target: [[1.1, 2.3, 0], [0, 2.6, 0]], fov: [35, 38], shift: [0, 0.2],
            tall: { fov: [52, 58], shift: [0, 0.22] },
        },
    ],

    door: (t) => (t < OUT ? 0 : 1 - ramp(t, OUT + 0.6, OUT + 1.8)),

    act: (t) => ({ thread: t < OUT ? { grow: ramp(t, 0.1, 1.3), straight: ramp(t, say.from[0] + 0.5, OUT - 0.3) } : undefined }),

    words(w, info, { say: spoken, end, problems }) {
        const way = w.group('film-bottom');
        w.spoken('There is a simpler way to run your shop.', spoken.from[0], spoken.to[0], 'film-ask', way);
        w.hide(way, OUT - 0.1);
        /* The heading comes from the admin in two parts: the name, then what it is. */
        const [name, ...rest] = info.title.split(':');
        const meet = w.group('film-bottom');
        w.headline(name.trim(), spoken.from[1], meet, 'wide');
        w.spoken(rest.join(':').trim(), spoken.from[1] + 1.1, spoken.to[1], 'film-sub', meet);
        w.spoken(info.body, spoken.from[2], spoken.to[2], 'film-how', meet);
        /* The two problems of this video, to tick like the four before them. */
        if (problems.length) w.checks('Do these happen in your shop too?', problems, spoken.from[2] + 0.6, meet, { asked: true });
        const mine = w.el('film-mine', '', meet, 'div');
        w.el('film-mine-text', '', mine, 'span').dataset.tally = 'all';
        w.el('film-mine-go', 'Get a demo for these →', mine, 'a').href = '#demo';
        w.rise(mine, spoken.from[2] + 1.4, { y: 14 }, 0.4);
        if (end) w.rise(end, spoken.from[2] + 0.2, { y: 40 }, 0.6);
    },

    sounds: [
        { url: file('shimmer'), at: say.from[0] + 0.3, volume: 0.2 },
        { url: file('whoosh'), at: OUT - 0.3, volume: 0.3 },
        { url: file('door'), at: OUT + 0.5, volume: 0.2 },
    ],
};
