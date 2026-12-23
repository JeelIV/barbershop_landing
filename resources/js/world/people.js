// One way to build every person in the story, so they all look like they belong to the same world.
import { THREE, Builder, mat, mesh, group, cylGeo, ballGeo, boxGeo } from './kit.js';

const tones = new Map();
export const tone = (color, roughness = 0.75) => tones.get(color + roughness) || tones.set(color + roughness, mat(color, { roughness })).get(color + roughness);

const UP = new THREE.Vector3(0, 1, 0);
const WHITE = () => tone('#f4efe8', 0.4);
const DARK = () => tone('#1b1512', 0.35);

/* A rounded piece between two points: upper arm, forearm, thigh, shin. */
export function bone(builder, material, from, to, r0, r1 = r0 * 0.82) {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const geometry = new THREE.CylinderGeometry(r1, r0, dir.length(), 14, 1, true);
    geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()));
    const mid = a.clone().add(b).multiplyScalar(0.5);
    builder.add(geometry, material, { x: mid.x, y: mid.y, z: mid.z });
    builder.ball(r0, material, { x: a.x, y: a.y, z: a.z }, 14);
    builder.ball(r1, material, { x: b.x, y: b.y, z: b.z }, 14);
}

const squash = (r, sx, sy, sz, seg = 16) => {
    const g = new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.75));
    g.scale(sx, sy, sz);
    return g;
};

export function hand(builder, skin, [x, y, z], side = 1) {
    builder.add(squash(0.05, 0.85, 1.15, 0.7, 12), skin, { x, y, z });
    builder.add(squash(0.022, 1, 1.8, 1, 8), skin, { x: x - side * 0.038, y: y + 0.008, z: z + 0.012, rz: side * 0.6 });
}

/** A head with a face. Built around its own centre, so it can turn and nod. */
export function head({ skin, hair = '#2b1d16', style = 'short', beard = false }) {
    const b = new Builder();
    const s = tone(skin, 0.62);
    const h = tone(hair, 0.85);
    b.add(squash(0.162, 1, 1.13, 1.02, 28), s);
    b.add(squash(0.1, 1.08, 0.8, 1, 18), s, { y: -0.09, z: 0.045 });
    [-1, 1].forEach((side) => {
        b.add(squash(0.038, 0.5, 1, 0.75, 10), s, { x: side * 0.162, y: -0.005, z: -0.005 });
        b.add(squash(0.023, 1.15, 0.72, 0.45, 10), WHITE(), { x: side * 0.058, y: 0.012, z: 0.15 });
        b.ball(0.0125, DARK(), { x: side * 0.056, y: 0.012, z: 0.16 }, 8);
        b.box(0.058, 0.011, 0.014, h, { x: side * 0.06, y: 0.052, z: 0.157, rz: -side * 0.08 }, 0.005);
    });
    b.add(squash(0.026, 0.82, 1.15, 1.05, 10), s, { y: -0.032, z: 0.16 });
    b.add(new THREE.TorusGeometry(0.034, 0.006, 6, 16, Math.PI * 0.7), tone('#8c4a42', 0.5), { y: -0.063, z: 0.146, rz: Math.PI * 1.15 });
    const cap = (r, open, tilt, y = 0.018) => b.add(new THREE.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, Math.PI * open), h, { y, z: -0.012, rx: tilt });
    if (style === 'fade') {
        cap(0.17, 0.46, -0.42, 0.022);
        b.add(squash(0.11, 1.15, 0.62, 1.2, 18), h, { y: 0.16, z: 0.015, rx: -0.12 });
    } else if (style === 'long') {
        cap(0.18, 0.56, -0.5);
        b.add(squash(0.15, 1.1, 1.25, 0.6, 18), h, { y: -0.08, z: -0.09 });
    } else if (style === 'bun') {
        cap(0.174, 0.52, -0.45);
        b.ball(0.07, h, { y: 0.17, z: -0.09 }, 16);
    } else {
        cap(0.172, 0.52, -0.45);
    }
    if (beard) {
        b.add(squash(0.108, 1.12, 0.78, 0.98, 18), h, { y: -0.118, z: 0.042 });
        b.add(squash(0.038, 1.5, 0.35, 0.5, 10), h, { y: -0.052, z: 0.156 });
    }
    const g = group({});
    b.build(g);
    g.scale.setScalar(1.12);
    return g;
}

/**
 * A whole person facing +z. arms and legs are [joint, middle, end] points for each side.
 * Legs can be returned as separate pivots, so the people on the pavement can walk.
 * loose does the same for the arms: both turn together at the shoulders, to lift a phone.
 */
export function person({ skin, shirt, trousers = '#35496e', shoes = '#17191f', hair, style, beard,
    hipY = 0.96, shoulderY = 1.56, headY = 1.88, arms, legs, apron, collar = true, walking = false, loose = false }) {
    const root = group({});
    const b = new Builder();
    const s = tone(skin, 0.62);
    const top = tone(shirt);
    const bottom = tone(trousers, 0.85);
    const tall = shoulderY - hipY;

    const profile = [[0.001, -0.02], [0.17, 0], [0.165, 0.2], [0.185, 0.5], [0.232, 0.76], [0.25, 0.9], [0.21, 1.0], [0.1, 1.08], [0.001, 1.1]];
    const torso = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y * tall)), 28);
    torso.scale(1.06, 1, 0.68);
    b.add(torso, top, { y: hipY });
    b.add(squash(0.175, 1.04, 0.62, 0.72), bottom, { y: hipY });
    b.add(cylGeo(0.176, 0.176, 0.045, 24), tone('#2a1d17', 0.5), { y: hipY + 0.055 });
    b.cyl(0.062, 0.072, headY - shoulderY - 0.06, s, { y: (headY + shoulderY) / 2 - 0.05 }, 14);
    if (collar) b.add(new THREE.TorusGeometry(0.078, 0.022, 8, 24), top, { y: shoulderY + 0.085, rx: Math.PI / 2 - 0.12 });
    if (apron) {
        const front = tone(apron, 0.6);
        b.box(0.3, tall * 0.5, 0.03, front, { y: hipY + tall * 0.55, z: 0.162 }, 0.014);
        b.box(0.37, 0.5, 0.03, front, { y: hipY - 0.12, z: 0.165 }, 0.014);
        [-1, 1].forEach((side) => b.box(0.028, tall * 0.34, 0.02, front, { x: side * 0.11, y: hipY + tall * 0.9, z: 0.145, rz: side * 0.12, rx: -0.14 }));
        b.box(0.22, 0.02, 0.01, tone('#d0a54e', 0.4), { y: hipY + 0.02, z: 0.182 });
    }

    const pivotY = shoulderY - 0.05;
    const reach = loose ? new Builder() : b;
    arms?.forEach(([from, mid, to], i) => {
        const side = i ? 1 : -1;
        const drop = loose ? pivotY : 0;
        [from, mid, to] = [[from[0] * 0.88, from[1] - 0.02, from[2]], mid, to].map(([x, y, z]) => [x, y - drop, z]);
        const sleeve = [0, 1, 2].map((n) => from[n] + (mid[n] - from[n]) * 0.82);
        bone(reach, top, from, sleeve, 0.078, 0.062);
        bone(reach, s, sleeve, mid, 0.05, 0.047);
        bone(reach, s, mid, to, 0.047, 0.035);
        hand(reach, s, to, side);
    });
    let shoulders = null;
    if (loose) {
        shoulders = group({ y: pivotY });
        reach.build(shoulders);
        root.add(shoulders);
    }

    const pivots = legs.map(([from, mid, to]) => {
        const own = walking ? new Builder() : b;
        const off = walking ? ([x, y, z]) => [x - from[0], y - from[1], z - from[2]] : (p) => p;
        bone(own, bottom, off(from), off(mid), 0.1, 0.075);
        bone(own, bottom, off(mid), off(to), 0.075, 0.055);
        const [x, y, z] = off(to);
        own.box(0.13, 0.09, 0.25, tone(shoes, 0.35), { x, y: y - 0.05, z: z + 0.05 }, 0.045);
        own.box(0.136, 0.025, 0.256, tone('#d9d2c4', 0.8), { x, y: y - 0.09, z: z + 0.05 }, 0.01);
        if (!walking) return null;
        const pivot = group({ x: from[0], y: from[1], z: from[2] });
        own.build(pivot);
        root.add(pivot);
        return pivot;
    });

    b.build(root);
    const face = head({ skin, hair, style, beard });
    face.position.set(0, headY, 0.01);
    root.add(face);
    return { root, head: face, legs: pivots, shoulders };
}

export const standingLegs = (spread = 0.11, hipY = 0.96) => [-1, 1].map((side) => [[side * 0.1, hipY, 0], [side * spread, hipY * 0.52, 0.015], [side * spread, 0.14, 0]]);
