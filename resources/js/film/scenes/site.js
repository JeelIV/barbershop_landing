// Jordan opens the shop's website: the real screen comes up out of the phone in Jordan's hands.
import { line, file } from '../timing.js';
import { indoors, SHOULDER, BEHIND } from './evening.js';

const say = line('site', 0.4);
const OPEN = say.to[0] + 0.1;   // the phone's screen becomes the page's screen
const WORDS = say.from[1];      // "Your shop's name, your services, your prices."
const TAP = say.end + 0.7;

export default {
    length: say.end + 2,
    say,
    music: 'home',
    shade: { from: 0, side: 'left' },
    station: 'closed',
    rest: say.end,

    shots: [
        { at: 0, ...SHOULDER, shift: [0.2, 0], tall: { fov: [60, 48], shift: [0, 0.18] } },
        { at: OPEN, ...BEHIND, shift: [0.14, 0], tall: { fov: [48, 52], shift: [0, 0.18] } },
    ],

    act: () => indoors(),

    screen: (t) => (t < OPEN ? null : {
        name: 'site',
        glow: t < WORDS || t > WORDS + 3.3 ? '' : t < WORDS + 1.15 ? 'name' : t < WORDS + 2.1 ? 'services' : 'prices',
        tap: t >= TAP && t < TAP + 0.6 ? 'book' : '',
    }),

    words(w, info, { say: spoken }) {
        w.story(info, spoken, { name: 'Your website', card: true, tryIt: true });
    },

    sounds: [
        { url: file('room'), at: 0, loop: true, end: say.end + 2, volume: 0.3 },
        { url: file('click'), at: 0.2, volume: 0.2 },
        { url: file('whoosh'), at: OPEN - 0.2, volume: 0.25 },
        { url: file('pop'), at: say.from[2] - 0.1, volume: 0.18 },
        { url: file('click'), at: TAP, volume: 0.3 },
    ],
};
