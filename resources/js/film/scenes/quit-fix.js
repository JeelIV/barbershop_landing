// Part 2, the fix. Paper forgets, ChairThread does not: from the phone in Alex's hand every cut
// writes itself down, on the bill, under Alex's name and in your money of the day, and every client is on your list. So
// payday is two friends at a counter, and your best barber is still there.
import { line, ramp, file, sentences } from '../timing.js';
import { SWAP, switchSounds } from '../switch.js';
import { TROUBLE, FLOOR, COUNTER as TWO } from './quit.js';

const say = line('quit-fix', 0.4);
const [, CUT, BILL, COUNT, LIST, MONEY, HERE] = say.from;
const [, NAME] = say.inside[0];       // "... ChairThread doesn't."
const [, HIS, YOURS] = say.inside[3]; // "Alex sees nine. You see nine."
/* The last client of Alex's day. */
const BOOKING = { client: 'Ray', barber: 'Alex', time: '5:30 PM', day: 'alex' };
const TILL = [3.7, 1.45, -10.3];
const MONITOR = [3.7, 1.66, -5.7];
const PHONE = [-4.45, 1.45, -11.85];

const OPEN = say.to[0] + 0.3;         // the phone in Alex's hand is the one on the page
const DETAIL = CUT + 0.1;
const TAP = say.to[1] - 0.52;         // "One tap."
const TILLS = BILL - 0.14;
const SCREEN = TILLS + 0.3;
const POMADE = BILL + 0.35;
const TIP = BILL + 1.05;
const BY = BILL + 1.9;                // "... with Alex's name on it"
const PAYDAY = COUNT - 0.14;
const DESK = LIST - 0.14;
const CLIENTS = DESK + 0.3;           // the list of everybody who comes to your shop
const REPORT = MONEY - 0.06;
const HAND = say.to[5] - 1.25;        // "... or your phone"
const SHOW = HAND + 0.4;
const BACK = HERE - 0.32;             // the chair again
const GONE = HERE + 0.95;             // what it cost is crossed out
const END = HERE + 3.1;

const CUTS = [, TILLS, PAYDAY, DESK, MONEY - 0.06, BACK, END + 2]; // how long each sentence stays
const ASIDE = [1, 2, 4, 5];           // these stand beside a product screen, the others large and low
/* What ends each of the three: a cut that is saved by one tap, the same count for both, and a list that is yours. */
const SOLVED = { 'Lost slip': TAP + 0.35, 'Wrong pay': YOURS + 0.75, 'Clients gone': say.to[4] - 0.35 };
const tapping = (t, at) => t >= at && t < at + 0.45;
const between = (t, from, to) => t >= from && t < to;
const held = ({ pos, target, fov, shift }) => ({ pos: [pos, pos], target: [target, target], fov: [fov, fov], shift });

export default {
    length: END,
    say,
    music: 'day',
    switch: NAME,
    moments: { app: OPEN, reports: REPORT },
    shade: [{ from: 0, side: 'low' }, { from: OPEN, side: 'left' }, { from: PAYDAY, side: 'low' }, { from: DESK, side: 'left' }, { from: BACK, side: 'low' }],
    station: (t) => (t < SWAP ? 'slips' : t < TILLS ? 'quit-fix' : t < DESK ? 'total' : t < BACK ? 'money' : 'quit-fix'),

    shots: [
        { at: 0, ...held(FLOOR), tall: held({ ...FLOOR, ...FLOOR.tall }) }, // the slip on the floor: this picture loses its colour
        {   /* The same day with the product in it. The cut is done, and Alex has the phone. */
            at: SWAP, pos: [[-1.5, 1.95, -10.5], [-1.75, 1.92, -10.7]], target: [[-4.55, 1.45, -12.2], [-4.55, 1.45, -12.2]], fov: [41, 39], shift: [-0.04, -0.015],
            tall: { pos: [[-1.25, 2, -10.25], [-1.5, 1.98, -10.45]], target: [[-4.6, 1.45, -12.25], [-4.6, 1.45, -12.25]], fov: [59, 56], shift: [0, 0.09] },
        },
        {
            at: OPEN, pos: [[-1.75, 1.92, -10.7], [-2, 1.9, -10.85]], target: [[-4.55, 1.45, -12.2], [-4.6, 1.5, -12.15]], fov: [39, 37], shift: [-0.04, 0.01],
            tall: { pos: [[-1.5, 1.98, -10.45], [-1.2, 2.2, -10.2]], target: [[-4.6, 1.45, -12.25], [-4.6, 0.75, -12.25]], fov: [56, 64], shift: [0, 0.07] },
        },
        {
            at: TILLS, pos: [[-0.1, 2.8, -8.1], [1.3, 2.5, -9.2]], target: [[3.8, 1.3, -10.7], [3.8, 1.35, -10.55]], fov: [44, 40], shift: [0.08, 0],
            tall: { pos: [[-0.8, 3.1, -7.4], [0.3, 2.9, -8.4]], fov: [56, 52], shift: [0, 0.2] },
        },
        { at: PAYDAY, ...TWO }, // the same counter as on that payday
        {
            at: DESK, pos: [[-0.6, 3.1, -0.9], [0.4, 2.8, -2.4]], target: [[3, 1.3, -5.2], [3.7, 1.45, -5.7]], fov: [46, 42], shift: [0.14, 0],
            tall: { pos: [[-0.4, 3.2, 0], [0.4, 2.9, -1.6]], fov: [62, 58], shift: [0, 0.2] },
        },
        {   /* The third chair, and Alex at work there. */
            at: BACK, pos: [[-1.55, 2, -10.95], [-1.75, 1.98, -11.1]], target: [[-4.5, 1.34, -12.55], [-4.5, 1.34, -12.55]], fov: [45, 43], shift: [0, 0.06],
            tall: { pos: [[-1.3, 2.05, -10.6], [-1.45, 2.02, -10.7]], target: [[-4.6, 1.4, -12.45], [-4.6, 1.4, -12.45]], fov: [59, 56], shift: [0, 0.08] },
        },
    ],

    act(t) {
        const act = { still: true, alone: true, swivel: 1.08 };
        if (t < SWAP) return { ...act, power: 0.75, team: { slip: true } };
        if (t < TILLS) return { ...act, third: 'seated', team: { alex: { spot: 'chair', pose: 'hold', phone: true, apron: true, happy: true, look: [0.24, 0] }, spark: ramp(t, NAME + 0.35, OPEN) } };
        if (t < PAYDAY) return act;
        if (t < DESK) {
            const up = ramp(t, HIS + 0.3, HIS + 0.8);
            return { ...act, blank: true, team: { alex: { spot: 'counter', pose: 'hold', pay: true, apron: true, happy: true, look: [0.34 * (1 - up), 0] }, owner: { happy: true, look: [0.1 * (1 - up) + 0.09 * Math.sin((t - YOURS) * 8) * ramp(t, YOURS, YOURS + 0.2) * (1 - ramp(t, YOURS + 0.8, YOURS + 1)), 0] } } };
        }
        if (t < BACK) return act;
        return { ...act, third: 'cut' };
    },

    screen(t) {
        if (between(t, OPEN, TILLS)) return { ...BOOKING, device: 'app', from: PHONE, locked: false, finished: '8 of 9 finished', view: t < DETAIL ? 'home' : 'detail', ping: t >= OPEN + 0.3 && t < DETAIL, done: t >= TAP + 0.2, tap: tapping(t, TAP) ? 'complete' : '' };
        const paid = { ...BOOKING, pomade: t >= POMADE, tip: t >= TIP ? 15 : 0 };
        if (between(t, SCREEN, PAYDAY)) return { ...paid, device: 'pos', from: TILL, view: 'total', tap: tapping(t, POMADE) ? 'pomade' : tapping(t, TIP) ? 'tip' : '', summed: t >= TIP + 0.35 && t < BY, by: t >= BY };
        if (between(t, CLIENTS, REPORT)) return { ...paid, device: 'pos', from: MONITOR, view: 'clients', listed: t >= CLIENTS + 0.45 };
        if (between(t, REPORT, BACK)) return { ...paid, device: 'owner', from: MONITOR, view: 'reports', star: 'Alex', phone: t >= HAND, shown: t >= SHOW + 0.15, tap: tapping(t, SHOW) ? 'show' : '' };
        return null;
    },

    words(w, info, { before, brand }) {
        const low = w.cine();
        const aside = w.cine('aside');
        const lines = [info.title, ...info.body.split(/\n+/)];
        w.switchOver(lines[0], brand, { from: say.from[0], name: NAME, to: say.to[0], until: OPEN - 0.05, said: say.words[0] });
        lines.forEach((text, n) => {
            if (!n) return;
            const beside = ASIDE.includes(n);
            (beside ? aside : low).say(text, say.from[n], say.to[n], CUTS[n] - 0.05, n === 1 || n === 6 ? 'first' : '', say.words[n]);
        });

        const [cost] = sentences(before?.tag ?? ''); // "−$1,400 a week", from the problem
        /* The three names go along, beside a screen or under the picture, and are ticked off on the way. */
        if (cost) aside.debt(cost, OPEN + 0.1, BACK);
        TROUBLE.forEach((name, i) => {
            aside.mark(name, OPEN + 0.2 + i * 0.08, { done: SOLVED[name] });
            low.mark(name, PAYDAY, { done: SOLVED[name] });
        });
        aside.during([OPEN, PAYDAY], [DESK, BACK]);
        low.during([PAYDAY, DESK], [BACK, END + 2]);
        aside.tryIt('Try it: tap the screen', OPEN + 0.5, PAYDAY);
        w.moment('Payday', PAYDAY, DESK);

        const tag = (className, text, at, until, place, from = 1.6) => {
            const node = w.el(`film-tag ${className}`, text);
            w.slam(node, at, from);
            if (until < END) w.tl.set(node, { autoAlpha: 0 }, until);
            w.pin(node, place, at - 0.05, until);
            return node;
        };
        tag('', 'Alex’s app: 9 cuts', HIS + 0.1, DESK, () => [2.72, 2.24, -10.72]);
        tag('cine-yours', 'Your report: 9 cuts', YOURS + 0.1, DESK, () => [5.05, 2.24, -10.72]);
        tag('', 'Alex', BACK + 0.25, END + 9, () => [-4.95, 2.24, -12.2]);
        if (cost) w.drop(tag('cine-lost', cost, BACK + 0.12, END + 9, () => [-4.2, 1.24, -12.45], 1.7), GONE);
    },

    sounds: [
        ...switchSounds(NAME),
        { url: file('room'), at: NAME, loop: true, end: END, volume: [[NAME, 0], [NAME + 0.4, 0.2], [END - 0.4, 0.2], [END, 0]] },
        { url: file('pop'), at: OPEN - 0.05, volume: 0.24 },
        { url: file('click'), at: TAP, volume: 0.34 },
        { url: file('chime'), at: TAP + 0.2, volume: 0.24 },
        { url: file('whoosh'), at: TILLS - 0.2, volume: 0.18 },
        { url: file('click'), at: POMADE, volume: 0.32 },
        { url: file('click'), at: TIP, volume: 0.32 },
        { url: file('shimmer'), at: TIP + 0.35, volume: 0.16 },
        { url: file('pop'), at: BY, volume: 0.28 },
        { url: file('whoosh'), at: PAYDAY - 0.2, volume: 0.18 },
        { url: file('pop'), at: HIS + 0.1, volume: 0.22 },
        { url: file('chime'), at: YOURS + 0.1, volume: 0.24 },
        { url: file('whoosh'), at: DESK - 0.2, volume: 0.18 },
        { url: file('pop'), at: CLIENTS + 0.45, volume: 0.26 },
        { url: file('pop'), at: REPORT, volume: 0.2 },
        { url: file('pop'), at: HAND, volume: 0.22 },
        { url: file('click'), at: SHOW, volume: 0.28 },
        { url: file('clippers'), at: BACK, end: END, loop: true, volume: [[BACK, 0.05], [END - 0.4, 0.05], [END, 0]] },
        { url: file('scribble'), at: GONE, end: GONE + 0.45, volume: 0.3 },
        { url: file('shimmer'), at: GONE + 0.5, volume: 0.22 },
    ],
};
