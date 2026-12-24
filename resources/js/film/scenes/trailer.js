// The first screen's trailer, the only one: what a missed call costs, then each of the four things a shop gets, with
// its name over the caption. It plays by itself beside the headline, so its picture keeps to the free side of the
// screen and its captions have to make sense in silence.
import { ramp, file } from '../timing.js';

const MISS = 2.6;               // the barber looks across, hands full
const BOOK = 5.1;               // the booking website: the same chair, and the client books on a phone
const DESK = 9.1;               // the front desk: the booking on the shop's calendar
const APP = 12.4;               // the barber app: who is next
const MONEY = 15.7;             // the owner view: today's money, on the computer and on the phone
const SIGN = 19.5;              // the shop, with its name on it
const END = 22.7;
const CUTS = [0, MISS, BOOK, DESK, APP, MONEY, SIGN];

// On the client's phone: a service, a barber, a time, then a name and a number.
const PICK = [BOOK + 0.55, BOOK + 0.95, BOOK + 1.35];
const FORM = BOOK + 2;
const SEND = FORM + 0.75;
const SENT = SEND + 0.2;
const LAND = DESK + 0.65;       // the booking drops into its place
const FINGER = APP + 0.75;      // the app opens with a finger
const NEXT = APP + 1.35;        // ... and points at the next client
const HAND = MONEY + 0.95;      // the same figures on the owner's phone
const SHOW = HAND + 0.55;       // the app keeps money hidden until it is asked for

const PHONE = [3.08, 1.62, -5.4];
const MONITOR = [3.7, 1.66, -5.7];
const SAMS_PHONE = [-2.55, 1.3, -8.1];
const BELLS = [[0.15, 1.24], [1.6, 2.5]];
const ringing = (t) => (BELLS.some(([a, b]) => t >= a && t < b) ? 1 : 0);
const tapping = (t, at) => t >= at && t < at + 0.4;
const LOW = [0, -0.02];         // on an upright phone the picture is in the middle, between the headline and the buttons

export default {
    length: END,
    say: { clip: null, text: [], from: [], to: [], end: END },
    music: 'day',
    shade: { from: 0, side: 'none' },
    station: (t) => (t < BOOK ? 'ring' : t < APP ? 'calendar' : t < MONEY ? 'unlock' : t < SIGN ? 'money' : 'open'),

    shots: [
        { at: 0, pos: [[4.4, 2.08, -3.85], [3.9, 1.86, -4.3]], target: [[3.08, 1.25, -5.4], [3.08, 1.25, -5.4]], fov: [37, 33], shift: [0.24, 0.05], tall: { fov: [60, 54], shift: LOW } },
        {
            at: MISS, pos: [[-0.85, 2.32, -7.15], [-1.6, 2.14, -7.52]], target: [[-4.5, 1.72, -9.25], [-4.55, 1.74, -9.25]], fov: [35, 31], shift: [0.24, 0.03],
            tall: { fov: [60, 54], shift: LOW },
        },
        {
            at: BOOK, pos: [[-0.7, 2.4, -6.9], [-1.1, 2.3, -7.2]], target: [[-4.5, 1.6, -9.25], [-4.5, 1.6, -9.25]], fov: [40, 38], shift: [0.24, 0],
            tall: { fov: [66, 62], shift: LOW },
        },
        {
            at: DESK, pos: [[-0.2, 2.95, -1.6], [0.6, 2.7, -2.7]], target: [[3.2, 1.4, -5.4], [3.7, 1.5, -5.7]], fov: [44, 41], shift: [0.22, 0],
            tall: { pos: [[-0.2, 3, -0.8], [0.5, 2.8, -1.8]], fov: [60, 56], shift: LOW },
        },
        {
            at: APP, pos: [[0.9, 2.4, -5.3], [0, 2.15, -6.3]], target: [[-2.75, 1.55, -8.3], [-2.75, 1.58, -8.3]], fov: [38, 33], shift: [0.2, 0],
            tall: { pos: [[0.9, 2.6, -4.8], [0, 2.35, -6]], fov: [54, 49], shift: LOW },
        },
        {
            at: MONEY, pos: [[-0.6, 3.1, -0.9], [0.7, 2.7, -2.7]], target: [[3, 1.3, -5.2], [3.7, 1.5, -5.7]], fov: [46, 41], shift: [0.22, 0],
            tall: { pos: [[-0.4, 3.2, 0], [0.7, 2.8, -1.9]], fov: [62, 57], shift: LOW },
        },
        {   /* ... and back to where the first screen stands anyway. */
            at: SIGN, pos: [[0.4, 2.5, 14.5], [-0.6, 2.5, 22]], target: [[0.7, 2.75, 0], [0, 2.75, 0]], fov: [36, 36], shift: [0.205, 0],
            tall: { pos: [[0.2, 2.5, 17], [-0.6, 2.5, 22]], fov: [72, 72], shift: [0, -0.03] },
        },
    ],

    act: (t) => ({
        ring: ringing(t),
        look: t < BOOK ? ramp(t, MISS + 0.2, MISS + 0.8) : 0,
        snip: t < BOOK ? 1 - ramp(t, MISS + 0.2, MISS + 0.5) : t < APP ? 1 : 0, // now nothing interrupts the cut
    }),

    screen(t) {
        if (t >= BOOK + 0.15 && t < FORM) {
            return { name: 'time', picked: PICK.filter((at) => t >= at).length, taken: 'gone', gold: t >= PICK[2] + 0.2, tap: ['service', 'barber', 'time'][PICK.findIndex((at) => tapping(t, at))] ?? '' };
        }
        if (t >= FORM && t < DESK - 0.1) {
            return { name: 'booked', typedName: ramp(t, FORM, FORM + 0.3), typedNumber: ramp(t, FORM + 0.3, FORM + 0.6), tap: t >= SEND && t < SENT + 0.1 ? 'send' : '', sent: t >= SENT };
        }
        if (t >= DESK + 0.1 && t < APP - 0.1) return { device: 'desk', from: MONITOR, landed: t >= LAND };
        if (t >= APP + 0.2 && t < MONEY - 0.1) return { device: 'app', from: SAMS_PHONE, view: 'home', locked: t < FINGER + 0.2, ping: t >= NEXT, tap: tapping(t, FINGER) ? 'finger' : '' };
        if (t >= MONEY + 0.15 && t < SIGN - 0.1) return { device: 'owner', from: MONITOR, view: 'reports', phone: t >= HAND, shown: t >= SHOW + 0.15, tap: tapping(t, SHOW) ? 'show' : '' };
        return null;
    },

    words(w, { captions }) {
        w.captions(captions, CUTS, END, { branded: true });
        const shout = w.el('film-shout', 'RING RING');
        w.slam(shout, 0.2);
        w.tl.set(shout, { autoAlpha: 0 }, MISS);
        w.pin(shout, () => PHONE, 0.15, MISS, ringing);
    },

    sounds: [
        { url: file('phone'), at: 0.15, end: MISS, volume: 0.4 },
        { url: file('click'), at: MISS + 0.5, volume: 0.4 }, // the caller hangs up
        { url: file('thud'), at: MISS + 0.75, volume: 0.3 },
        { url: file('clippers'), at: BOOK, end: DESK, loop: true, volume: 0.05 },
        ...PICK.map((at) => ({ url: file('click'), at, volume: 0.28 })),
        { url: file('keys'), at: FORM, end: SEND, volume: 0.2 },
        { url: file('click'), at: SEND, volume: 0.32 },
        { url: file('chime'), at: SENT, volume: 0.3 },
        { url: file('chime'), at: LAND, volume: 0.26 },
        { url: file('click'), at: FINGER, volume: 0.32 },
        { url: file('pop'), at: NEXT, volume: 0.26 },
        { url: file('shimmer'), at: MONEY + 0.2, volume: 0.16 },
        { url: file('pop'), at: HAND, volume: 0.22 },
        { url: file('click'), at: SHOW, volume: 0.3 },
        { url: file('chime'), at: SHOW + 0.15, volume: 0.2 },
        { url: file('door'), at: SIGN + 0.2, volume: 0.14 },
        ...CUTS.slice(1).map((at) => ({ url: file('whoosh'), at: at - 0.22, volume: 0.22 })),
    ],
};
