// At home: the shop has shut for the night. Up over the town, to one warm window, and Jordan inside it.
import { line, ramp, file } from '../timing.js';
import { room, shut, indoors } from './evening.js';

const say = line('jordan', 0.3);
const RISE = 1.4;               // up and over the town
const LOOK = 3.8;               // towards one window
const CUT = 5.9;                // and through it
const LIFT = CUT + 0.4;
const END = CUT + 2.4;

export default {
    length: END,
    say,
    music: 'home',
    flash: CUT,
    shade: { from: 0, side: 'left' },
    station: 'closed',

    shots: [
        {
            at: 0, pos: [[0.1, 2.25, 11.4], [0.35, 2.45, 13.4]], target: [[0.7, 2.15, 0], [0.7, 2.3, 0]], fov: [40, 43], shift: [0.17, 0],
            tall: { pos: [[0.6, 2.4, 20], [0.7, 2.7, 22]], fov: [66, 67], shift: [0, 0.13] },
        },
        {
            at: RISE, pos: [[0.35, 2.45, 13.4], [-3, 19, 34], [-9, 32, 40]], target: [[0.7, 2.3, 0], [3, 2, -8], [9, 0, -24]], fov: [43, 46], shift: [0.15, 0],
            tall: { pos: [[0.7, 2.7, 22], [-3, 22, 40], [-8, 36, 44]], fov: [67, 68], shift: [0, 0.12] },
        },
        {
            at: LOOK, pos: [[-9, 32, 40], [13, 23, 6], [27.6, 11.6, -15]], target: [[9, 0, -24], [23, 6, -30], [25.3, 7.3, -31.5]], fov: [46, 34], shift: [0.16, 0],
            tall: { pos: [[-8, 36, 44], [13, 23, 8], [27, 11.6, -11]], fov: [68, 44], shift: [0, 0.14] },
        },
        {
            at: CUT, pos: [room(-2.45, 1.95, -2.35), room(-1.95, 1.78, -2.05)], target: [room(0.05, 0.95, 0.75), room(0, 1.0, 0.75)], fov: [52, 45], shift: [0.17, 0],
            tall: { pos: [room(-1.7, 1.95, -2.4), room(-1.3, 1.8, -2.2)], target: [room(0.02, 0.95, 0.75), room(0, 1.0, 0.72)], fov: [62, 56], shift: [0, 0.13] },
        },
    ],

    act: (t) => {
        if (t >= CUT) return indoors(ramp(t, LIFT, LIFT + 1.5), ramp(t, LIFT + 1.2, LIFT + 1.7));
        const high = ramp(t, RISE, RISE + 2);
        return { ...shut, deep: 0.4 + 0.6 * high, fog: [34 + 14 * high, 88 + 44 * high], city: { focus: ramp(t, LOOK, LOOK + 1.4) } };
    },

    words(w, info, { say: spoken }) {
        w.story(info, spoken, { name: 'At home' });
    },

    sounds: [
        { url: file('night'), at: 0, end: CUT + 0.2, loop: true, volume: [[0, 0.22], [CUT - 0.3, 0.22], [CUT + 0.2, 0]] },
        { url: file('whoosh'), at: RISE, volume: 0.22 },
        { url: file('whoosh'), at: LOOK + 0.9, volume: 0.16 },
        { url: file('whoosh'), at: CUT - 0.25, volume: 0.3 },
        { url: file('room'), at: CUT, loop: true, end: END, volume: 0.3 },
        { url: file('click'), at: LIFT + 1.25, volume: 0.18 },
    ],
};
