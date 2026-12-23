// Sent. Then out through the window, where the booking runs back across town to the shop as a golden thread.
import { line, ramp, file } from '../timing.js';
import { indoors, shut, blink, BEHIND } from './evening.js';

const say = line('booked', 0.3);
const NAME = [0.25, 0.95];
const NUMBER = [1.0, 1.7];
const SEND = 1.9;
const OUT = 2.8;                // out of the window
const LAND = OUT + 3.4;         // the thread reaches the sign
const END = LAND + 2.4;

export default {
    length: END,
    say,
    music: 'home',
    flash: OUT,
    hush: [say.from[1] - 0.15, say.to[1]], // the music holds its breath for "your phone never rang"
    shade: { from: 0, side: 'left' },
    station: 'closed',
    rest: OUT - 0.4, // coming back to this part shows the booking, not the sky

    shots: [
        { at: 0, ...BEHIND, shift: [0.14, 0], tall: { fov: [48, 52], shift: [0, 0.18] } },
        { at: OUT, pos: [[27.4, 8.5, -26], [28.6, 9.6, -23]], target: [[25.2, 7.5, -31.5], [24, 7.8, -30]], fov: [36, 42], shift: [0.16, 0], tall: { fov: [52, 60], shift: [0, 0.14] } },
        {
            at: OUT + 1.2, pos: [[28.6, 9.6, -23], [20, 20, 14], [-4.5, 8.6, 19]], target: [[24, 7.8, -30], [12, 11.5, -16], [0.5, 4, 0]], fov: [42, 42], shift: [0.15, 0],
            tall: { pos: [[28.6, 9.6, -23], [22, 24, 22], [-3, 12, 33]], target: [[24, 7.8, -30], [13, 11.5, -16], [3, 4.6, -4]], fov: [60, 64], shift: [0, 0.12] },
        },
        {
            at: LAND + 0.1, pos: [[-4.5, 8.6, 19], [-3.8, 7.6, 17.4]], target: [[0.5, 4, 0], [0.3, 3.8, 0]], fov: [42, 41], shift: [0.15, 0],
            tall: { pos: [[-3, 12, 33], [-2.5, 11, 31]], target: [[3, 4.6, -4], [2.8, 4.4, -4]], fov: [64, 63], shift: [0, 0.12] },
        },
    ],

    act: (t) => (t < OUT ? indoors() : {
        ...shut,
        sign: blink(t - LAND),
        deep: 1,
        fog: [48, 132],
        city: { focus: 1 - ramp(t, OUT + 1, OUT + 2.4), thread: ramp(t, OUT + 0.8, LAND) },
    }),

    screen: (t) => (t >= OUT ? null : {
        name: 'booked',
        typedName: ramp(t, ...NAME),
        typedNumber: ramp(t, ...NUMBER),
        tap: t >= SEND && t < SEND + 0.3 ? 'send' : '',
        sent: t >= SEND + 0.25,
    }),

    words(w, info, { say: spoken }) {
        w.story(info, spoken, { name: 'Booked', card: true, tryIt: 'Try it: tap the phone', tryUntil: OUT });
    },

    sounds: [
        { url: file('room'), at: 0, loop: true, end: OUT + 0.2, volume: [[0, 0.3], [OUT - 0.2, 0.3], [OUT + 0.2, 0]] },
        { url: file('keys'), at: NAME[0], volume: 0.22 },
        { url: file('click'), at: SEND, volume: 0.32 },
        { url: file('chime'), at: SEND + 0.3, volume: 0.3 },
        { url: file('whoosh'), at: OUT - 0.25, volume: 0.28 },
        { url: file('night'), at: OUT, loop: true, end: END, volume: 0.2 },
        { url: file('shimmer'), at: OUT + 0.9, volume: 0.22 },
        { url: file('chime'), at: LAND, volume: 0.18 },
    ],
};
