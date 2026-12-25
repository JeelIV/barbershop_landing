// The people the story follows, the same face and clothes wherever they are needed: Marcus, your best client, Alex,
// your best barber, and Riley beside them.
import { Builder, group } from './kit.js';
import { person, tone, trunk } from './people.js';
import { handPhone } from './goods.js';

export const MARCUS = { skin: '#a06a4a', hair: '#17120f' };
export const CLOTHES = { skin: MARCUS.skin, shirt: '#2f5fae', wear: 'hoodie' };
export const DRESSED = { trousers: '#2b2c36', shoes: '#f1ece2' };

/* Alex works at your third chair. */
export const ALEX = { skin: '#dba27c', hair: '#1b1412', style: 'bun' };
/* ... and Riley at the first. */
export const RILEY = { skin: '#e3b48f', hair: '#6a3f24', style: 'short', beard: true };

const HIP = 0.72;
const TALL = 0.58; // from there to the shoulders

/** Sitting down, looking at a phone. The vest is only for work. */
export function seated() {
    const body = person({
        ...MARCUS, ...CLOTHES, ...DRESSED, style: 'short', mood: 'content', hipY: HIP, shoulderY: HIP + TALL, headY: 1.63, loose: true, grip: 0.8,
        arms: [-1, 1].map((side) => [[side * 0.23, 1.25, 0], [side * 0.3, 0.98, 0.12], [side * 0.08, 1.1, 0.38]]),
        legs: [-1, 1].map((side) => [[side * 0.11, 0.73, 0], [side * 0.15, 0.72, 0.45], [side * 0.15, 0.14, 0.52]]),
    });
    body.shoulders.add(handPhone({ y: 1.19 - body.shoulders.position.y, z: 0.41 }));

    /* A yellow safety vest over the hoodie, with its two silver bands. */
    const vest = group({ y: HIP });
    const cloth = new Builder();
    const wear = (color, from, to, out, rough) => cloth.add(trunk(TALL, out, from, to), tone(color, rough));
    wear('#e4f03a', 0.06, 0.97, 0.06, 0.7);
    wear('#e9edf0', 0.26, 0.36, 0.064, 0.35);
    wear('#e9edf0', 0.54, 0.64, 0.064, 0.35);
    cloth.build(vest);
    vest.visible = false;
    body.root.add(vest);
    body.root.traverse((o) => { o.castShadow = false; });

    const nod = (root, head, arms, t, lift = 1) => {
        arms.rotation.x = (1 - lift) * 0.5 + Math.sin(t * 1.7) * 0.008;
        head.rotation.set(0.17 + lift * 0.08 + Math.sin(t * 0.8) * 0.02, Math.sin(t * 0.33) * 0.04, 0);
    };
    return {
        root: body.root,
        vest,
        update: (t, lift) => nod(body.root, body.head, body.shoulders, t, lift),
        /** The same person once more, for a room with a light of its own: it shares the shapes, not the materials. */
        twin() {
            const root = body.root.clone();
            const [head, arms] = [body.head, body.shoulders].map((part) => root.children[body.root.children.indexOf(part)]);
            root.remove(root.children[body.root.children.indexOf(vest)]);
            return { root, update: (t, lift) => nod(root, head, arms, t, lift) };
        },
    };
}
