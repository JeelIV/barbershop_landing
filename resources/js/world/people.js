// One way to build every person in the story, so they all look like they belong to the same world.
import { THREE, Builder, mat, painted, group, cylGeo, squash, rough, lathe, wire } from './kit.js';
import { comb, scissors } from './goods.js';

const tones = new Map();
export const tone = (color, roughness = 0.75) => tones.get(color + roughness) || tones.set(color + roughness, painted(mat(color, { roughness }))).get(color + roughness);
const blends = new Map();
const blend = (a, b, k) => blends.get(a + b + k) || blends.set(a + b + k, `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`).get(a + b + k);

const UP = new THREE.Vector3(0, 1, 0);
const SIDE = new THREE.Vector3(1, 0, 0);
const WHITE = () => tone('#f8f5ef', 0.35);
const DARK = () => tone('#120d0b', 0.35);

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

/**
 * A hand with four fingers and a thumb. dir: the way the fingers point. grip: 0 hangs open, 1 holds something.
 * side: which hand it is, so the thumb is on the right side of it.
 */
export function hand(builder, skin, [x, y, z], side = 1, dir = [0, -1, 0], grip = 0.35) {
    const along = new THREE.Vector3(...dir).normalize();
    const across = new THREE.Vector3().crossVectors(along, SIDE);
    if (across.lengthSq() < 0.05) across.set(0, 0, 1);
    across.normalize();
    const basis = new THREE.Matrix4().makeBasis(across, along, new THREE.Vector3().crossVectors(across, along));
    const put = (geometry) => builder.add(geometry.applyMatrix4(basis), skin, { x, y, z });
    /* One joint of a finger, from a point, bent by an angle towards the palm. */
    const joint = (a, b, c, length, r, bend, lean = 0) => {
        const g = new THREE.CapsuleGeometry(r, length, 2, 6);
        g.translate(0, length / 2, 0);
        g.rotateX(-side * bend);
        g.rotateZ(lean);
        g.translate(a, b, c);
        put(g);
        return [a - Math.sin(lean) * length, b + Math.cos(bend) * length, c - side * Math.sin(bend) * length];
    };
    put(squash(0.043, 1, 1.08, 0.56, 14));
    [-1.5, -0.5, 0.5, 1.5].forEach((n) => {
        const long = n === -1.5 ? 0.024 : 0.031;
        const knuckle = joint(n * 0.0185, 0.034 - Math.abs(n) * 0.003, 0, long, 0.0115, grip * 0.95);
        joint(...knuckle, long * 0.9, 0.0105, grip * 2.1);
    });
    const thumb = joint(0.03, -0.004, -side * 0.008, 0.03, 0.013, 0.35 + grip * 0.5, -0.75);
    joint(...thumb, 0.022, 0.0115, 0.5 + grip * 0.9, -0.3);
}

/* ---- Heads ---- the skull and the jaw are one smooth surface, and hair and beards are grown out of it: at every
   direction from the middle of the head a small function says how thick the hair is there, and which colour. */
const clamp = (v, lo = 0, hi = 1) => Math.min(Math.max(v, lo), hi);
const step = (from, to, v) => { const k = clamp((v - from) / (to - from)); return k * k * (3 - 2 * k); };
const reachOf = (d, [cx, cy, cz], [rx, ry, rz]) => {
    const [dx, dy, dz] = [d.x / rx, d.y / ry, d.z / rz];
    const [ox, oy, oz] = [cx / rx, cy / ry, cz / rz];
    const a = dx * dx + dy * dy + dz * dz;
    const b = dx * ox + dy * oy + dz * oz;
    const inside = b * b - a * (ox * ox + oy * oy + oz * oz - 1);
    return inside < 0 ? 0 : (b + Math.sqrt(inside)) / a;
};
const surface = (d) => {
    const skull = reachOf(d, [0, 0, 0], [0.162, 0.183, 0.165]);
    const jaw = reachOf(d, [0, -0.09, 0.045], [0.108, 0.08, 0.1]);
    const blend = 0.02;
    const h = Math.max(blend - Math.abs(skull - jaw), 0) / blend;
    return Math.max(skull, jaw) + h * h * blend * 0.25;
};
/* A line round the head: [[degrees from the front, height], ...]. Height 1 is the crown, 0 the ears, -1 straight down. */
const lineAt = (points, degrees) => {
    const next = points.findIndex(([at]) => at >= degrees);
    const i = next < 0 ? points.length - 1 : Math.max(next, 1); // past the last point: straight behind the head
    const [[a, ya], [b, yb]] = [points[i - 1], points[i]];
    return ya + (yb - ya) * clamp((degrees - a) / (b - a));
};

/* How far a point is above that line, straight across it, so a steep piece has as soft an edge as a level one. */
const above = (points, degrees, y) => {
    const slope = ((lineAt(points, degrees + 1.5) - lineAt(points, Math.max(degrees - 1.5, 0))) / 3) * 57.3;
    return (y - lineAt(points, degrees)) / Math.hypot(1, slope / Math.max(Math.sqrt(1 - y * y), 0.3));
};

/* grow(height, degrees from the front, direction) returns [thickness, colour]; below zero there is no hair. */
function shell(grow, wide = 60, tall = 36) {
    const g = new THREE.SphereGeometry(1, wide, tall, -Math.PI / 2); // its seam at the back
    const p = g.attributes.position;
    const tint = new Float32Array(p.count * 3);
    const bald = [];
    const d = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
        d.fromBufferAttribute(p, i).normalize();
        const [thick, color] = grow(d.y, Math.abs(Math.atan2(d.x, d.z)) * (180 / Math.PI), d);
        const r = surface(d) + thick;
        p.setXYZ(i, d.x * r, d.y * r, d.z * r);
        tint.set([color.r, color.g, color.b], i * 3);
        bald.push(thick < -0.004);
    }
    const kept = [];
    const index = g.index.array;
    for (let i = 0; i < index.length; i += 3) if (!(bald[index[i]] && bald[index[i + 1]] && bald[index[i + 2]])) kept.push(index[i], index[i + 1], index[i + 2]);
    g.setIndex(kept);
    g.setAttribute('color', new THREE.BufferAttribute(tint, 3));
    g.computeVertexNormals();
    return g;
}

const MENS = [[0, 0.56], [30, 0.55], [50, 0.5], [62, 0.36], [69, 0.02], [75, -0.2], [82, -0.12], [90, 0.24], [104, 0.2], [118, -0.2], [146, -0.46], [180, -0.5]];
const WOMENS = [[0, 0.6], [34, 0.55], [56, 0.42], [70, 0.16], [80, 0.05], [90, 0.24], [104, 0.18], [120, -0.24], [148, -0.44], [180, -0.48]];
const LONG = [[0, 0.62], [26, 0.56], [44, 0.4], [56, 0.12], [64, -0.3], [74, -0.7], [180, -0.8]];

function hairdo(b, style, color, skin) {
    const h = tone(color, 0.8);
    const dark = new THREE.Color(color);
    const light = new THREE.Color(blend(color, '#d9a06c', 0.24));
    const bare = new THREE.Color(blend(skin, color, 0.42));
    const mix = (k) => dark.clone().lerp(light, clamp(k));
    const grown = (line, y, deg, soft = 0.055) => step(-soft, soft, above(line, deg, y));
    const add = (grow) => b.add(shell(grow), h);

    if (style === 'fade') {
        /* Shaved close at the sides, growing darker upwards; long on top, combed back from a high front. */
        add((y, deg, d) => {
            const on = grown(MENS, y, deg, 0.045);
            const top = step(0.5, 0.72, y + 0.05 * Math.cos(d.x * 5));
            const strand = Math.sin(d.x * 62 + d.z * 5);
            const front = step(-0.35, 0.75, d.z);
            const long = 0.0035 + step(0, 0.5, y) * 0.005 + top * (0.026 + front * 0.03 + strand * 0.0036);
            return [-0.009 + on * (0.009 + long), top > 0.12 ? mix(top * (0.24 + strand * 0.3)) : bare.clone().lerp(dark, step(-0.32, 0.46, y))];
        });
    } else if (style === 'long') {
        /* Parted at the side, falling to the shoulders. */
        add((y, deg, d) => {
            const part = Math.exp(-(((d.x - 0.2) / 0.05) ** 2)) * step(-0.2, 0.2, d.z);
            const strand = Math.sin(Math.atan2(d.x - 0.2, d.z + 0.1) * 24 + y * 3);
            return [-0.009 + grown(LONG, y, deg, 0.05) * (0.031 + strand * 0.0028 - part * 0.014), mix(0.2 + strand * 0.26 - part * 0.3)];
        });
        const fall = new THREE.SphereGeometry(1, 60, 26);
        const p = fall.attributes.position;
        const tint = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) {
            const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
            const a = Math.atan2(x, z);
            const strand = Math.sin(a * 21 + Math.sin(y * 4) * 0.8);
            const down = clamp(0.5 - y / 2);
            const q = Math.min(Math.sqrt(Math.max(1 - y * y, 0)) * (y > 0 ? 1 : 1.9), 1) * (1 + strand * 0.028) * (0.94 + down * 0.16);
            const s = Math.hypot(x, z) || 1;
            p.setXYZ(i, (x / s) * q * 0.186, -0.118 + y * 0.25 + strand * 0.008 * down, -0.052 + (z / s) * q * (z > 0 ? 0.088 : 0.13) - down * 0.018);
            const c = mix(0.18 + strand * 0.26 + down * 0.16);
            tint.set([c.r, c.g, c.b], i * 3);
        }
        fall.setAttribute('color', new THREE.BufferAttribute(tint, 3));
        fall.computeVertexNormals();
        b.add(fall, h);
    } else if (style === 'bun') {
        /* Everything combed towards the bun at the back of the crown. */
        const knot = new THREE.Vector3(0, 0.74, -0.67);
        const [u, v] = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0.67, 0.74)];
        add((y, deg, d) => {
            const strand = Math.sin(Math.atan2(d.dot(u), d.dot(v)) * 25) * step(1, 0.86, d.dot(knot));
            return [-0.009 + grown(WOMENS, y, deg, 0.045) * (0.0225 + strand * 0.0024), mix(0.2 + strand * 0.28)];
        });
        const bun = new THREE.SphereGeometry(0.074, 30, 20);
        const p = bun.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
            const k = 1 + 0.045 * Math.sin(Math.atan2(x, z) * 5 + y * 75);
            p.setXYZ(i, x * k * 1.04, y * k * 0.9, z * k * 1.04);
        }
        bun.computeVertexNormals();
        b.add(bun, tone(blend(color, '#d9a06c', 0.08), 0.8), { y: 0.187, z: -0.138, rx: -0.7 });
        b.add(new THREE.TorusGeometry(0.046, 0.0125, 8, 22), tone('#c63d32', 0.6), { y: 0.151, z: -0.112, rx: Math.PI / 2 - 0.72 });
    } else {
        /* A short crop: tufts lying forward, uneven over the forehead, tight round the ears. */
        add((y, deg, d) => {
            const on = step(-0.045, 0.045, above(MENS, deg, y) - (deg < 60 ? 0.05 * Math.sin(d.x * 34) + 0.03 : 0));
            const top = step(0.28, 0.62, y);
            const tuft = Math.sin(d.x * 27 + Math.sin(d.z * 11) * 1.5) * 0.6 + Math.sin(d.z * 21 + d.x * 9) * 0.5;
            return [-0.009 + on * (0.0125 + step(-0.3, 0.3, y) * 0.007 + top * (0.017 + tuft * 0.0072)), top > 0.05 ? mix(0.12 + top * tuft * 0.3) : bare.clone().lerp(dark, step(-0.42, 0.12, y))];
        });
    }
}

const BEARD = [[0, -0.32], [15, -0.32], [25, -0.37], [42, -0.47], [57, -0.36], [67, -0.1], [74, 0.02], [81, -0.08], [90, -0.42], [106, -0.72], [180, -0.9]];

/* What a face says: how much higher the brows are at their inner end, and how far the corners of the mouth go up. */
const MOODS = { content: [0, 0.0145], cross: [-0.0105, -0.011], sorry: [0.0095, -0.009] };

/** A head with a face. Built around its own centre, so it can turn and nod. */
export function head({ skin, hair = '#2b1d16', style = 'short', beard = false, eyes = '#5a3a22', mood = 'content' }) {
    const [brows, corners] = MOODS[mood];
    const b = new Builder();
    const s = tone(skin, 0.62);
    const h = tone(hair, 0.85);
    const lip = tone(blend(skin, '#7c2622', 0.62), 0.6);
    const inner = tone(blend(skin, '#6e2a1c', 0.28), 0.8);
    const flesh = new THREE.Color(skin);
    const warm = new THREE.Color(blend(skin, '#d9573f', 0.2));
    /* The head itself, a little warmer over the cheeks */
    b.add(shell((y, deg) => [0, flesh.clone().lerp(warm, Math.exp(-(((deg - 38) / 15) ** 2) - ((y + 0.26) / 0.17) ** 2))], 34, 24), s);
    [-1, 1].forEach((side) => {
        /* Ear */
        if (style !== 'long') { // long hair covers it
            b.add(squash(0.038, 0.5, 1, 0.75, 12), s, { x: side * 0.163, y: -0.005, z: -0.005 });
            b.add(squash(0.022, 0.4, 1, 0.7, 10), inner, { x: side * 0.177, y: -0.003, z: 0.002 });
        }
        /* Eye: white, iris, pupil, a point of light, and the lid over it */
        const x = side * 0.058;
        b.add(squash(0.0265, 1.12, 0.92, 0.5, 12), WHITE(), { x, y: 0.01, z: 0.1475 });
        b.add(squash(0.016, 1, 1, 0.42, 12), tone(eyes, 0.35), { x: x - side * 0.003, y: 0.01, z: 0.158 });
        b.add(squash(0.0095, 1, 1, 0.42, 10), DARK(), { x: x - side * 0.003, y: 0.01, z: 0.1622 });
        b.ball(0.0037, WHITE(), { x: x + 0.003, y: 0.0165, z: 0.166 }, 6);
        const lid = new THREE.SphereGeometry(0.028, 14, 4, 0, Math.PI * 2, 0, Math.PI * 0.34);
        lid.scale(1.13, 0.96, 0.6);
        b.add(lid, s, { x, y: 0.0105, z: 0.1468, rx: 0.16 });
        /* Brow: an arch, thinner at its outer end */
        const brow = wire([[0.03, 0.0485, 0.1625], [0.046, 0.0565, 0.1605], [0.066, 0.0585, 0.1525], [0.09, 0.0505, 0.1385]].map(([bx, by, bz]) => [side * bx, by + brows * (1.4 - bx / 0.043), bz]), style === 'long' || style === 'bun' ? 0.0046 : 0.0068, 10, 7);
        b.add(brow, h);
    });
    if (style === 'long' || style === 'bun') [-1, 1].forEach((side) => b.add(wire([[0.03, 0.021, 0.161], [0.046, 0.0315, 0.1615], [0.066, 0.031, 0.157], [0.091, 0.0195, 0.1445]].map(([x, y, z]) => [side * x, y, z]), 0.0031, 10, 6), DARK()));
    /* Nose */
    b.add(squash(0.0145, 0.85, 2, 0.9, 12), s, { y: -0.008, z: 0.1575, rx: -0.16 });
    b.add(squash(0.0215, 0.94, 0.84, 1, 14), s, { y: -0.034, z: 0.1655 });
    [-1, 1].forEach((side) => b.add(squash(0.0115, 1, 0.8, 0.9, 10), s, { x: side * 0.0165, y: -0.0375, z: 0.157 }));
    /* The mouth: usually a small smile */
    const [middle, bend] = [mood === 'content' ? -0.081 : -0.07, (x) => corners * (x / 0.037) ** 2];
    b.add(wire([[-0.037, 0.1465], [-0.019, 0.1535], [0, 0.1555], [0.019, 0.1535], [0.037, 0.1465]].map(([x, z]) => [x, middle + bend(x), z]), 0.0042, 14, 6), lip);
    hairdo(b, style, hair, skin);
    if (beard) {
        const dark = new THREE.Color(hair);
        const light = new THREE.Color(blend(hair, '#d9a06c', 0.16));
        b.add(shell((y, deg, d) => {
            const mouth = 1 - step(0.72, 1.12, Math.hypot(deg / 19, (y + 0.47) / 0.092));
            const on = step(-0.05, 0.05, -above(BEARD, deg, y)) * (1 - mouth);
            const curl = Math.sin(d.x * 55 + d.y * 20) * Math.sin(d.y * 48 - d.z * 14);
            return [-0.008 + on * (0.0185 + step(-0.4, -0.85, y) * 0.012 + curl * 0.0022), dark.clone().lerp(light, 0.3 + curl * 0.5)];
        }), h);
        [-1, 1].forEach((side) => b.add(rough(squash(0.026, 1.25, 0.42, 0.55, 14), 0.0007, 90), h, { x: side * 0.0225, y: -0.0585, z: 0.155, rz: -side * 0.26, ry: side * 0.22 }));
    }
    const g = group({});
    b.build(g);
    g.scale.setScalar(1.12);
    return g;
}

/* One arm, from the shoulder to the fingers: a sleeve down to the elbow, or a hoodie's down to the wrist. */
function limb(b, { s, top, seam, wear, grip }, [from, mid, to], side) {
    const along = (a, z, k) => [0, 1, 2].map((n) => a[n] + (z[n] - a[n]) * k);
    if (wear === 'hoodie') {
        const cuff = along(mid, to, 0.86);
        bone(b, top, from, mid, 0.08, 0.066);
        bone(b, top, mid, cuff, 0.066, 0.05);
        bone(b, seam, along(mid, to, 0.8), cuff, 0.052, 0.05);
    } else {
        const sleeve = along(from, mid, 0.82);
        bone(b, top, from, sleeve, 0.078, 0.064);
        bone(b, seam, along(from, mid, 0.77), sleeve, 0.0665, 0.0655);
        bone(b, s, sleeve, mid, 0.05, 0.047);
        bone(b, s, mid, to, 0.047, 0.033);
    }
    hand(b, s, to, side, [0, 1, 2].map((n) => to[n] - mid[n]), grip);
}

/** Two arms, each turning at its own shoulder. With several pairs, one person can be caught in several moments. */
export function pairOfArms({ skin, shirt, wear = 'tee', grip = 0.35 }, arms) {
    const look = { s: tone(skin, 0.62), top: tone(shirt), seam: tone(blend(shirt, '#101018', 0.24)), wear, grip };
    return arms.map(([from, mid, to], i) => {
        const [ox, oy] = [from[0] * 0.88, from[1] - 0.02];
        const b = new Builder();
        limb(b, look, [[0, 0, from[2]], [mid[0] - ox, mid[1] - oy, mid[2]], [to[0] - ox, to[1] - oy, to[2]]], i ? 1 : -1);
        const pivot = group({ x: ox, y: oy });
        b.build(pivot);
        return pivot;
    });
}

/** A barber's apron, over whatever the person is wearing. */
export function putApron(b, color, { hipY = 0.96, tall = 0.6 } = {}) {
    const front = tone(color, 0.6);
    b.box(0.3, tall * 0.5, 0.03, front, { y: hipY + tall * 0.55, z: 0.162 }, 0.014);
    b.box(0.37, 0.5, 0.03, front, { y: hipY - 0.12, z: 0.165 }, 0.014);
    [-1, 1].forEach((side) => b.box(0.028, tall * 0.34, 0.02, front, { x: side * 0.11, y: hipY + tall * 0.9, z: 0.145, rz: side * 0.12, rx: -0.14 }));
    b.box(0.39, 0.026, 0.034, tone('#d0a54e', 0.4), { y: hipY + 0.05, z: 0.165 }, 0.006);
    /* Pockets with the tools of the trade sticking out */
    b.box(0.14, 0.12, 0.016, tone(blend(color, '#ffffff', 0.13), 0.6), { x: -0.068, y: hipY + tall * 0.6, z: 0.184 }, 0.006);
    b.box(0.28, 0.17, 0.016, tone(blend(color, '#ffffff', 0.13), 0.6), { y: hipY - 0.13, z: 0.186 }, 0.006);
    comb(b, { x: -0.105, y: hipY + tall * 0.6 + 0.07, z: 0.18, rz: Math.PI / 2 }, { color: tone('#c63d32', 0.35), long: 0.15 });
    scissors(b, { x: -0.052, y: hipY + tall * 0.6 + 0.02, z: 0.182, rz: Math.PI }, 0.13);
}

/* A body from the hips up: [how wide, how far up]. */
const TRUNK = [[0.17, 0], [0.165, 0.2], [0.185, 0.5], [0.232, 0.76], [0.25, 0.9], [0.21, 1.0]];
/** A piece of clothing round it, `out` further than the shirt, from one height to another. */
export function trunk(tall, out, from, to) {
    const wide = (y) => { const i = Math.max(TRUNK.findIndex(([, at]) => at >= y), 1); const [[a, ya], [b, yb]] = [TRUNK[i - 1], TRUNK[i]]; return a + (b - a) * ((y - ya) / (yb - ya)); };
    const heights = [from, ...TRUNK.map(([, y]) => y).filter((y) => y > from && y < to), to];
    const g = lathe([[wide(from) - 0.01, from * tall], ...heights.map((y) => [wide(y) + out, y * tall]), [wide(to) - 0.03, to * tall + 0.008]], 28);
    g.scale(1.06, 1, 0.68);
    return g;
}

/**
 * A whole person facing +z. arms and legs are [joint, middle, end] points for each side.
 * Legs can be returned as separate pivots, so the people on the pavement can walk.
 * loose does the same for the arms: both turn together at the shoulders, to lift a phone.
 * swing gives each arm a pivot of its own, to go with the legs.
 * wear: tee, shirt (collar and buttons) or hoodie. grip: how far the hands are closed. towel: over a barber's shoulder.
 */
export function person({ skin, shirt, trousers = '#35496e', shoes = '#17191f', hair, style, beard, eyes,
    hipY = 0.96, shoulderY = 1.56, headY = 1.88, arms, legs, apron, mood, wear = 'tee', walking = false, loose = false, swing = false, grip = 0.35, towel, bag }) {
    const root = group({});
    const b = new Builder();
    const s = tone(skin, 0.62);
    const top = tone(shirt);
    const seam = tone(blend(shirt, '#101018', 0.24));
    const bottom = tone(trousers, 0.85);
    const tall = shoulderY - hipY;

    const profile = [[0.001, -0.02], ...TRUNK, [0.1, 1.08], [0.001, 1.1]];
    const torso = lathe(profile.map(([x, y]) => [x, y * tall]), 28);
    torso.scale(1.06, 1, 0.68);
    b.add(torso, top, { y: hipY });
    b.add(squash(0.175, 1.04, 0.62, 0.72), bottom, { y: hipY });
    const belt = cylGeo(0.176, 0.176, 0.045, 24).clone();
    belt.scale(1.03, 1, 0.76);
    b.add(belt, tone('#2a1d17', 0.5), { y: hipY + 0.055 });
    b.box(0.05, 0.04, 0.012, tone('#d0a54e', 0.35), { y: hipY + 0.055, z: 0.134 }, 0.005);
    b.cyl(0.062, 0.074, headY - shoulderY - 0.06, s, { y: (headY + shoulderY) / 2 - 0.05 }, 16);
    const neckY = shoulderY + 0.062;
    if (wear === 'shirt') {
        /* An open collar, the button strip and a pocket */
        [-1, 1].forEach((side) => {
            b.box(0.085, 0.05, 0.016, top, { x: side * 0.05, y: neckY + 0.012, z: 0.088, rx: -0.5, ry: side * 0.5, rz: side * 0.62 }, 0.006);
            b.add(new THREE.TorusGeometry(0.084, 0.017, 8, 14, Math.PI * 0.62), top, { x: 0, y: neckY + 0.014, z: -0.004, rx: Math.PI / 2 - 0.1, rz: side > 0 ? -Math.PI * 0.62 : Math.PI });
        });
        if (!apron) {
            b.box(0.034, tall * 0.8, 0.008, seam, { y: hipY + tall * 0.5, z: 0.137, rx: 0.06 }, 0.003);
            [0.24, 0.42, 0.6, 0.78].forEach((k) => b.cyl(0.008, 0.008, 0.006, WHITE(), { y: hipY + tall * k, z: 0.132 + k * 0.034, rx: Math.PI / 2 }, 10));
        }
    } else if (wear === 'hoodie') {
        b.add(new THREE.TorusGeometry(0.098, 0.036, 10, 24), top, { y: neckY + 0.006, z: -0.018, rx: Math.PI / 2 - 0.22 });
        b.add(squash(0.12, 1.05, 0.85, 0.5, 18), top, { y: neckY - 0.045, z: -0.125 });
        b.box(0.22, 0.13, 0.02, seam, { y: hipY + tall * 0.33, z: 0.125, rx: -0.04 }, 0.01);
        [-0.03, 0.03].forEach((x) => b.box(0.008, 0.13, 0.008, WHITE(), { x, y: neckY - 0.1, z: 0.142, rx: -0.24 }, 0.003));
    } else {
        b.add(new THREE.TorusGeometry(0.08, 0.014, 8, 26), seam, { y: neckY, z: 0.002, rx: Math.PI / 2 - 0.14 });
    }
    if (apron) putApron(b, apron, { hipY, tall });
    if (towel) {
        const cloth = tone(towel, 0.85);
        const stripe = tone('#fbf6ea', 0.85);
        const x = 0.17;
        b.box(0.13, 0.036, 0.2, cloth, { x, y: shoulderY + 0.024, z: 0.005, rz: -0.2 }, 0.016);
        [[1, 0.128, 0.34], [-1, -0.13, 0.28]].forEach(([, z, long]) => {
            b.box(0.13, long, 0.024, cloth, { x: x + 0.005, y: shoulderY + 0.02 - long / 2, z, rx: z > 0 ? 0.08 : -0.08 }, 0.01);
            [0.8, 0.88].forEach((k) => b.box(0.132, 0.012, 0.027, stripe, { x: x + 0.005, y: shoulderY + 0.02 - long * k, z: z + (z > 0 ? -1 : 1) * (0.5 - k) * -0.03, rx: z > 0 ? 0.08 : -0.08 }, 0.004));
        });
    }
    if (bag) {
        const leather = tone(bag, 0.6);
        b.box(0.1, 0.24, 0.3, leather, { x: 0.27, y: hipY + 0.02, z: -0.03 }, 0.03);
        b.box(0.106, 0.1, 0.31, tone(blend(bag, '#101018', 0.25), 0.6), { x: 0.27, y: hipY + 0.1, z: -0.03 }, 0.02);
        b.box(0.014, 0.03, 0.04, tone('#d0a54e', 0.35), { x: 0.326, y: hipY + 0.05, z: -0.03 }, 0.004);
        /* The strap, across the body and over the other shoulder */
        const strap = [[0.26, 0.2, 0.09], [0.2, 0.4, 0.125], [0.03, 0.74, 0.165], [-0.12, 0.98, 0.12]];
        b.add(wire([...strap, [-0.155, 1.1, 0], ...strap.map(([x, k, z]) => [x, k, -z]).reverse()].map(([x, k, z]) => [x, hipY + k * tall, z]), 0.0125, 48, 7), leather);
    }

    const pivotY = shoulderY - 0.05;
    const reach = loose ? new Builder() : b;
    const armPivots = [];
    if (swing) pairOfArms({ skin, shirt, wear, grip }, arms).forEach((pivot) => { root.add(pivot); armPivots.push(pivot); });
    else arms?.forEach(([from, mid, to], i) => {
        const points = [[from[0] * 0.88, from[1] - 0.02, from[2]], mid, to].map(([x, y, z]) => [x, y - (loose ? pivotY : 0), z]);
        limb(reach, { s, top, seam, wear, grip }, points, i ? 1 : -1);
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
        bone(own, bottom, off(from), off(mid), 0.1, 0.078);
        bone(own, bottom, off(mid), off(to), 0.078, 0.062);
        const [x, y, z] = off(to);
        own.cyl(0.066, 0.07, 0.03, tone(blend(trousers, '#ffffff', 0.12), 0.85), { x, y: y + 0.005, z }, 16);
        /* A shoe: heel, rounded toe, white sole and laces */
        const leather = tone(shoes, 0.35);
        own.box(0.118, 0.095, 0.16, leather, { x, y: y - 0.045, z: z - 0.005 }, 0.045);
        own.add(squash(0.066, 0.94, 0.62, 1.35, 14), leather, { x, y: y - 0.062, z: z + 0.1 });
        own.box(0.13, 0.026, 0.282, tone('#e9e3d6', 0.8), { x, y: y - 0.092, z: z + 0.047 }, 0.012);
        [0.052, 0.076, 0.1].forEach((d, n) => own.box(0.066, 0.008, 0.011, tone('#e9e3d6', 0.8), { x, y: y - 0.017 - n * 0.0065, z: z + d, rx: 0.35 }, 0.003));
        if (!walking) return null;
        const pivot = group({ x: from[0], y: from[1], z: from[2] });
        own.build(pivot);
        root.add(pivot);
        return pivot;
    });

    b.build(root);
    const face = group({ y: headY, z: 0.01 }, head({ skin, hair, style, beard, eyes, mood }));
    root.add(face);
    /* The same person at another moment, with a new mood or a new haircut. `as` says what differs, the first time. */
    const moments = new Map([['', face.children[0]]]);
    const change = (name, as) => {
        if (as) {
            moments.set(name, head({ skin, hair, style, beard, eyes, mood, ...as }));
            face.add(moments.get(name));
        }
        moments.forEach((one, at) => { one.visible = at === name; });
    };
    return { root, head: face, change, legs: pivots, shoulders, arms: armPivots };
}

export const standingLegs = (spread = 0.11, hipY = 0.96) => [-1, 1].map((side) => [[side * 0.1, hipY, 0], [side * spread, hipY * 0.52, 0.015], [side * spread, 0.14, 0]]);
