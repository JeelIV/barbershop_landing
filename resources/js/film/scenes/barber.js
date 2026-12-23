// The afternoon at the chair: the barber's own phone, the next client, a finished cut.
import { line, file } from '../timing.js';

const SAMS_PHONE = [-2.55, 1.3, -8.1];
const AT_CHAIR = [-3.8, 1.7, -9.6];
const tapping = (t, at) => t >= at && t < at + 0.5;
const room = (end) => ({ url: file('room'), at: 0, loop: true, end, volume: 0.22 });

const hers = line('unlock', 0.35);
const PHONE = 0.7;
const FINGER = 1.8;                    // the phone opens to a fingerprint
const WHO = hers.from[1] + 0.5;        // "It shows who is next."
const HERS = hers.end + 2;

export const unlock = {
    length: HERS,
    say: hers,
    music: 'day',
    dip: true,
    shade: { from: 0, side: 'left' },
    station: 'unlock',

    shots: [{
        at: 0, pos: [[0.4, 2.45, -5.4], [-0.5, 2.1, -6.7]], target: [[-2.9, 1.5, -8.3], [-2.9, 1.45, -8.3]], fov: [40, 36], shift: [0.02, 0],
        tall: { pos: [[0.9, 2.6, -4.8], [0.2, 2.4, -5.9]], fov: [52, 48], shift: [0, 0.2] },
    }],

    act: () => ({}),

    screen: (t) => (t < PHONE ? null : {
        device: 'app',
        from: SAMS_PHONE,
        view: 'home',
        locked: t < FINGER + 0.3,
        ping: t >= WHO,
        tap: tapping(t, FINGER) ? 'finger' : '',
    }),

    words(w, info, { say }) {
        const cap = w.story(info, say, { name: 'The app', tryIt: 'Try it: tap the screen' });
        if (info.fine) w.el('cap-fine', info.fine, cap);
    },

    sounds: [
        room(HERS),
        { url: file('pop'), at: PHONE, volume: 0.2 },
        { url: file('click'), at: FINGER, volume: 0.32 },
        { url: file('chime'), at: FINGER + 0.3, volume: 0.18 },
        { url: file('pop'), at: WHO, volume: 0.26 },
    ],
};

const after = line('next', 0.4);
const PING = after.from[0] + 1.2;

export const next = {
    length: after.end + 1.3,
    say: after,
    music: 'day',
    shade: { from: 0, side: 'left' },
    station: 'next',

    shots: [{
        at: 0, pos: [[-0.5, 2.1, -6.7], [-1.2, 2.05, -6.4]], target: [[-2.9, 1.45, -8.3], [-2.85, 1.5, -8.3]], fov: [36, 36], shift: [0.02, 0],
        tall: { pos: [[0.2, 2.4, -5.9], [-0.4, 2.35, -5.7]], fov: [48, 48], shift: [0, 0.2] },
    }],

    act: () => ({}),

    screen: (t) => ({ device: 'app', from: SAMS_PHONE, view: 'home', locked: false, ping: t >= PING }),

    words(w, info, { say }) {
        w.story(info, say, { name: 'Next up', tryIt: 'Try it: tap the screen' });
    },

    sounds: [
        room(after.end + 1.3),
        { url: file('pop'), at: PING, volume: 0.26 },
    ],
};

const cut = line('done', 0.35);
const FINISH = 0.3;                    // the clippers stop
const SHOW = 0.6;
const TAP = 2.2;
const CUT = 4.9;

export const done = {
    length: CUT,
    say: cut,
    music: 'day',
    dip: true,
    shade: { from: 0, side: 'left' },
    station: 'done',

    shots: [{
        at: 0, pos: [[-0.4, 2.5, -7], [-1.7, 2.3, -7.9]], target: [[-4.2, 1.5, -9.6], [-4.3, 1.5, -9.6]], fov: [42, 36], shift: [0.03, 0],
        tall: { pos: [[0.4, 2.7, -6.2], [-0.7, 2.5, -7.2]], fov: [54, 48], shift: [0, 0.2] },
    }],

    act: (t) => ({ snip: t < FINISH ? 1 : 0 }),

    screen: (t) => (t < SHOW ? null : {
        device: 'app',
        from: AT_CHAIR,
        view: 'detail',
        locked: false,
        done: t >= TAP + 0.2,
        tap: tapping(t, TAP) ? 'complete' : '',
    }),

    words(w, info, { say }) {
        w.story(info, say, { name: 'Cut done', tryIt: 'Try it: tap the screen' });
    },

    sounds: [
        room(CUT),
        { url: file('clippers'), at: 0.1, loop: true, end: FINISH + 0.1, volume: 0.2 },
        { url: file('pop'), at: SHOW, volume: 0.2 },
        { url: file('click'), at: TAP, volume: 0.34 },
        { url: file('chime'), at: TAP + 0.25, volume: 0.24 },
    ],
};
