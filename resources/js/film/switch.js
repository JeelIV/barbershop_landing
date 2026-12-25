// The moment a fix begins. It is the same in every part, so nobody can miss it or mistake it for more trouble: the music has
// stopped, the last picture of the trouble stands still and loses its colour, and on the product's own name a gold thread
// runs across the screen. Behind it is the shop with the product in it, in full colour. A label says which of the two it is.
import { clamp, smooth, file } from './timing.js';

const GREY = 0.3;             // seconds until the colour is gone
export const SWAP = GREY + 0.05; // from here on the shop behind the grey picture may be somewhere else
const RUN = [-0.12, 0.62];    // the thread's way across, counted from the product's name

/** What is heard with it: a switch, the thread, and light. */
export const switchSounds = (name) => [
    { url: file('thud'), at: 0.02, volume: 0.24 },
    { url: file('click'), at: name - 0.14, volume: 0.6 },
    { url: file('thud'), at: name - 0.13, volume: 0.4 }, // just before the name, so the name itself stands clear
    { url: file('whoosh'), at: name - 0.12, volume: 0.2 },
    { url: file('shimmer'), at: name + 0.02, volume: 0.17 },
];

export function createSwitch(root) {
    const canvas = root.querySelector('canvas');
    const lines = [...root.querySelectorAll('path')];
    let asked = null; // the scene whose first picture has to be taken, and in which frame it is drawn
    let taken = null; // ... and the one that is on the canvas
    let draft = false; // it was taken while part of the town was still being built

    /* The picture without its colour, and light enough to be read when it was taken at night. Done once, so it costs
       nothing while it stands there. */
    function take(from, night) {
        canvas.width = from.width;
        canvas.height = from.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(from, 0, 0);
        [['saturation', '#808080'], ['color-dodge', night ? '#888888' : '#5a5a5a'], ['multiply', '#98a2b8']].forEach(([mode, color]) => {
            ctx.globalCompositeOperation = mode;
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        });
    }

    function hide() {
        if (root.hidden) return;
        root.hidden = true;
        canvas.width = canvas.height = 1; // give the memory back
        taken = null;
        draft = false;
    }

    return {
        /** Has the shop to show the first moment of this scene now, to be photographed? Asked before each frame. */
        wants(beat, local) {
            const have = taken === beat.id;
            const over = beat.switch === undefined || local < 0 || local >= beat.switch + RUN[have ? 0 : 1];
            asked = over || (have && !draft) ? null : { id: beat.id, night: beat.night, frame: document.timeline.currentTime };
            return asked !== null;
        },
        /** After the shop has been drawn, in the same breath: later its picture is gone. */
        photograph(shop, whole) {
            if (asked?.frame === document.timeline.currentTime) {
                take(shop, asked.night);
                taken = asked.id;
                draft = !whole;
            }
            asked = null;
        },
        draw(beat, local) {
            if (!taken || taken !== beat.id || local >= beat.switch + RUN[1]) return hide();
            root.hidden = false;
            canvas.style.opacity = clamp(local / GREY).toFixed(3);
            const [w, h] = [innerWidth, innerHeight];
            const k = smooth(clamp((local - beat.switch - RUN[0]) / (RUN[1] - RUN[0])));
            const wide = Math.min(w * 0.12, 90); // how far the thread swings
            const edge = -wide * 1.4 + k * (w + wide * 2.8);
            const points = Array.from({ length: 25 }, (_, i) => {
                const y = i / 24;
                return [edge + Math.sin(y * 5.2 + 0.6 + k * 5) * wide * (0.55 + 0.45 * Math.sin(y * 2.1 + 1)), y * h];
            });
            canvas.style.clipPath = k > 0 ? `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')}, 100% 100%, 100% 0)` : 'none';
            const d = `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
            lines.forEach((line) => line.setAttribute('d', k > 0 ? d : ''));
        },
        reset() { asked = null; hide(); },
    };
}
