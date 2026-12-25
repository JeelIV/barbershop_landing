// Part 1, the fix. The shop closes, ChairThread does not: the locked door loses its colour, and behind it Marcus books on
// your website, from work, on the bus or on the sofa at midnight. The booking runs across the town to the desk, and the day after a
// walk-in fits as well. It ends the way the problem began: the same chair, the same angle, the same fresh cut. This time
// it is your shop.
import { line, ramp, file, sentences } from '../timing.js';
import { SWAP, switchSounds } from '../switch.js';
import { WORK, BUS, SOFA } from '../../world/spots.js';
import { indoors, shut } from './evening.js';
import { TROUBLE } from './clients.js';

const say = line('clients-fix', 0.35);
const [, SITE, WORKS, RIDE, MIDNIGHT, FREE, LANDS, WALKIN, TAP, AGAIN, YOURS] = say.from;
const [, NAME] = say.inside[0];       // "... ChairThread doesn't."
const CLIENT = 'Marcus';
const MONITOR = [3.7, 1.66, -5.7];

const ON_BUS = RIDE - 0.12;
const AT_HOME = MIDNIGHT - 0.12;
const OPEN = AT_HOME + 0.95;          // the phone in those hands becomes the one on the page
const BOOK = OPEN + 0.75;
const TIMES = BOOK + 0.3;
const DROP = FREE + 0.4;              // the taken times fall away
const PICK = FREE + 1.75;
const FORM = say.to[5] + 0.05;
const SEND = FORM + 0.55;
const SENT = SEND + 0.2;
const OUT = SENT + 0.4;               // the booking leaves by the window
const DESK = LANDS + 0.55;            // ... and comes in at the shop
const LAND = DESK + 0.5;
const SUN = LAND - 0.1;              // the night passes, the booking stays
const ENTER = WALKIN - 0.3;           // somebody walks in
const LOOK = WALKIN + 1.25;           // back to the calendar: who is free?
const GAPS = LOOK + 0.25;
const ADD = TAP + 0.45;
const CHAIR = AGAIN - 0.35;           // the first picture of the story again
const REVEAL = YOURS - 0.42;
const HOME = REVEAL + 0.85;
const GONE = YOURS + 0.7;             // what it cost is crossed out
const END = say.end + 2.3;

const CUTS = [, WORKS - 0.06, ON_BUS, AT_HOME, FREE - 0.06, OUT, ENTER, TAP - 0.05, CHAIR, YOURS - 0.06, END + 2]; // how long each sentence stays
const ASIDE = [1, 8];                 // these stand beside the picture, the others large and low
/* What ends each of the three troubles: a website, one tap, and a booking at midnight. */
const SOLVED = { 'No answer': say.to[1] - 0.35, 'Shop full': ADD + 0.35, Closed: MIDNIGHT + 0.45 };
const tapping = (t, at) => t >= at && t < at + 0.45;

/* The same picture in each place, down to the angle: only what is round Marcus changes. Measured from the seat. */
const from = ([x, y, z], way = 1) => (px, py, pz) => [x + way * px, y + py, z + way * pz];
const RIGHT = [0.21, -0.09];          // beside the words, clear of the buttons above
const LOWER = [0, 0.035];             // on a phone: under the time, above the words
const facing = (seat) => ({
    pos: [seat(0.72, 1.62, 2.5), seat(0.62, 1.58, 2.3)], target: [seat(0, 1.08, 0.1), seat(0, 1.1, 0.1)], fov: [40, 40], shift: RIGHT,
    tall: { pos: [seat(0.66, 1.66, 2.72), seat(0.58, 1.62, 2.52)], target: [seat(0, 1.1, 0.1), seat(0, 1.12, 0.1)], fov: [58, 58], shift: LOWER },
});
const atWork = from(WORK);
const sofa = from(SOFA, -1);
const PHONE = sofa(0, 1.2, 0.42);
const ACROSS = { ...shut, deep: 1, fog: [48, 132] }; // the town at night, from above

export default {
    length: END,
    say,
    music: 'day',
    switch: NAME,
    night: true, // its first picture is a dark one
    moments: { website: SITE - 0.3, desk: DESK }, // where a link to one of the products comes in
    shade: [{ from: 0, side: 'low' }, { from: SITE - 0.3, side: 'left' }, { from: CHAIR, side: 'low' }],
    station: (t) => (t < DESK ? 'closed' : t < CHAIR ? (t >= ENTER && t < LOOK ? 'offer' : 'calendar') : 'yours'),

    shots: [
        {   /* The door where Marcus stood at night: this picture loses its colour. */
            at: 0, pos: [[2.1, 1.9, 6.4], [2.1, 1.9, 6.4]], target: [[1.75, 1.72, 0], [1.75, 1.72, 0]], fov: [34, 34], shift: [0, 0.09],
            tall: { pos: [[2, 1.95, 6.5], [2, 1.95, 6.5]], fov: [58, 58], shift: [0, 0.13] },
        },
        { at: SWAP, ...facing(atWork) },
        { at: ON_BUS, ...facing(from(BUS)) },
        { at: AT_HOME, ...facing(sofa) },
        {   /* The page takes over from the phone, and Marcus makes room for it. */
            at: OPEN - 0.05, pos: [sofa(0.62, 1.58, 2.3), sofa(1.34, 1.58, 2.1)], target: [sofa(0, 1.1, 0.1), sofa(0.72, 1.1, -0.1)], fov: [40, 40], shift: RIGHT,
            tall: { pos: [sofa(0.58, 1.62, 2.52), sofa(0.5, 1.3, 3)], target: [sofa(0, 1.12, 0.1), sofa(0, 0.26, 0.1)], fov: [58, 72], shift: LOWER },
        },
        {
            at: OPEN + 0.65, pos: [sofa(1.34, 1.58, 2.1), sofa(1.2, 1.6, 2.3)], target: [sofa(0.72, 1.1, -0.1), sofa(0.74, 1.12, -0.1)], fov: [40, 39], shift: RIGHT,
            tall: { pos: [sofa(0.5, 1.3, 3), sofa(0.35, 1.3, 3.1)], target: [sofa(0, 0.26, 0.1), sofa(0, 0.26, 0.1)], fov: [72, 71], shift: LOWER },
        },
        {   /* Out of that window and over the roofs, home to the shop. */
            at: OUT, pos: [[28.2, 9.2, -24], [18, 17, 12], [-3.6, 8, 18]], target: [[24.4, 7.6, -31], [12, 11, -16], [0.4, 4, 0]], fov: [42, 42], shift: [0.12, 0],
            tall: { pos: [[28.4, 9.4, -23], [20, 21, 20], [-2.6, 11, 31]], target: [[24, 7.8, -30], [13, 11.5, -16], [2.8, 4.5, -4]], fov: [58, 63], shift: [0, 0.12] },
        },
        {
            at: DESK, pos: [[0.5, 2.75, -2.6], [0.75, 2.65, -2.85]], target: [[3.7, 1.45, -5.7], [3.7, 1.45, -5.7]], fov: [42, 41], shift: [0.14, 0],
            tall: { pos: [[0.4, 2.9, -1.6], [0.6, 2.8, -1.85]], fov: [58, 57], shift: [0, 0.2] },
        },
        {   /* In from the street, face to face. */
            at: ENTER, pos: [[-1.75, 2.05, -6.4], [-1.5, 1.98, -5.9]], target: [[1.05, 1.5, -0.8], [0.6, 1.55, -2.4]], fov: [35, 33], shift: [0.12, 0],
            tall: { fov: [58, 54], shift: [0, 0.14] },
        },
        {
            at: LOOK, pos: [[-0.1, 3, -1.7], [0.45, 2.8, -2.5]], target: [[3.5, 1.4, -5.5], [3.7, 1.45, -5.7]], fov: [44, 42], shift: [0.14, 0],
            tall: { pos: [[-0.2, 3.1, -0.6], [0.4, 2.9, -1.6]], fov: [61, 58], shift: [0, 0.2] },
        },
        {   /* Exactly how the story opened: this could be anybody's shop. */
            at: CHAIR, pos: [[-2.1, 1.84, -8.45], [-2.3, 1.82, -8.6]], target: [[-4.46, 1.68, -9.58], [-4.46, 1.68, -9.58]], fov: [37, 35], shift: [0, 0],
            tall: { pos: [[-1.9, 1.9, -8.25], [-2.1, 1.88, -8.4]], target: [[-4.46, 1.72, -9.58], [-4.46, 1.72, -9.58]], fov: [58, 54], shift: [0, 0.02] },
        },
        {   /* The same move back. It is yours: the name is on the wall. */
            at: REVEAL, pos: [[-2.3, 1.82, -8.6], [-1.3, 1.5, -8.1], [-0.2, 1.35, -7.9]], target: [[-4.46, 1.68, -9.58], [-4.6, 2.1, -9.55], [-4.7, 2.35, -9.5]], fov: [35, 55], shift: [0, -0.035],
            tall: { pos: [[-2.1, 1.88, -8.4], [-0.9, 1.5, -8.3], [0.9, 1.4, -8.3]], target: [[-4.46, 1.72, -9.58], [-4.6, 2.1, -9.55], [-4.7, 2.3, -9.55]], fov: [54, 60], shift: [0, 0.04] },
        },
        {
            at: HOME, pos: [[-0.2, 1.35, -7.9], [0, 1.33, -7.75]], target: [[-4.7, 2.35, -9.5], [-4.7, 2.35, -9.5]], fov: [55, 55], shift: [0, -0.035],
            tall: { pos: [[0.9, 1.4, -8.3], [1.05, 1.38, -8.2]], target: [[-4.7, 2.3, -9.55], [-4.7, 2.3, -9.55]], fov: [60, 60], shift: [0, 0.04] },
        },
    ],

    door: (t) => (t >= ENTER && t < CHAIR ? ramp(t, ENTER - 0.4, ENTER + 0.1) - ramp(t, ENTER + 0.6, ENTER + 1.2) : 0),

    act(t) {
        const act = { still: true, alone: true };
        if (t < SWAP) return { ...act, power: 0.1, sign: 0, shut: 0.35, closed: true, late: 0, marcus: { at: [2.02, 1.1], ry: 6.1, step: 0, look: [0.22, 0] } };
        if (t < ON_BUS) return { ...act, place: 'work', time: 0.4 };
        if (t < AT_HOME) return { ...act, place: 'bus', time: 0.78 };
        if (t < OUT) { const home = indoors(); return { ...act, ...home, home: { ...home.home, marcus: true } }; }
        if (t < DESK) return { ...act, ...ACROSS, city: { focus: 1 - ramp(t, OUT + 0.4, OUT + 1.3), thread: ramp(t, OUT, DESK + 0.05) } };
        if (t < ENTER) { // the lamps come on as the sun comes up
            const day = ramp(t, SUN, SUN + 0.9);
            return { ...act, time: 1 - 0.86 * day, hour: 23 + 10 * day, power: 0.1 + 0.9 * day, closed: day < 0.6, booking: t < LAND ? 0.45 + 0.55 * ramp(t, DESK - 0.1, LAND) : undefined };
        }
        if (t < CHAIR) return { ...act, time: 0.36, hour: 12.5, walk: ramp(t, ENTER - 0.45, ENTER + 1.5) };
        return { ...act, mine: true };
    },

    screen(t) {
        if (t < OPEN || (t >= OUT && t < DESK) || (t >= ENTER && t < LOOK + 0.12) || t >= CHAIR) return null; // it grows out of the monitor, once that is in the picture
        const client = CLIENT;
        if (t < TIMES) return { name: 'site', client, from: PHONE, glow: '', tap: tapping(t, BOOK) ? 'book' : '' };
        if (t < FORM) return { name: 'time', client, picked: t < PICK ? 2 : 3, taken: t < DROP ? 'shown' : t < DROP + 0.7 ? 'falling' : 'gone', gold: t >= PICK + 0.2, tap: tapping(t, PICK) ? 'time' : '' };
        if (t < OUT) return { name: 'booked', client, typedName: ramp(t, FORM, FORM + 0.35), typedNumber: ramp(t, FORM + 0.2, FORM + 0.5), tap: tapping(t, SEND) ? 'send' : '', sent: t >= SENT };
        const desk = { device: 'desk', client, from: MONITOR, landed: t >= LAND };
        return t < ENTER ? desk : { ...desk, gaps: t >= GAPS && t < ADD + 0.1, walkin: t >= ADD + 0.2, tap: tapping(t, ADD) ? 'walkin' : '' };
    },

    words(w, info, { before, brand }) {
        const low = w.cine();
        const aside = w.cine('aside');
        w.switchOver(info.title, brand, { from: say.from[0], name: NAME, to: say.to[0], until: SITE - 0.35, said: say.words[0] });
        [info.title, ...info.body.split(/\n+/)].forEach((text, n) => {
            if (!n) return;
            const beside = n >= ASIDE[0] && n <= ASIDE[1];
            (beside ? aside : low).say(text, say.from[n], say.to[n], CUTS[n] - 0.05, beside && n >= 5 ? '' : 'first', say.words[n]);
        });

        const [cost] = sentences(before?.tag ?? ''); // "−$600 a year", from the problem
        if (cost) aside.debt(cost, SITE - 0.2, CHAIR);
        TROUBLE.forEach((name, i) => aside.mark(name, SITE - 0.1 + i * 0.08, { until: CHAIR, done: SOLVED[name] }));
        TROUBLE.forEach((name) => low.mark(name, HOME - 0.1, { done: HOME - 0.1 }));
        aside.tryIt('Try it: tap the screen', OPEN + 0.5, OUT);

        w.moment('1:10 PM', WORKS - 0.06, ON_BUS);
        w.moment('6:30 PM', ON_BUS, AT_HOME);
        w.moment('11:58 PM', AT_HOME, OPEN);
        w.moment('Next day', ENTER, LOOK);

        const tag = (className, text, at, until, place, from = 1.6) => {
            const node = w.el(`film-tag ${className}`, text);
            w.slam(node, at, from);
            if (until < END) w.tl.set(node, { autoAlpha: 0 }, until);
            w.pin(node, place, at - 0.05, until);
            return node;
        };
        tag('cine-yours', 'Your website: open 24/7', SITE + 0.7, WORKS - 0.06, () => (innerWidth > innerHeight ? atWork(-0.72, 1.66, 0) : atWork(0.02, 0.76, 0.45))); // the shop is closed, and it does not matter
        const head = [-4.35, 2.14, -9.6];
        tag('', CLIENT, CHAIR + 0.3, REVEAL + 0.1, () => head);
        if (!cost) return;
        const lost = tag('cine-lost', cost, REVEAL + 0.3, END + 9, () => [-4.35, 2.34, -9.6], 1.7);
        w.drop(lost, GONE);
    },

    sounds: [
        ...switchSounds(NAME),
        { url: file('room'), at: NAME, end: ON_BUS + 0.1, loop: true, volume: [[NAME, 0], [NAME + 0.4, 0.26], [ON_BUS - 0.05, 0.26], [ON_BUS + 0.1, 0]] },
        { url: file('pop'), at: SOLVED['No answer'], volume: 0.28 },
        { url: file('whoosh'), at: ON_BUS - 0.2, volume: 0.2 },
        { url: file('whoosh'), at: AT_HOME - 0.2, volume: 0.2 },
        { url: file('night'), at: AT_HOME, end: OUT + 0.1, loop: true, volume: [[AT_HOME, 0.12], [OUT - 0.1, 0.12], [OUT + 0.1, 0]] },
        { url: file('pop'), at: SOLVED.Closed, volume: 0.28 },
        { url: file('whoosh'), at: OPEN - 0.15, volume: 0.18 },
        { url: file('click'), at: BOOK, volume: 0.3 },
        { url: file('paper'), at: DROP - 0.1, volume: 0.3 },
        { url: file('click'), at: PICK, volume: 0.32 },
        { url: file('keys'), at: FORM, end: SEND - 0.05, volume: 0.2 },
        { url: file('click'), at: SEND, volume: 0.32 },
        { url: file('chime'), at: SENT, volume: 0.26 },
        { url: file('whoosh'), at: OUT - 0.15, volume: 0.32 },
        { url: file('shimmer'), at: OUT + 0.1, volume: 0.24 },
        { url: file('whoosh'), at: DESK - 0.25, volume: 0.2 },
        { url: file('chime'), at: LAND, volume: 0.3 },
        { url: file('room'), at: SUN, loop: true, end: END, volume: [[SUN, 0], [SUN + 0.8, 0.2], [END - 0.4, 0.2], [END, 0]] },
        { url: file('door'), at: ENTER, volume: 0.24 },
        { url: file('pop'), at: LOOK, volume: 0.2 },
        { url: file('shimmer'), at: GAPS, volume: 0.14 },
        { url: file('click'), at: ADD, volume: 0.34 },
        { url: file('chime'), at: ADD + 0.2, volume: 0.24 },
        { url: file('clippers'), at: CHAIR, end: REVEAL, loop: true, volume: [[CHAIR, 0.05], [REVEAL - 0.3, 0.05], [REVEAL, 0]] },
        { url: file('whoosh'), at: REVEAL - 0.05, volume: 0.2 },
        { url: file('chime'), at: YOURS + 0.1, volume: 0.24 },
        { url: file('scribble'), at: GONE, end: GONE + 0.45, volume: 0.3 },
        { url: file('shimmer'), at: GONE + 0.5, volume: 0.24 },
    ],
};
