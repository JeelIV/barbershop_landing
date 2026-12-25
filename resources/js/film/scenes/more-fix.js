// Part 3, the fix, and the end of the story. Everybody finds the answer without you: on the calendar, in the app, in their
// email. You go on cutting. Then your shop at night, and all of it in three words.
import { line, ramp, file } from '../timing.js';
import { SWAP, switchSounds } from '../switch.js';
import { ROUND, SMALL, held } from './more.js';
import { EVERYBODY } from '../../world/spots.js';

const say = line('more-fix', 0.35);
const [, CALENDAR, APP, MAIL, YOU, LAST] = say.from;
const [, NAME] = say.inside[0];       // "... ChairThread can."
const [, CUTTING] = say.inside[4];    // "You just cut hair."
const MONITOR = [3.7, 1.66, -5.7];
const PHONE = [-4.45, 1.45, -11.85];
const TILL = [3.7, 1.45, -10.3];

const DESK = say.to[0] + 0.3;         // Riley's Friday
const ALEX = say.to[1] + 0.32;        // Alex's share
const COUNTER = say.to[2] + 0.32;     // the receipt
const CHAIR = YOU - 0.3;              // and you
const NIGHT = LAST - 0.36;
const END = say.end + 1.7;
const CUTS = [, ALEX, COUNTER, CHAIR, NIGHT];
const CLEAR = CUTTING - 0.05;         // the last small question is gone
const tapping = (t, at) => t >= at && t < at + 0.45;
const between = (t, from, to) => t >= from && t < to;

export default {
    length: END,
    say,
    music: 'day',
    switch: NAME,
    shade: [{ from: 0, side: 'low' }, { from: DESK, side: 'left' }, { from: CHAIR, side: 'low' }, { from: NIGHT, side: 'foot' }],
    station: (t) => (t < DESK ? 'yours' : t < ALEX ? 'calendar' : t < COUNTER ? 'quit-fix' : t < CHAIR ? 'total' : t < NIGHT ? 'yours' : 'close'),

    shots: [
        { at: 0, ...held(ROUND) }, // everybody round you: this picture loses its colour, and then they are gone
        {
            at: DESK, pos: [[-0.1, 3, -1.8], [0.5, 2.8, -2.6]], target: [[3.5, 1.4, -5.5], [3.7, 1.45, -5.7]], fov: [44, 42], shift: [0.14, 0],
            tall: { pos: [[-0.2, 3.1, -0.7], [0.4, 2.9, -1.6]], fov: [61, 58], shift: [0, 0.2] },
        },
        {
            at: ALEX, pos: [[-1.75, 1.92, -10.7], [-2, 1.9, -10.85]], target: [[-4.55, 1.45, -12.2], [-4.6, 1.5, -12.15]], fov: [39, 37], shift: [-0.04, 0.01],
            tall: { pos: [[-1.35, 2.05, -10.35], [-1.2, 2.2, -10.2]], target: [[-4.6, 0.95, -12.25], [-4.6, 0.75, -12.25]], fov: [62, 64], shift: [0, 0.07] },
        },
        {
            at: COUNTER, pos: [[0.2, 2.7, -8.4], [1.3, 2.5, -9.2]], target: [[3.8, 1.35, -10.6], [3.8, 1.35, -10.55]], fov: [43, 40], shift: [0.08, 0],
            tall: { pos: [[-0.6, 3.05, -7.6], [0.3, 2.9, -8.4]], fov: [55, 52], shift: [0, 0.2] },
        },
        {   /* The two of you, close: nobody else in the picture. */
            at: CHAIR, pos: [[-1.7, 1.9, -7.75], [-2.1, 1.86, -8]], target: [[-4.55, 1.6, -9.5], [-4.6, 1.62, -9.45]], fov: [42, 38], shift: [0, 0.05],
            tall: { pos: [[-1.35, 1.95, -7.5], [-1.7, 1.92, -7.75]], fov: [58, 54], shift: [0, 0.07] },
        },
        {   /* Your shop at night. The door says closed, and bookings still come home to it. */
            at: NIGHT, pos: [[-0.2, 2.4, 13.5], [-0.8, 3.3, 22.5]], target: [[0.4, 2.3, 0], [0, 2.4, 0]], fov: [40, 39], shift: [0, 0.1],
            tall: { pos: [[0, 2.6, 21], [-0.4, 3.2, 29]], fov: [64, 62], shift: [0, 0.11] },
        },
    ],

    act(t) {
        const act = { still: true, alone: true, swivel: 1.08 };
        if (t < SWAP) return EVERYBODY;
        if (t < DESK) return { ...act, mine: true, third: 'cut' };
        if (between(t, ALEX, COUNTER)) return { ...act, third: 'seated', team: { alex: { spot: 'chair', pose: 'hold', phone: true, apron: true, happy: true, look: [0.24, 0] } } };
        if (between(t, CHAIR, NIGHT)) return { ...act, mine: true, third: 'cut' };
        if (t < CHAIR) return act;
        return { closed: true, late: 0, souls: 1 - ramp(t, NIGHT + 0.3, say.to[5] - 0.2) };
    },

    screen(t) {
        if (between(t, DESK + 0.1, ALEX)) return { device: 'desk', from: MONITOR, landed: false, date: 'Friday', off: t >= CALENDAR };
        if (between(t, ALEX + 0.05, COUNTER)) return { client: 'Ray', barber: 'Alex', time: '5:30 PM', day: 'alex', device: 'app', from: PHONE, locked: false, view: 'earnings', added: t >= APP };
        if (between(t, COUNTER + 0.1, CHAIR)) return { client: 'Devon', barber: 'Riley', time: '3:15 PM', device: 'pos', from: TILL, view: 'invoice', pomade: false, tip: 15, made: true, method: true, tap: tapping(t, MAIL - 0.12) ? 'mail' : '', mailed: t >= MAIL + 0.1 };
        return null;
    },

    words(w, info, { before, brand }) {
        const lines = [info.title, ...info.body.split(/\n+/)];
        const low = w.cine();
        const aside = w.cine('aside');
        w.switchOver(lines[0], brand, { from: say.from[0], name: NAME, to: say.to[0], until: DESK - 0.05, said: say.words[0] });
        const questions = (before?.body ?? '').split(/\n+/).slice(0, 3);
        [DESK, ALEX, COUNTER].forEach((at, i) => {
            const n = i + 1;
            if (questions[i]) aside.asked(questions[i], at + 0.05, CUTS[n] - 0.04, say.from[n] + 0.35);
            aside.say(lines[n], say.from[n], say.to[n], CUTS[n] - 0.04, 'first', say.words[n]);
        });
        low.say((lines[4] ?? '').split(/(?<=\?)\s+/), say.from[4], say.to[4], NIGHT - 0.04, 'first', say.words[4]);

        /* The small ones: a tick each, and they are gone before you hear what is left for you to do. */
        w.asks(SMALL, 'asks-few').forEach((bubble, i) => {
            const at = CHAIR + 0.05 + i * 0.13;
            w.rise(bubble, CHAIR - 0.02, { scale: 1 }, 0.05);
            w.answered(bubble, at);
            w.hide(bubble, Math.min(at + 0.55, CLEAR + 0.25), 0.2);
        });

        const foot = w.group('film-bottom');
        const [, list, all] = (lines[5] ?? '').match(/^(.*\.)\s+([^.]+\.)$/) ?? [, lines[5] ?? '']; // the three words, and what they are together
        w.spoken([list, all].filter(Boolean), LAST, say.to[5], 'film-line wide', foot, say.words[5]);
        const go = w.el('film-mine-go', info.cta, foot, 'a');
        go.href = '#demo';
        w.rise(go, say.to[5] + 0.3, { y: 18 }, 0.45, 'back.out(1.6)');
    },

    sounds: [
        ...switchSounds(NAME),
        { url: file('room'), at: NAME, loop: true, end: NIGHT, volume: [[NAME, 0], [NAME + 0.4, 0.2], [NIGHT - 0.2, 0.2], [NIGHT, 0]] },
        { url: file('whoosh'), at: DESK - 0.2, volume: 0.18 },
        { url: file('pop'), at: CALENDAR + 0.35, volume: 0.28 },
        { url: file('whoosh'), at: ALEX - 0.2, volume: 0.18 },
        { url: file('pop'), at: APP + 0.35, volume: 0.28 },
        { url: file('whoosh'), at: COUNTER - 0.2, volume: 0.18 },
        { url: file('click'), at: MAIL - 0.12, volume: 0.3 },
        { url: file('pop'), at: MAIL + 0.35, volume: 0.28 },
        { url: file('whoosh'), at: CHAIR - 0.2, volume: 0.18 },
        ...SMALL.map((_, i) => ({ url: file('pop'), at: CHAIR + 0.05 + i * 0.13, volume: 0.18 })),
        { url: file('clippers'), at: CHAIR, end: NIGHT, loop: true, volume: [[CHAIR, 0.05], [NIGHT - 0.2, 0.05], [NIGHT, 0]] },
        { url: file('shimmer'), at: CUTTING, volume: 0.2 },
        { url: file('night'), at: NIGHT, loop: true, end: END, volume: 0.16 },
        { url: file('chime'), at: say.to[5] + 0.3, volume: 0.22 },
    ],
};
