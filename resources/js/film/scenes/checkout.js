// At the counter: the bill adds itself up, then the invoice is made and printed.
import { line, ramp, file } from '../timing.js';

const TILL = [3.7, 1.45, -10.3];
const tapping = (t, at) => t >= at && t < at + 0.5;
const room = (end) => ({ url: file('room'), at: 0, loop: true, end, volume: 0.22 });

/* The counter, as both parts see it. */
const COUNTER = { pos: [1.3, 2.5, -9.2], target: [3.8, 1.35, -10.55], fov: 40, tall: { pos: [0.3, 2.9, -8.4], fov: 52 } };

const bill = line('total', 0.35);
const SCREEN = 0.5;
const POMADE = 1.6;                    // a product
const TIP = 2.9;                       // ... and a tip
const BILL = 5.8;

export const total = {
    length: BILL,
    say: bill,
    music: 'day',
    dip: true,
    shade: { from: 0, side: 'left' },
    station: 'total',

    shots: [{
        at: 0, pos: [[-0.1, 2.8, -8.1], COUNTER.pos], target: [[3.8, 1.3, -10.7], COUNTER.target], fov: [44, COUNTER.fov], shift: [0.08, 0],
        tall: { pos: [[-0.8, 3.1, -7.4], COUNTER.tall.pos], fov: [56, COUNTER.tall.fov], shift: [0, 0.2] },
    }],

    act: () => ({}),

    screen: (t) => (t < SCREEN ? null : {
        device: 'pos',
        from: TILL,
        view: 'total',
        pomade: t >= POMADE,
        tip: t >= TIP ? 15 : 0,
        tap: tapping(t, POMADE) ? 'pomade' : tapping(t, TIP) ? 'tip' : '',
        summed: t >= TIP + 0.4,
    }),

    words(w, info, { say }) {
        w.story(info, say, { name: 'Checkout', card: true, tryIt: 'Try it: tap the screen' });
    },

    sounds: [
        room(BILL),
        { url: file('pop'), at: SCREEN, volume: 0.2 },
        { url: file('click'), at: POMADE, volume: 0.32 },
        { url: file('click'), at: TIP, volume: 0.32 },
        { url: file('shimmer'), at: TIP + 0.4, volume: 0.14 },
    ],
};

const paid = line('invoice', 0.35);
const METHOD = 0.7;
const MAKE = 1.7;
const SEND = 2.6;                      // email it, or save a PDF
const OUT = 3.5;                       // the screen leaves and the till prints it
const PAID = OUT + 2.4;

export const invoice = {
    length: PAID,
    say: paid,
    music: 'day',
    shade: { from: 0, side: 'left' },
    station: 'invoice',
    rest: OUT - 0.3, // coming back shows the invoice on the screen

    shots: [
        { at: 0, pos: [COUNTER.pos, [1.4, 2.45, -9.3]], target: [COUNTER.target, [3.8, 1.4, -10.4]], fov: [COUNTER.fov, 39], shift: [0.08, 0], tall: { pos: [COUNTER.tall.pos, [0.4, 2.85, -8.5]], fov: [52, 51], shift: [0, 0.2] } },
        {
            at: OUT, pos: [[1.9, 2.2, -9.1], [2.45, 1.95, -9.45]], target: [[3.7, 1.55, -10.25], [3.7, 1.66, -10.2]], fov: [40, 36], shift: [0.15, 0],
            tall: { pos: [[1.4, 2.4, -8.7], [2, 2.1, -9.1]], fov: [46, 40], shift: [0, 0.14] },
        },
    ],

    act: (t) => ({ receipt: ramp(t, OUT + 0.3, OUT + 1.8) }),

    screen: (t) => (t >= OUT ? null : {
        device: 'pos',
        from: TILL,
        view: 'invoice',
        pomade: true,
        tip: 15,
        method: t >= METHOD + 0.15,
        made: t >= MAKE + 0.25,
        send: t >= SEND,
        tap: tapping(t, METHOD) ? 'method' : tapping(t, MAKE) ? 'create' : '',
    }),

    words(w, info, { say }) {
        w.story(info, say, { name: 'Invoice', tryIt: 'Try it: tap the screen', tryUntil: OUT });
    },

    sounds: [
        room(PAID),
        { url: file('click'), at: METHOD, volume: 0.3 },
        { url: file('click'), at: MAKE, volume: 0.32 },
        { url: file('paper'), at: MAKE + 0.25, volume: 0.26 },
        { url: file('whoosh'), at: OUT - 0.2, volume: 0.22 },
        { url: file('paper'), at: OUT + 0.3, volume: 0.32 },
        { url: file('paper'), at: OUT + 1.05, volume: 0.26 },
        { url: file('chime'), at: OUT + 1.85, volume: 0.18 },
    ],
};
