// Jordan opens the shop's website: the real screen comes up out of the phone in Jordan's hands.
import { line, file } from '../timing.js';
import { indoors, SHOULDER, BEHIND } from './evening.js';

const say = line('site', 0.35);
const OPEN = 0.9;               // the phone's screen becomes the page's screen
const WORDS = 1.6;              // your shop's name, your services, your prices, one after another
const TAP = 4.6;
const END = 6;

export default {
    length: END,
    say,
    music: 'home',
    shade: { from: 0, side: 'left' },
    station: 'closed',
    rest: TAP - 0.3,

    shots: [
        { at: 0, ...SHOULDER, shift: [0.2, 0], tall: { fov: [60, 48], shift: [0, 0.18] } },
        { at: OPEN, ...BEHIND, shift: [0.14, 0], tall: { fov: [48, 52], shift: [0, 0.18] } },
    ],

    act: () => indoors(),

    screen: (t) => (t < OPEN ? null : {
        name: 'site',
        glow: t < WORDS || t > WORDS + 2.1 ? '' : t < WORDS + 0.7 ? 'name' : t < WORDS + 1.4 ? 'services' : 'prices',
        tap: t >= TAP && t < TAP + 0.6 ? 'book' : '',
    }),

    words(w, info, { say: spoken }) {
        w.story(info, spoken, { name: 'Your website', card: true, tryIt: 'Try it: tap the phone' });
    },

    sounds: [
        { url: file('room'), at: 0, loop: true, end: END, volume: 0.3 },
        { url: file('click'), at: 0.2, volume: 0.2 },
        { url: file('whoosh'), at: OPEN - 0.2, volume: 0.25 },
        { url: file('pop'), at: say.from[0] + 0.5, volume: 0.18 }, // the green card
        { url: file('click'), at: TAP, volume: 0.3 },
    ],
};
