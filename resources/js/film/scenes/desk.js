// The next morning at the front desk: the sun comes up, the booking lands on the calendar, one tap confirms it.
import { line, ramp, file } from '../timing.js';

const MONITOR = [3.7, 1.66, -5.7]; // the calendar grows out of the screen on the desk
const TRY = 'Try it: tap the screen';
const tapping = (t, at) => t >= at && t < at + 0.5;

const arrive = line('calendar', 1.7);
const IN = 1.2;                        // through the door, to the desk
const SCREEN = 2.0;
const LAND = 2.8;                      // the booking drops into its place
const HEADS = 3.5;                     // one column for each barber
const GAPS = 4.3;                      // ... so open gaps are easy to see
const WALK = 5.3;                      // a tap on a free time
const END = 7.4;

export const calendar = {
    length: END,
    say: arrive,
    music: 'day',
    flash: IN,
    shade: { from: 0, side: 'left' },
    station: 'calendar',

    shots: [
        {
            at: 0, pos: [[0.1, 2.25, 11.4], [0.6, 2.55, 7]], target: [[0.7, 2.15, 0], [1.3, 2.1, 0]], fov: [40, 40], shift: [0.17, 0],
            tall: { pos: [[0.6, 2.4, 20], [1, 2.6, 15]], fov: [66, 66], shift: [0, 0.13] },
        },
        {
            at: IN, pos: [[-0.6, 3.1, -0.9], [0.5, 2.75, -2.6]], target: [[3, 1.3, -5.2], [3.7, 1.45, -5.7]], fov: [46, 42], shift: [0.14, 0],
            tall: { pos: [[-0.4, 3.2, 0], [0.4, 2.9, -1.6]], fov: [62, 58], shift: [0, 0.2] },
        },
    ],

    door: (t) => (t < IN ? ramp(t, IN - 0.8, IN - 0.1) : 0), // shut again behind us, so it is not in the way
    /* Night turns into morning before we are through the door. */
    act: (t) => (t < IN ? { time: 1 - 0.94 * ramp(t, 0.1, IN) } : {}),

    screen: (t) => (t < SCREEN ? null : {
        device: 'desk',
        from: MONITOR,
        landed: t >= LAND,
        heads: t >= HEADS && t < GAPS,
        gaps: t >= GAPS && t < WALK,
        walkin: t >= WALK + 0.2,
        tap: tapping(t, WALK) ? 'walkin' : '',
    }),

    words(w, info, { say }) {
        w.story(info, say, { name: 'Your calendar', card: true, tryIt: TRY });
    },

    sounds: [
        { url: file('shimmer'), at: 0.2, volume: 0.24 },
        { url: file('door'), at: IN - 0.75, volume: 0.14 },
        { url: file('whoosh'), at: IN - 0.25, volume: 0.24 },
        { url: file('room'), at: IN, loop: true, end: END, volume: 0.22 },
        { url: file('pop'), at: SCREEN, volume: 0.2 },
        { url: file('chime'), at: LAND, volume: 0.28 },
        { url: file('click'), at: WALK, volume: 0.32 },
        { url: file('pop'), at: WALK + 0.2, volume: 0.24 },
    ],
};

const sure = line('confirm', 0.3);
const OK = sure.to[0] + 0.05;          // the tap on Confirm
const MOVE = OK + 1.3;                 // or somewhere else
const SURE = 5.2;

export const confirm = {
    length: SURE,
    say: sure,
    music: 'day',
    shade: { from: 0, side: 'left' },
    station: 'calendar',

    shots: [
        {
            at: 0, pos: [[0.5, 2.75, -2.6], [1.1, 2.5, -3.2]], target: [[3.7, 1.45, -5.7], [3.7, 1.6, -5.7]], fov: [42, 40], shift: [0.14, 0],
            tall: { pos: [[0.4, 2.9, -1.6], [0.9, 2.7, -2.2]], fov: [58, 56], shift: [0, 0.2] },
        },
    ],

    act: () => ({}),

    screen: (t) => ({
        device: 'desk',
        from: MONITOR,
        landed: true,
        walkin: true,
        pop: true,
        ok: t >= OK + 0.2,
        gaps: t >= MOVE,
        tap: tapping(t, OK) ? 'confirm' : '',
    }),

    words(w, info, { say }) {
        w.story(info, say, { name: 'Confirm', tryIt: TRY });
    },

    sounds: [
        { url: file('room'), at: 0, loop: true, end: SURE, volume: 0.22 },
        { url: file('click'), at: OK, volume: 0.34 },
        { url: file('chime'), at: OK + 0.2, volume: 0.22 },
    ],
};
