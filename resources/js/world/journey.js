// Where the camera is at each stop of the story, what is in the room, and what the words point at.
import { THREE } from './kit.js';

const VIEWS = {
    street: { pos: [-0.6, 2.5, 22], target: [0, 2.75, 0] },
    waiting: { pos: [0.3, 2.65, -4.9], target: [-4.8, 1.25, -2.6], inside: true },
    phone: { pos: [-2.6, 2.05, -3.3], target: [-5.1, 1.15, -3.65], inside: true },
    desk: { pos: [0.1, 2.75, -2.3], target: [3.7, 1.35, -5.7], inside: true },
    sam: { pos: [0.3, 2.45, -6.3], target: [-3, 1.35, -8.4], inside: true },
    chair: { pos: [0.3, 2.55, -7.1], target: [-4.5, 1.35, -9.8], inside: true },
    counter: { pos: [0.2, 2.75, -8.3], target: [3.9, 1.35, -10.8], inside: true },
    board: { pos: [-0.2, 2.7, -7.2], target: [0, 2.55, -15.9], inside: true },
};

const JORDANS_PHONE = [-4.93, 1.2, -3.65];
// On tall screens a product screen covers the lower half, so the subject is lifted into the space above it.
const LIFT = [0, 0.23];
const onPhone = { ...VIEWS.phone, narrow: LIFT, time: 0.16, hour: 10, jordan: true, anchor: JORDANS_PHONE };
// The shop after closing, seen from the pavement.
const AFTER_HOURS = { pos: [1.3, 2.5, 13], target: [0.9, 2.1, 0], time: 1, hour: 23, before: true, chair: 'empty', dark: true, closed: true };

// shift: where the subject sits on screen (+x right, +y up). narrow is used on tall screens.
// anchor: the point the words point at. r: size of the lit circle around it, in world units.
const STATIONS = {
    open: { ...VIEWS.street, shift: [0.205, 0], narrow: [0, -0.03], time: 0.02, hour: 9, bars: 1, anchor: [-3.3, 4.2, 0.2] },

    ring: { pos: [5.2, 2.5, -2.8], target: [0.5, 1.2, -7.5], inside: true, time: 0.14, hour: 10, before: true, ring: 1, anchor: [3.1, 1.26, -5.4], r: 0.5 },
    book: { pos: [3.3, 2.55, -4.35], target: [3.75, 1.14, -5.55], inside: true, time: 0.2, hour: 11, before: true, anchor: [3.86, 1.17, -5.55], r: 0.34 },
    walkin: { pos: [3.6, 2.5, -0.9], target: [-0.4, 1.35, -4.6], inside: true, shift: [-0.08, -0.04], narrow: [0, 0.11], time: 0.42, hour: 13, before: true, walkin: true, anchor: [0.3, 1.4, -3.1], r: 0.8 },
    slips: { pos: [1.9, 2.5, -9.5], target: [3.85, 1.2, -10.65], inside: true, time: 0.86, hour: 20, before: true, anchor: [3.75, 1.26, -10.65], r: 0.5 },
    payday: { pos: [0, 2.7, -8.2], target: [3.2, 1.45, -11], inside: true, shift: [-0.06, -0.05], narrow: [0, 0.07], time: 0.88, hour: 20.5, before: true, sam: 'payday', anchor: [2.6, 1.6, -11.6], r: 0.75 },
    closed: { ...AFTER_HOURS, shift: [0.14, 0], narrow: [0, 0.12], anchor: [3.1, 1.3, 2.4] },
    math: { ...AFTER_HOURS, shift: [0, 0], narrow: [0, 0.2] },

    turn: { pos: [0.3, 2.7, 20.5], target: [0, 2.9, 0], shift: [0, 0], narrow: [0, 0.17], time: 0.02, hour: 9, bars: 1 },

    jordan: { ...VIEWS.waiting, shift: [0.04, 0], time: 0.16, hour: 10, jordan: true, anchor: JORDANS_PHONE, r: 0.42 },
    site: onPhone, time: onPhone, booked: onPhone,

    calendar: { ...VIEWS.desk, shift: [0.1, 0], narrow: LIFT, time: 0.18, hour: 10, jordan: true, anchor: [3.7, 1.66, -5.7] },
    confirm: { ...VIEWS.desk, shift: [0.1, 0], narrow: LIFT, time: 0.2, hour: 10, jordan: true, lean: 0.12, anchor: [3.7, 1.66, -5.7] },

    unlock: { ...VIEWS.sam, shift: [-0.33, 0], narrow: LIFT, time: 0.42, hour: 13, chair: 'empty', sam: true, anchor: [-2.55, 1.3, -8.1] },
    next: { ...VIEWS.sam, shift: [-0.33, 0], narrow: LIFT, time: 0.5, hour: 14.4, chair: 'empty', sam: true, lean: 0.12, anchor: [-2.55, 1.3, -8.1] },
    done: { ...VIEWS.chair, shift: [-0.17, 0], narrow: LIFT, time: 0.56, hour: 14.5, anchor: [-3.8, 1.7, -9.6] },

    total: { ...VIEWS.counter, shift: [-0.19, 0], narrow: LIFT, time: 0.6, hour: 15.25, anchor: [3.7, 1.45, -10.3] },
    invoice: { ...VIEWS.counter, shift: [-0.19, 0], narrow: LIFT, time: 0.62, hour: 15.3, lean: 0.16, receipt: 1, anchor: [3.7, 1.75, -10.2] },

    money: { ...VIEWS.board, shift: [0.17, 0], time: 0.78, hour: 18, receipt: 1, bars: 1, anchor: [-1.3, 2.95, -15.85], r: 1.15 },
    perms: { ...VIEWS.board, narrow: LIFT, time: 0.8, hour: 18.5, receipt: 1, bars: 1, lean: 0.1, anchor: [0, 2.55, -15.9] },
    rules: { pos: [4.5, 16.5, 4.5], target: [0, 0.4, -8.4], high: true, shift: [0.08, 0], narrow: [0, 0.06], time: 0.74, hour: 19, receipt: 1, bars: 1 },

    close: { pos: [-0.6, 2.6, 22], target: [0, 2.9, 0], shift: [0, 0], narrow: [0, 0.08], time: 1, hour: 21, receipt: 1, bars: 1 },
};

const DOOR = [new THREE.Vector3(1.4, 2.2, 3.2), new THREE.Vector3(1.35, 2.3, -0.6)];
const smooth = (k) => k * k * (3 - 2 * k);
const clamp = (v) => Math.min(Math.max(v, 0), 1);
const mix = (a, b, k) => a + (b - a) * k;

function resolve(key) {
    const s = STATIONS[key] || STATIONS.open;
    const pos = new THREE.Vector3(...s.pos);
    const target = new THREE.Vector3(...s.target);
    if (s.lean) pos.lerp(target, s.lean);
    return {
        key, pos, target,
        shift: s.shift || [0, 0], narrow: s.narrow || [0, 0.17],
        time: s.time, hour: s.hour, receipt: s.receipt || 0, bars: s.bars || 0, ring: s.ring || 0,
        inside: !!s.inside, high: !!s.high,
        room: { before: !!s.before, chair: s.chair || 'cut', jordan: !!s.jordan, sam: s.sam || false, walkin: !!s.walkin, dark: !!s.dark, closed: !!s.closed },
        anchor: s.anchor || null, r: s.r || 0,
    };
}

export function createJourney(keys) {
    const stops = keys.map(resolve);
    const curves = new Map();
    const through = new THREE.Vector3();
    const out = { pos: new THREE.Vector3(), target: new THREE.Vector3(), shift: [0, 0], narrow: [0, 0] };

    /* Walking in or out of the shop goes through the door, not the wall. */
    function curve(i, a, b) {
        if (!curves.has(i)) {
            const door = a.inside ? [...DOOR].reverse() : DOOR;
            curves.set(i, new THREE.CatmullRomCurve3([a.pos, ...door, b.pos], false, 'centripetal'));
        }
        return curves.get(i);
    }

    return {
        length: stops.length,
        stop: (i) => stops[i],
        sample(u) {
            const i = Math.min(Math.max(Math.floor(u), 0), stops.length - 1);
            const a = stops[i];
            const b = stops[i + 1] || a;
            const k = smooth(clamp(u - i));
            const crossing = a.inside !== b.inside && !a.high && !b.high && a !== b;

            if (crossing) {
                curve(i, a, b).getPointAt(clamp(k), out.pos);
                through.set(1.4, 1.9, a.inside ? 6 : -7);
                if (k < 0.5) out.target.lerpVectors(a.target, through, smooth(k * 2));
                else out.target.lerpVectors(through, b.target, smooth((k - 0.5) * 2));
            } else {
                out.pos.lerpVectors(a.pos, b.pos, k);
                out.target.lerpVectors(a.target, b.target, k);
            }
            [0, 1].forEach((n) => {
                out.shift[n] = mix(a.shift[n], b.shift[n], k);
                out.narrow[n] = mix(a.narrow[n], b.narrow[n], k);
            });
            for (const field of ['time', 'hour', 'receipt', 'bars', 'ring']) out[field] = mix(a[field], b[field], k);
            out.door = a.inside || b.inside ? smooth(clamp((9 - out.pos.z) / 6)) : 0;
            out.inside = k < 0.5 ? a.inside : b.inside;
            out.room = k < 0.5 ? a.room : b.room;
            return out;
        },
    };
}
