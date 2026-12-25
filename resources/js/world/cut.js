// A haircut going on: the client under the cape, and the barber at work beside the chair. Both are measured from the
// foot of a barber chair that faces +z.
import { THREE, Builder, PALETTE as P, mat, mesh, group, canvasTexture, cylGeo, squash } from './kit.js';
import { person, head, hand as fist, bone, tone, standingLegs } from './people.js';
import { clippers, comb } from './goods.js';

/* The cape: round the neck, over the shoulders and the arms on the rests, down over the knees, falling in folds. */
const STRIPES = 16;
const pinstripes = canvasTexture(256, 8, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(16,20,38,0.55)';
    for (let x = 7; x < w; x += w / STRIPES) ctx.fillRect(x, 0, 2, h);
}, { repeat: [1, 1] });
export const capeMat = (color) => mat(color, { roughness: 0.7, map: pinstripes, side: THREE.DoubleSide });
/* [height, half width, reach to the back, reach to the front, how square] from the neck to the hem */
const CAPE = [
    [1.605, 0.082, 0.085, 0.078, 1], [1.578, 0.12, 0.1, 0.098, 1], [1.556, 0.2, 0.112, 0.115, 0.95], [1.525, 0.272, 0.122, 0.135, 0.9], [1.47, 0.312, 0.13, 0.155, 0.85], [1.38, 0.328, 0.135, 0.172, 0.8],
    [1.26, 0.342, 0.14, 0.188, 0.76], [1.15, 0.365, 0.145, 0.21, 0.7], [1.09, 0.42, 0.15, 0.26, 0.6], [1.055, 0.51, 0.16, 0.36, 0.5], [1.03, 0.56, 0.17, 0.5, 0.46], [0.985, 0.578, 0.18, 0.615, 0.46],
    [0.9, 0.584, 0.18, 0.655, 0.48], [0.78, 0.588, 0.18, 0.67, 0.5], [0.65, 0.594, 0.18, 0.682, 0.52], [0.5, 0.602, 0.18, 0.695, 0.55],
];
const [AROUND, DOWN] = [96, 48];
const capeGeo = new THREE.PlaneGeometry(1, 1, AROUND, DOWN);
{
    const { position: p, uv } = capeGeo.attributes;
    const spread = (value, square) => Math.sign(value) * Math.abs(value) ** square;
    for (let i = 0; i < p.count; i++) {
        const a = (p.getX(i) + 0.5) * Math.PI * 2; // 0 is behind the neck
        const v = 0.5 - p.getY(i);
        const at = v * (CAPE.length - 1);
        const n = Math.min(Math.floor(at), CAPE.length - 2);
        const k = at - n;
        const [y, wide, rear, front, square] = CAPE[n].map((value, m) => value + (CAPE[n + 1][m] - value) * k);
        const [sx, cz] = [Math.sin(a), -Math.cos(a)];
        const fall = Math.max(v - 0.68, 0) / 0.32; // folds only where the cloth hangs free
        const fold = 1 + 0.045 * fall * Math.sin(a * 11 + Math.sin(a * 3) * 1.6);
        const x = spread(sx, square) * wide * fold;
        /* Over the lap the cloth sinks between the arms of the chair and lifts again over each knee. */
        const lap = Math.exp(-(((v - 0.68) / 0.1) ** 2)) * Math.max(cz, 0);
        const sink = lap * (0.045 * Math.exp(-((Math.abs(x) - 0.16) ** 2) / 0.006) - 0.085 * Math.max(1 - (x / 0.46) ** 2, 0));
        p.setXYZ(i, x, y + sink + (cz > 0 ? 0 : 0.2 * fall) + Math.sin(a * 11 + 1) * 0.012 * fall, spread(cz, square) * (cz > 0 ? front : rear) * fold);
    }
    /* The stripes keep their distance all the way down, counted from the middle of the front, like real cloth. */
    const row = AROUND + 1;
    const step = (i) => Math.hypot(p.getX(i) - p.getX(i - 1), p.getZ(i) - p.getZ(i - 1));
    for (let r = 0; r <= DOWN; r++) {
        const lengths = [0];
        for (let c = 1; c < row; c++) lengths.push(lengths[c - 1] + step(r * row + c));
        for (let c = 0; c < row; c++) uv.setXY(r * row + c, (lengths[c] - lengths[AROUND / 2]) / (STRIPES * 0.05), 0.5);
    }
    capeGeo.computeVertexNormals();
}

/** Somebody sitting in the chair, covered up to the neck. */
export function clientInCape({ skin, hair = '#2b1d16', style = 'fade', beard = false, shoe = '#e9e3d6', sole = '#c63d32' }, material) {
    const face = head({ skin, hair, style, beard });
    face.position.set(0, 1.77, -0.05);
    const rest = group({});
    const b = new Builder();
    const jeans = tone('#35496e', 0.85);
    [-0.15, 0.15].forEach((x) => {
        bone(b, jeans, [x, 0.72, 0.52], [x, 0.36, 0.6], 0.085, 0.066);
        b.box(0.12, 0.1, 0.17, tone(shoe, 0.6), { x, y: 0.31, z: 0.6, rx: 0.3 }, 0.045);
        b.add(squash(0.066, 0.94, 0.66, 1.3, 14), tone(shoe, 0.6), { x, y: 0.265, z: 0.7, rx: 0.3 });
        b.box(0.13, 0.024, 0.28, tone(sole, 0.6), { x, y: 0.25, z: 0.645, rx: 0.3 }, 0.01);
    });
    b.add(cylGeo(0.07, 0.085, 0.14, 14), tone(skin, 0.75), { y: 1.6, z: -0.05 });
    b.add(new THREE.TorusGeometry(0.1, 0.024, 8, 24), P.white, { y: 1.575, z: -0.03, rx: Math.PI / 2 }, { cast: false });
    /* Cut hair on the shoulders of the cape */
    for (let i = 0; i < 16; i++) b.add(new THREE.TorusGeometry(0.014, 0.0045, 4, 7, 3.2), tone(hair, 0.85), { x: (i % 2 ? 1 : -1) * (0.15 + (i % 5) * 0.026), y: 1.528 - (i % 5) * 0.012, z: ((i * 7) % 9 - 4) * 0.018, rx: 1.4, ry: i, rz: i * 2 });
    b.build(rest);
    return { g: group({}, mesh(capeGeo, material), face, rest), head: face };
}

/** The barber: beside the chair and turned to the client, so the chair back does not hide them. */
export function barberAtWork({ skin, shirt, ...look }) {
    const body = person({ skin, shirt, wear: 'shirt', legs: standingLegs(), ...look });
    const g = group({ x: -0.76, z: -0.42, ry: 1.15 }, body.root);
    const flesh = tone(skin, 0.62);
    const arms = [-1, 1].map((side) => {
        const b = new Builder();
        bone(b, tone(shirt), [0, -0.02, 0], [side * 0.02, -0.2, 0.14], 0.078, 0.06);
        bone(b, flesh, [side * 0.02, -0.2, 0.14], [-side * 0.1, -0.2, 0.5], 0.048, 0.036);
        fist(b, flesh, [-side * 0.1, -0.19, 0.52], side, [-side * 0.12, 0.05, 0.36], 0.9);
        /* Clippers in the right hand, a comb in the left */
        if (side > 0) clippers(b, { x: -0.13, y: -0.285, z: 0.458, rx: 0.7, rz: 0.04, s: 1.6 }, { body: P.white, cord: false }); // blades up, along the side of the head
        else comb(b, { x: 0.13, y: -0.15, z: 0.62, ry: 0.35, rx: -0.5 }, { color: P.red, long: 0.24 });
        const shoulder = group({ x: side * 0.25, y: 1.56, rx: -0.4 });
        b.build(shoulder);
        g.add(shoulder);
        return shoulder;
    });
    return { g, body, arms };
}

/** Comb and clippers at work. busy: 0 is standing still. */
export function snip(arms, t, busy = 1) {
    arms[0].rotation.x = -0.4 + Math.sin(t * 1.9) * 0.09 * busy;
    arms[1].rotation.x = -0.46 + (Math.sin(t * 2.6 + 1) * 0.1 + Math.sin(t * 60) * 0.0035) * busy; // the clippers buzz
    arms[1].rotation.y = Math.sin(t * 0.8) * 0.12 * busy - 0.06;
}
