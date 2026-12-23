// The evening, as the owner: signed in on the computer and the phone, who may see what, the shop from above, the night.
import { line, ramp, file } from '../timing.js';

const MONITOR = [3.7, 1.66, -5.7]; // the owner's screens grow out of the computer on the desk
const tapping = (t, at) => t >= at && t < at + 0.5;
const room = (end) => ({ url: file('room'), at: 0, loop: true, end, volume: 0.2 });

const earned = line('money', 0.7);
const LOGIN = 0.9;                       // the sign-in screen comes up
const ENTER = 2.1;                       // ... and is used
const PHONE = earned.from[1] + 1.0;      // "... or your phone"
const SHOW = PHONE + 1.2;                // the app keeps money hidden until it is asked for

export const money = {
    length: earned.end + 1.4,
    say: earned,
    music: 'day',
    dip: true,
    shade: { from: 0, side: 'left' },
    station: 'money',

    shots: [{
        at: 0, pos: [[-0.6, 3.1, -0.9], [0.4, 2.8, -2.4]], target: [[3, 1.3, -5.2], [3.7, 1.45, -5.7]], fov: [46, 42], shift: [0.14, 0],
        tall: { pos: [[-0.4, 3.2, 0], [0.4, 2.9, -1.6]], fov: [62, 58], shift: [0, 0.2] },
    }],

    act: () => ({}),

    screen: (t) => (t < LOGIN ? null : {
        device: 'owner',
        from: MONITOR,
        view: t < ENTER + 0.25 ? 'login' : 'reports',
        phone: t >= PHONE,
        shown: t >= SHOW + 0.15,
        tap: tapping(t, ENTER) ? 'login' : tapping(t, SHOW) ? 'show' : '',
    }),

    words(w, info, { say }) {
        w.story(info, say, { name: 'Today’s money', card: true, tryIt: 'Try it: tap the screen' });
    },

    sounds: [
        room(earned.end + 1.4),
        { url: file('pop'), at: LOGIN, volume: 0.2 },
        { url: file('click'), at: ENTER, volume: 0.32 },
        { url: file('shimmer'), at: ENTER + 0.3, volume: 0.18 },
        { url: file('pop'), at: PHONE, volume: 0.22 },
        { url: file('click'), at: SHOW, volume: 0.3 },
        { url: file('chime'), at: SHOW + 0.2, volume: 0.2 },
    ],
};

const allow = line('perms', 0.4);
const SCREEN = 0.5;                      // the same computer, another page
const OFF = allow.from[1] + 0.9;       // "switch a screen off"

export const perms = {
    length: allow.end + 1.8,
    say: allow,
    music: 'day',
    shade: { from: 0, side: 'left' },
    station: 'perms',

    shots: [{
        at: 0, pos: [[0.4, 2.8, -2.4], [1, 2.6, -3]], target: [[3.7, 1.45, -5.7], [3.7, 1.55, -5.7]], fov: [42, 40], shift: [0.14, 0],
        tall: { pos: [[0.4, 2.9, -1.6], [0.9, 2.7, -2.2]], fov: [58, 56], shift: [0, 0.2] },
    }],

    act: () => ({}),

    screen: (t) => (t < SCREEN ? null : {
        device: 'owner',
        from: MONITOR,
        view: 'perms',
        reports: t < OFF + 0.15,
        tap: tapping(t, OFF) ? 'perm' : '',
    }),

    words(w, info, { say }) {
        w.story(info, say, { name: 'Permissions', tryIt: 'Try it: tap the switch' });
    },

    sounds: [
        room(allow.end + 1.8),
        { url: file('pop'), at: SCREEN, volume: 0.2 },
        { url: file('click'), at: OFF, volume: 0.36 },
        { url: file('whoosh'), at: OFF + 0.2, volume: 0.12 },
    ],
};

const yours = line('rules', 0.4);
/* Each label lands on its place in the shop as the narrator names it: [seconds into the second sentence, label, place]. */
const PLACES = [
    [0, 'Services and prices', [-4.3, 1.8, -9.6]],
    [1.05, 'Working hours', [0, 4.4, -15.9]],
    [1.75, 'Holidays and closures', [3.7, 1.7, -5.6]],
    [2.55, 'Photos', [-5.9, 2.9, -2.9]],
    [3.15, 'Reviews', [3.2, 1.2, -1.6]],
].map(([at, label, place]) => ({ at: yours.from[1] + at, label, place }));

export const rules = {
    length: yours.end + 1.7,
    say: yours,
    music: 'day',
    dip: true,
    shade: { from: 0, side: 'left' },
    station: 'rules',

    shots: [{
        at: 0, pos: [[7, 12.5, 6.5], [3.4, 17, 3.4]], target: [[0, 0.6, -8], [0, 0.4, -8.4]], fov: [46, 43], shift: [0.21, 0],
        tall: { pos: [[6, 21, 11], [3.6, 26, 7]], fov: [50, 49], shift: [0, 0.13] },
    }],

    act: () => ({ time: 0.62 }), // still light enough to make the room out from up here

    words(w, info, { say }) {
        const column = w.story(info, say, { name: 'Your shop' });
        PLACES.forEach(({ at, label, place }) => {
            const tag = w.el('film-tag film-place', label);
            w.slam(tag, at, 1.6);
            w.pin(tag, () => place, at, Infinity, undefined, column);
        });
    },

    sounds: [
        room(yours.end + 1.7),
        ...PLACES.map(({ at }) => ({ url: file('pop'), at, volume: 0.22 })),
    ],
};

const last = line('close', 1.1);

export const close = {
    length: last.end + 4,
    say: last,
    music: 'day',
    dip: true,
    shade: { from: 0, side: 'foot' }, // only under the words: the shop stays bright
    station: 'close',

    shots: [{
        at: 0, pos: [[-0.2, 2.4, 13.5], [-0.8, 3.3, 22.5]], target: [[0.4, 2.3, 0], [0, 2.4, 0]], fov: [40, 39], shift: [0, 0.1],
        tall: { pos: [[0, 2.6, 21], [-0.4, 3.2, 29]], fov: [64, 62], shift: [0, 0.11] },
    }],

    /* The door says closed, and bookings still come home to it: the four who were lost at the start. */
    act: (t) => ({ closed: true, late: 0, souls: 1 - ramp(t, 0.4, last.to[0] + 0.9) }),

    words(w, info, { say }) {
        const group = w.group('film-bottom');
        w.rise(w.el('cap-when', info.when, group), 0.2, { y: 14 }, 0.4);
        w.spoken(info.title, say.from[0], say.to[0], 'film-line wide', group);
        const go = w.el('film-mine-go', info.cta, group, 'a');
        go.href = '#demo';
        w.rise(go, say.to[0] + 0.4, { y: 18 }, 0.45, 'back.out(1.6)');
    },

    sounds: [
        { url: file('night'), at: 0, loop: true, end: last.end + 4, volume: 0.18 },
        { url: file('shimmer'), at: 0.5, volume: 0.22 },
        { url: file('chime'), at: last.to[0] + 0.9, volume: 0.2 },
    ],
};
