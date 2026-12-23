// Three taps: a service, a barber, a time. The times that are taken fall away.
import { line, file } from '../timing.js';
import { indoors, BEHIND } from './evening.js';

const say = line('time', 0.3);
/* One tap as each of the three words is said. */
const PICK = [say.from[0] + 1.25, say.from[0] + 1.9, say.from[0] + 2.65];
const DROP = say.from[1] + 0.35;
const GOLD = say.end - 0.3;
const END = say.end + 2.8;           // time to read the green card

export default {
    length: END,
    say,
    music: 'home',
    shade: { from: 0, side: 'left' },
    station: 'closed',
    rest: say.end,

    shots: [{ at: 0, ...BEHIND, shift: [0.14, 0], tall: { fov: [48, 52], shift: [0, 0.18] } }],

    act: () => indoors(),

    screen: (t) => ({
        name: 'time',
        picked: PICK.filter((at) => t >= at).length,
        tap: ['service', 'barber', 'time'][PICK.findIndex((at) => t >= at && t < at + 0.5)] ?? '',
        taken: t < DROP ? 'shown' : t < DROP + 0.7 ? 'falling' : 'gone',
        gold: t >= GOLD,
    }),

    words(w, info, { say: spoken }) {
        w.story(info, spoken, { name: 'Pick a time', card: true, tryIt: 'Try it: tap the phone' });
    },

    sounds: [
        { url: file('room'), at: 0, loop: true, end: END, volume: 0.3 },
        ...PICK.map((at) => ({ url: file('click'), at, volume: 0.32 })),
        { url: file('paper'), at: DROP - 0.1, volume: 0.3 },
        { url: file('shimmer'), at: GOLD, volume: 0.14 },
    ],
};
