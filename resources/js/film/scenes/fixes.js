// The second half of a problem's own video: what fixes it. Each answers the problem that was just on screen, in two
// sentences, and as far as it can in the same place, so that the difference is the only thing that has changed.
import { line, ramp, file } from '../timing.js';
import { shut, blink, indoors, BEHIND } from './evening.js';

const tapping = (t, at) => t >= at && t < at + 0.45;
const MONITOR = [3.7, 1.66, -5.7];
const TILL = [3.7, 1.45, -10.3];
const START = 0.25;                    // the first sentence, once the green card has left
const REST = 2.3;                      // time to read the last line

const fix = ({ say, sounds, shots, ...rest }) => ({
    length: say.end + REST,
    say,
    music: 'day',
    shade: { from: 0, side: 'left' },
    act: () => ({}),
    shots,
    words(w, info, { say: spoken }) {
        w.half(info, spoken, { tryIt: 'Try it: tap the screen' });
    },
    sounds,
    ...rest,
});
const room = (say) => ({ url: file('room'), at: 0, loop: true, end: say.end + REST, volume: 0.22 });

/* ---- Missed calls: the same chair, and nothing interrupts the cut ---- */
const rung = line('fix-ring', START);
const PICK = [0.5, 0.9, 1.3];
const FORM = 1.75;
const SEND = rung.from[1] - 0.35;
export const ring = fix({
    say: rung,
    station: 'calendar',
    shots: [{
        at: 0, pos: [[-0.1, 2.5, -6.1], [-0.6, 2.4, -6.5]], target: [[-4.5, 1.5, -9.25], [-4.5, 1.5, -9.25]], fov: [45, 42], shift: [0.4, 0],
        tall: { fov: [62, 58], shift: [0, 0.18] },
    }],
    screen(t) {
        if (t < 0.15) return null;
        if (t < FORM) return { name: 'time', picked: PICK.filter((at) => t >= at).length, taken: 'gone', gold: t >= PICK[2] + 0.2, tap: ['service', 'barber', 'time'][PICK.findIndex((at) => tapping(t, at))] ?? '' };
        return { name: 'booked', typedName: ramp(t, FORM, FORM + 0.3), typedNumber: ramp(t, FORM + 0.25, FORM + 0.55), tap: tapping(t, SEND) ? 'send' : '', sent: t >= SEND + 0.25 };
    },
    sounds: [
        room(rung),
        { url: file('clippers'), at: 0, end: rung.end + REST, loop: true, volume: 0.05 },
        ...PICK.map((at) => ({ url: file('click'), at, volume: 0.28 })),
        { url: file('click'), at: SEND, volume: 0.32 },
        { url: file('chime'), at: SEND + 0.25, volume: 0.28 },
    ],
});

/* ---- Double booking: on the client's own phone the taken times fall away ---- */
const once = line('fix-book', START);
const DROP = once.from[0] + 1;
const TAKE = once.from[1] + 0.3;
export const book = fix({
    say: once,
    station: 'closed',
    shots: [{ at: 0, ...BEHIND, shift: [0.14, 0], tall: { fov: [48, 52], shift: [0, 0.18] } }],
    act: () => indoors(),
    screen: (t) => ({
        name: 'time',
        picked: t < TAKE ? 2 : 3,
        taken: t < DROP ? 'shown' : t < DROP + 0.7 ? 'falling' : 'gone',
        gold: t >= TAKE + 0.3,
        tap: tapping(t, TAKE) ? 'time' : '',
    }),
    sounds: [
        room(once),
        { url: file('paper'), at: DROP - 0.1, volume: 0.3 },
        { url: file('click'), at: TAKE, volume: 0.32 },
        { url: file('chime'), at: TAKE + 0.3, volume: 0.22 },
    ],
});

/* ---- Walk-ins: the free times light up, and one tap fills one ---- */
const seen = line('fix-walkin', START);
const GAPS = 0.9;
const TAP = seen.from[1] + 0.35;
const DESK = {
    pos: [[-0.2, 3, -1.6], [0.5, 2.75, -2.6]], target: [[3.3, 1.35, -5.4], [3.7, 1.45, -5.7]], fov: [45, 42], shift: [0.14, 0],
    tall: { pos: [[-0.2, 3.1, -0.6], [0.4, 2.9, -1.6]], fov: [61, 58], shift: [0, 0.2] },
};
export const walkin = fix({
    say: seen,
    station: 'calendar',
    shots: [{ at: 0, ...DESK }],
    screen: (t) => (t < 0.15 ? null : { device: 'desk', from: MONITOR, landed: true, gaps: t >= GAPS && t < TAP + 0.1, walkin: t >= TAP + 0.2, tap: tapping(t, TAP) ? 'walkin' : '' }),
    sounds: [
        room(seen),
        { url: file('pop'), at: 0.15, volume: 0.2 },
        { url: file('shimmer'), at: GAPS, volume: 0.16 },
        { url: file('click'), at: TAP, volume: 0.34 },
        { url: file('chime'), at: TAP + 0.2, volume: 0.26 },
    ],
});

/* ---- After hours: the same locked door, and a booking all the same. In the morning it is on the calendar ---- */
const awake = line('fix-closed', START);
const LATE = [0.45, 0.8, 1.15];
const NAME = 1.5;
const GO = 2.1;
const MORNING = awake.from[1] - 0.15;
export const closed = fix({
    say: awake,
    flash: MORNING,
    station: (t) => (t < MORNING ? 'closed' : 'calendar'),
    act: (t) => (t < MORNING ? { ...shut, late: 0, closed: true, sign: blink(t - GO - 0.25) } : {}),
    shots: [
        {
            at: 0, pos: [[1.7, 2.3, 9.8], [1.2, 2.4, 10.8]], target: [[1.75, 2, 0], [1.6, 2.05, 0]], fov: [40, 40], shift: [0.3, 0],
            tall: { fov: [62, 62], shift: [0, 0.16] },
        },
        { at: MORNING, ...DESK },
    ],
    screen(t) {
        if (t < 0.1) return null;
        if (t < NAME) return { name: 'time', picked: LATE.filter((at) => t >= at).length, taken: 'gone', gold: t >= LATE[2] + 0.2, tap: ['service', 'barber', 'time'][LATE.findIndex((at) => tapping(t, at))] ?? '' };
        if (t < MORNING) return { name: 'booked', typedName: ramp(t, NAME, NAME + 0.25), typedNumber: ramp(t, NAME + 0.2, NAME + 0.45), tap: tapping(t, GO) ? 'send' : '', sent: t >= GO + 0.25 };
        return { device: 'desk', from: MONITOR, landed: t >= MORNING + 0.7 };
    },
    sounds: [
        { url: file('night'), at: 0, end: MORNING, loop: true, volume: 0.2 },
        ...LATE.map((at) => ({ url: file('click'), at, volume: 0.28 })),
        { url: file('click'), at: GO, volume: 0.32 },
        { url: file('chime'), at: GO + 0.25, volume: 0.26 },
        { url: file('room'), at: MORNING, loop: true, end: awake.end + REST, volume: 0.22 },
        { url: file('chime'), at: MORNING + 0.7, volume: 0.28 },
    ],
});

/* ---- Closing time: the same counter, and the till does the sum ---- */
const summed = line('fix-slips', START);
const POMADE = 0.8;
const TIP = 1.6;
export const slips = fix({
    say: summed,
    station: 'total',
    shots: [{
        at: 0, pos: [[-0.1, 2.8, -8.1], [1.3, 2.5, -9.2]], target: [[3.8, 1.3, -10.7], [3.8, 1.35, -10.55]], fov: [44, 40], shift: [0.08, 0],
        tall: { pos: [[-0.8, 3.1, -7.4], [0.3, 2.9, -8.4]], fov: [56, 52], shift: [0, 0.2] },
    }],
    screen: (t) => (t < 0.15 ? null : {
        device: 'pos', from: TILL, view: 'total', pomade: t >= POMADE, tip: t >= TIP ? 15 : 0,
        tap: tapping(t, POMADE) ? 'pomade' : tapping(t, TIP) ? 'tip' : '', summed: t >= TIP + 0.4,
    }),
    sounds: [
        room(summed),
        { url: file('pop'), at: 0.15, volume: 0.2 },
        { url: file('click'), at: POMADE, volume: 0.32 },
        { url: file('click'), at: TIP, volume: 0.32 },
        { url: file('chime'), at: TIP + 0.4, volume: 0.24 },
    ],
});

/* ---- Payday: what each barber made, by name ---- */
const known = line('fix-payday', START);
const NAMES = known.from[0] + 1;
export const payday = fix({
    say: known,
    station: 'money',
    shots: [{ at: 0, ...DESK }],
    screen: (t) => (t < 0.15 ? null : { device: 'owner', from: MONITOR, view: 'reports', names: t >= NAMES }),
    sounds: [
        room(known),
        { url: file('pop'), at: 0.15, volume: 0.2 },
        { url: file('shimmer'), at: NAMES, volume: 0.2 },
        { url: file('chime'), at: known.from[1], volume: 0.2 },
    ],
});
