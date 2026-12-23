// The small things of a barbershop: what stands on the shelves and what a barber holds.
// Each is built standing on its own foot with its front to +z, and set down with `at`.
import { THREE, Builder, PALETTE as P, mat, painted, mesh, group, lathe, plate, wire, taper, squash, boxGeo } from './kit.js';
import { flat, wrap, labelMat, shapeOf } from './labels.js';

const noCast = { cast: false };
const paint = (color, roughness = 0.6) => painted(mat(color, { roughness }));
export const SHADES = {
    cream: paint('#f1e6d2'), amber: paint('#a9581f', 0.35), green: paint('#2f7a4f', 0.35), sea: paint('#2c7fb8', 0.35), gold: paint('#d9a13b', 0.35),
    wine: paint('#7d2430', 0.35), steel: paint('#c9d1d8', 0.35), grey: paint('#8b94a3'), slate: paint('#46587c'), bristle: paint('#efe3c8', 0.85), coffee: paint('#4a2a18', 0.35),
    sprout: paint('#58966a', 0.85), bill: paint('#7fa56b', 0.85), rubber: paint('#23262d', 0.85),
};
const S = SHADES;
/* The blue bath every barber keeps combs in, and the jar round it. */
const bath = mat('#1f8fe8', { transparent: true, opacity: 0.72, roughness: 0.15, emissive: '#0a4f96', emissiveIntensity: 0.35, depthWrite: false });
const jarGlass = mat('#dcefff', { transparent: true, opacity: 0.26, roughness: 0.05, metalness: 0.2, depthWrite: false });

/* ---- On the shelves ---- */

export function tin(b, at, { color = P.navy, lid = P.brass, label = 'pomade', r = 0.085 } = {}) {
    b.within(at, () => {
        b.cyl(r, r, 0.085, color, { y: 0.043 }, 22);
        b.cyl(r * 1.05, r * 1.05, 0.036, lid, { y: 0.102 }, 22);
        b.cyl(r * 0.9, r * 1.05, 0.01, lid, { y: 0.125 }, 22);
        b.add(wrap(label, r + 0.002, 0.07), labelMat, { y: 0.043 }, noCast);
    });
}

export function pump(b, at, { color = S.sea, label = 'shampoo' } = {}) {
    b.within(at, () => {
        b.add(lathe([[0.001, 0], [0.058, 0], [0.062, 0.01], [0.062, 0.17], [0.054, 0.195], [0.026, 0.208], [0.026, 0.225], [0.001, 0.226]], 20), color);
        b.cyl(0.008, 0.008, 0.05, P.white, { y: 0.245 }, 8);
        b.box(0.042, 0.018, 0.05, P.white, { y: 0.272, z: 0.004 }, 0.007);
        b.box(0.014, 0.013, 0.06, P.white, { y: 0.27, z: 0.045, rx: 0.2 }, 0.005);
        b.add(wrap(label, 0.0635, 0.115), labelMat, { y: 0.095 }, noCast);
    });
}

export function sprayer(b, at, { color = S.steel } = {}) {
    b.within(at, () => {
        b.add(lathe([[0.001, 0], [0.056, 0], [0.06, 0.012], [0.057, 0.11], [0.03, 0.165], [0.021, 0.18], [0.021, 0.195]], 18), color);
        b.cyl(0.026, 0.026, 0.028, P.black, { y: 0.205 }, 14);
        b.box(0.036, 0.042, 0.1, P.black, { y: 0.236, z: 0.012 }, 0.012);
        b.cyl(0.011, 0.014, 0.026, P.red, { y: 0.24, z: 0.072, rx: Math.PI / 2 }, 10);
        b.box(0.016, 0.066, 0.012, P.red, { y: 0.19, z: 0.05, rx: -0.42 }, 0.005);
    });
}

export function can(b, at, { color = P.red, cap = P.white, label = 'foam' } = {}) {
    b.within(at, () => {
        b.cyl(0.048, 0.048, 0.19, color, { y: 0.098 }, 20);
        b.cyl(0.05, 0.05, 0.008, P.chrome, { y: 0.005 }, 20);
        b.cyl(0.034, 0.05, 0.022, P.chrome, { y: 0.203 }, 20);
        b.cyl(0.03, 0.034, 0.05, cap, { y: 0.237 }, 16);
        b.add(wrap(label, 0.0495, 0.12), labelMat, { y: 0.1 }, noCast);
    });
}

export function bottle(b, at, { color = S.amber, cap = P.black, label = 'tonic', tall = 1 } = {}) {
    b.within(at, () => {
        b.add(lathe([[0.001, 0], [0.05, 0], [0.055, 0.008], [0.055, 0.125 * tall], [0.046, 0.15 * tall], [0.021, 0.17 * tall], [0.019, 0.205 * tall]], 18), color);
        b.cyl(0.023, 0.025, 0.036, cap, { y: 0.215 * tall }, 14);
        b.add(wrap(label, 0.0565, 0.088), labelMat, { y: 0.066 * tall }, noCast);
    });
}

/** A row of different things for sale or for use, from x0 to x1 along a shelf facing +z. */
export function shelfRow(b, at, wide, count, seed = 0) {
    const kinds = [
        (o) => tin(b, o, { color: P.navy, lid: P.brass, label: 'pomade' }),
        (o) => bottle(b, o, { color: S.green, cap: P.black, label: 'tonic' }),
        (o) => can(b, o, { color: P.red, label: 'foam' }),
        (o) => pump(b, o, { color: S.sea }),
        (o) => bottle(b, o, { color: S.amber, cap: S.cream, label: 'oil', tall: 0.9 }),
        (o) => tin(b, o, { color: P.red, lid: P.black, label: 'clay' }),
        (o) => can(b, o, { color: P.white, cap: P.navy, label: 'talc' }),
    ];
    b.within(at, () => {
        for (let i = 0; i < count; i++) {
            const x = -wide / 2 + (i * wide) / Math.max(count - 1, 1);
            const kind = kinds[(i + seed) % kinds.length];
            kind({ x, ry: ((i * 37 + seed * 11) % 7 - 3) * 0.035 });
            /* A shop keeps two of the small ones, one on the other. */
            if ((i + seed) % 7 === 0 || (i + seed) % 7 === 5) kind({ x: x + 0.004, y: 0.128, ry: 0.12 });
        }
    });
}

export function priceTag(b, at, name) {
    b.within(at, () => {
        b.box(0.115, 0.062, 0.006, P.white, {}, 0.002, noCast);
        b.add(flat(name, 0.052, 0.104), labelMat, { z: 0.0045 }, noCast);
    });
}

/* ---- At a barber's station ---- */

export function comb(b, at, { color = P.black, long = 0.19 } = {}) {
    b.within(at, () => {
        b.box(long, 0.014, 0.009, color, { y: 0.026 }, 0.004);
        [-1, 1].forEach((side) => b.box(0.008, 0.032, 0.009, color, { x: side * (long / 2 - 0.004), y: 0.014 }, 0.003));
        const teeth = Math.round(long / 0.0095);
        for (let i = 1; i < teeth; i++) b.box(i < teeth / 2 ? 0.0045 : 0.003, 0.026, 0.005, color, { x: -long / 2 + (i * long) / teeth, y: 0.009 }, 0, noCast);
    });
}

export function disinfectant(b, at) {
    b.within(at, () => {
        [[-0.014, 0.1, P.black], [0.016, -0.12, P.red]].forEach(([x, tilt, color]) => {
            b.box(0.026, 0.2, 0.007, color, { x, y: 0.125, z: x * 0.6, rz: tilt }, 0.003);
            for (let i = 0; i < 9; i++) b.box(0.012, 0.005, 0.005, color, { x: x + 0.016 - tilt * (0.075 + i * 0.015), y: 0.135 + i * 0.011, z: x * 0.6, rz: tilt }, 0, noCast);
        });
        b.cyl(0.052, 0.052, 0.12, bath, { y: 0.072 }, 22, noCast);
        b.cyl(0.058, 0.058, 0.17, jarGlass, { y: 0.09 }, 22, noCast);
        b.cyl(0.064, 0.068, 0.02, P.chrome, { y: 0.01 }, 22);
        b.add(new THREE.TorusGeometry(0.058, 0.006, 6, 24), P.chrome, { y: 0.176, rx: Math.PI / 2 });
    });
}

/** Hair clippers standing upright, blade to the top. */
export function clippers(b, at, { body = S.gold, cord = true } = {}) {
    b.within(at, () => {
        b.add(taper(boxGeo(0.052, 0.15, 0.044, 0.018), 1.12, 1), body, { y: 0.075 });
        b.box(0.034, 0.07, 0.012, P.black, { y: 0.06, z: 0.019 }, 0.005);
        b.box(0.014, 0.024, 0.01, P.red, { y: 0.085, z: 0.024 }, 0.004);
        b.add(taper(boxGeo(0.06, 0.034, 0.038, 0.006), 0.98, 0.5), P.chrome, { y: 0.165 });
        b.box(0.064, 0.008, 0.012, P.chrome, { y: 0.182, z: 0.004 });
        for (let i = 0; i < 9; i++) b.box(0.0038, 0.015, 0.009, P.chrome, { x: -0.028 + i * 0.007, y: 0.191, z: 0.004 }, 0, noCast);
        if (cord) b.add(wire([[0, 0.004, 0], [0, -0.02, 0], [0.03, -0.05, 0.02], [0.07, -0.11, 0]], 0.006, 12), P.black, {}, noCast);
    });
}

/** Open scissors lying flat in x-y, points up. */
export function scissors(b, at, open = 0.2) {
    b.within(at, () => {
        [-1, 1].forEach((side) => b.within({ rz: side * open, z: side * 0.003 }, () => {
            b.add(plate([[-0.0085, -0.02], [0.0085, -0.02], [0.007, 0.05], [0.0008, 0.13], [-0.0055, 0.05]], 0.005, 0.001), P.chrome);
            b.box(0.0095, 0.055, 0.006, P.chrome, { y: -0.044 }, 0.002);
            b.add(new THREE.TorusGeometry(0.021, 0.0058, 8, 18), P.black, { x: side * 0.008, y: -0.09 });
        }));
        b.cyl(0.0075, 0.0075, 0.014, P.brass, { rx: Math.PI / 2 }, 12);
    });
}

export function shavingBrush(b, at) {
    b.within(at, () => {
        b.add(lathe([[0.001, 0], [0.03, 0], [0.033, 0.01], [0.017, 0.035], [0.023, 0.06], [0.026, 0.07], [0.001, 0.07]], 16), S.wine);
        b.cyl(0.027, 0.027, 0.012, P.brass, { y: 0.074 }, 16);
        b.add(lathe([[0.022, 0.078], [0.03, 0.105], [0.036, 0.13], [0.028, 0.148], [0.001, 0.156]], 16), S.bristle);
    });
}

/** A mug. With foam it is a shaving mug, otherwise there is coffee in it. */
export function mug(b, at, { color = P.white, foam = false } = {}) {
    b.within(at, () => {
        b.add(lathe([[0.001, 0], [0.042, 0], [0.048, 0.008], [0.05, 0.1], [0.045, 0.1], [0.043, 0.082]], 20), color);
        b.add(new THREE.TorusGeometry(0.03, 0.0085, 8, 16, Math.PI), color, { x: 0.047, y: 0.052, rz: -Math.PI / 2 });
        b.cyl(0.044, 0.044, 0.006, foam ? P.white : S.coffee, { y: 0.084 }, 20, noCast);
        if (foam) [[0, 0.09, 0, 0.034], [0.016, 0.1, 0.008, 0.022], [-0.014, 0.102, -0.006, 0.02]].forEach(([x, y, z, r]) => b.ball(r, P.white, { x, y, z }, 10, noCast));
    });
}

/** A hair dryer, muzzle to +z, handle down. */
export function dryer(b, at, { color = P.red } = {}) {
    b.within(at, () => {
        b.cyl(0.052, 0.058, 0.13, color, { rx: Math.PI / 2 }, 20);
        b.add(squash(0.058, 1, 1, 0.55, 18), color, { z: -0.065 });
        b.cyl(0.038, 0.034, 0.01, P.black, { z: -0.094, rx: Math.PI / 2 }, 16);
        b.cyl(0.036, 0.05, 0.05, P.black, { z: 0.088, rx: Math.PI / 2 }, 20);
        b.box(0.074, 0.026, 0.05, P.black, { z: 0.13 }, 0.01);
        b.box(0.038, 0.14, 0.046, color, { y: -0.1, z: -0.018, rx: 0.16 }, 0.016);
        b.box(0.02, 0.04, 0.01, P.black, { y: -0.08, z: 0.014, rx: 0.16 }, 0.004);
    });
}

/** Folded towels, each with its hem stripe, and one rolled up on top. */
export function towels(b, at, trim) {
    b.within(at, () => {
        [0, 1, 2].forEach((i) => {
            b.box(0.27, 0.056, 0.22, i === 1 ? trim : P.white, { y: 0.03 + i * 0.058, ry: (i - 1) * 0.04 }, 0.026, noCast);
            [0.066, 0.08].forEach((x) => b.box(0.008, 0.058, 0.222, i === 1 ? P.white : trim, { x, y: 0.03 + i * 0.058, ry: (i - 1) * 0.04 }, 0.003, noCast));
        });
        b.cyl(0.042, 0.042, 0.22, P.white, { y: 0.215, rx: Math.PI / 2 }, 16, noCast);
        b.add(new THREE.TorusGeometry(0.022, 0.004, 6, 16, 5), S.grey, { y: 0.215, z: 0.111 }, noCast);
    });
}

/* ---- On the counter ---- */

export function tipJar(b, at) {
    b.within(at, () => {
        b.cyl(0.1, 0.09, 0.012, P.chrome, { y: 0.006 }, 24);
        for (let i = 0; i < 14; i++) {
            const a = i * 2.4;
            b.cyl(0.021, 0.021, 0.007, i % 3 ? P.brass : P.chrome, { x: Math.cos(a) * (0.02 + (i % 4) * 0.014), y: 0.02 + i * 0.0036, z: Math.sin(a) * (0.02 + (i % 4) * 0.014), rx: (i % 3 - 1) * 0.3, rz: (i % 2) * 0.25 }, 12, noCast);
        }
        [[-0.03, 0.01, 0.25, 0.3], [0.03, -0.02, -0.2, -0.5], [0.004, 0.03, 0.08, 1.2]].forEach(([x, z, tilt, turn]) => {
            b.box(0.08, 0.2, 0.004, S.bill, { x, y: 0.17, z, rz: tilt, ry: turn }, 0, noCast);
            [-1, 1].forEach((side) => b.within({ x, y: 0.17, z, rz: tilt, ry: turn }, () => b.add(flat('dollar', 0.076, 0.19), labelMat, { z: side * 0.0035, ry: side < 0 ? Math.PI : 0, rz: Math.PI / 2 }, noCast)));
        });
        b.cyl(0.105, 0.095, 0.22, jarGlass, { y: 0.12 }, 26, noCast);
        b.add(new THREE.TorusGeometry(0.105, 0.008, 8, 28), S.steel, { y: 0.23, rx: Math.PI / 2 }, noCast);
        b.add(wrap('tips', 0.104, 0.088), labelMat, { y: 0.115 }, noCast);
    });
}

/** The card reader, standing on its foot with its screen to the client. */
export function cardReader(b, at, screen) {
    b.within(at, () => {
        b.box(0.17, 0.02, 0.17, P.black, { y: 0.01 }, 0.008);
        b.box(0.05, 0.1, 0.04, P.black, { y: 0.06, z: -0.03 }, 0.012);
        b.within({ y: 0.15, rx: -0.62 }, () => {
            b.box(0.15, 0.27, 0.045, S.rubber, {}, 0.018);
            b.add(flat('pay', 0.108, 0.12), screen, { y: 0.058, z: 0.0235 }, noCast);
            for (let i = 0; i < 12; i++) b.box(0.03, 0.015, 0.01, i === 9 ? P.red : i === 10 ? S.gold : i === 11 ? S.green : P.white, { x: -0.041 + (i % 3) * 0.041, y: -0.022 - Math.floor(i / 3) * 0.024, z: 0.023 }, 0.003, noCast);
            /* Somebody's card in the slot */
            b.box(0.096, 0.08, 0.004, P.blue, { y: -0.158, z: 0.004 }, 0.002, noCast);
            b.box(0.02, 0.015, 0.002, P.brass, { x: -0.022, y: -0.158, z: 0.007 }, 0, noCast);
        });
    });
}

/** A biro lying along z with its point to -z. */
export function biro(b, at) {
    b.within(at, () => {
        b.cyl(0.012, 0.012, 0.2, P.navy, { rx: Math.PI / 2 }, 12, noCast);
        b.cyl(0.0125, 0.0125, 0.09, P.brass, { z: 0.13, rx: Math.PI / 2 }, 12, noCast);
        b.cyl(0.012, 0.003, 0.035, P.brass, { z: -0.117, rx: Math.PI / 2 }, 12, noCast);
        b.box(0.006, 0.006, 0.08, P.brass, { y: 0.0155, z: 0.125 }, 0.002, noCast);
    });
}

export function magazine(b, at, name) {
    b.within(at, () => {
        const h = 0.44;
        const w = h * shapeOf(name);
        b.box(w, 0.02, h, P.white, { y: 0.01 }, 0.003, noCast);
        b.add(flat(name, h - 0.006, w - 0.004), labelMat, { y: 0.0215, rx: -Math.PI / 2 }, noCast);
        b.box(0.008, 0.022, h, P.black, { x: -w / 2, y: 0.01 }, 0.002, noCast);
    });
}

export function framed(b, at, name, h) {
    b.within(at, () => {
        const w = h * shapeOf(name);
        b.box(w + 0.09, h + 0.09, 0.035, P.walnut, {}, 0.01, noCast);
        b.add(flat(name, h, w), labelMat, { z: 0.0185 }, noCast);
    });
}

/** A straw broom, standing, bristles down. */
export function broom(b, at) {
    b.within(at, () => {
        b.cyl(0.014, 0.014, 1.15, P.oak, { y: 0.88 }, 10);
        b.box(0.3, 0.05, 0.07, P.red, { y: 0.29 }, 0.02);
        for (let i = 0; i < 9; i++) b.add(taper(boxGeo(0.044, 0.26, 0.06, 0.006), 0.72, 0.8), i % 2 ? S.gold : S.bristle, { x: (i - 4) * 0.036, y: 0.13, rz: (i - 4) * 0.035 });
    });
}

/** Cut hair on the floor. */
export function clippings(b, at, count, color) {
    b.within(at, () => {
        for (let i = 0; i < count; i++) {
            const a = i * 2.39;
            const r = 0.32 + ((i * 29) % 17) / 17 * 0.5;
            for (let n = 0; n < 3; n++) b.add(new THREE.TorusGeometry(0.014 + n * 0.005, 0.004, 3, 5, 2.6), color, { x: Math.cos(a) * r + (n - 1) * 0.02, y: 0.006, z: Math.sin(a) * r + ((i + n) % 3 - 1) * 0.018, rx: Math.PI / 2, rz: i + n * 1.9 }, noCast);
        }
    });
}

export const hook = (b, at) => b.within(at, () => { b.cyl(0.012, 0.012, 0.09, P.brass, { z: 0.045, rx: Math.PI / 2 }, 8, noCast); b.ball(0.018, P.brass, { z: 0.09 }, 10, noCast); });

/** A phone in somebody's hands: lit on the side they look at, cameras on the side we see. */
const screenLight = new THREE.MeshBasicMaterial({ color: '#cfe4ff', toneMapped: false });
export function handPhone(at) {
    const g = group({ rx: 0.55, ...at });
    const b = new Builder();
    b.box(0.158, 0.284, 0.02, S.steel, {}, 0.01, noCast);
    b.box(0.146, 0.272, 0.022, P.black, {}, 0.01, noCast);
    b.box(0.056, 0.062, 0.008, S.steel, { x: 0.038, y: 0.096, z: 0.013 }, 0.004, noCast);
    [[0.024, 0.11], [0.024, 0.082], [0.052, 0.096]].forEach(([x, y]) => b.cyl(0.01, 0.01, 0.008, P.black, { x, y, z: 0.018, rx: Math.PI / 2 }, 12, noCast));
    b.build(g);
    g.add(mesh(new THREE.PlaneGeometry(0.136, 0.262), screenLight, { z: -0.0125, ry: Math.PI }, { cast: false, receive: false }));
    return g;
}
