// Cars for the street. Facing +x, standing on y = -0.08. A yellow cab, a small hatchback and a pickup.
import { THREE, Builder, PALETTE as P, mat, group, contact, plate, squash } from './kit.js';
import { SHADES as S } from './goods.js';
import { flat, labelMat, litLabelMat } from './labels.js';

const noCast = { cast: false };
const WIDE = 1.42;   // the body
const BELT = 0.72;   // where the windows start
const ROOF = 1.2;
const WHEEL = 0.29;
/* The cabin leans in towards the roof. */
const half = (y) => (WIDE / 2 - 0.05) * (1 - 0.17 * Math.max((y - BELT) / (ROOF - BELT), 0));

const KINDS = {
    /* cabin: [back foot, back of roof, front of roof, front foot]; tail: height and end of the boot; pillar: between the doors */
    sedan: { long: 3.5, cabin: [-1.12, -0.72, 0.22, 0.78], boot: 0.7, axles: [-1.08, 1.12], pillar: -0.24, doors: [-0.98, -0.24, 0.62] },
    hatch: { long: 3.1, cabin: [-1.42, -1.18, 0.12, 0.7], boot: 0.7, axles: [-0.96, 0.98], pillar: -0.42, doors: [-0.42, 0.54] },
    pickup: { long: 3.7, cabin: [-0.5, -0.4, 0.42, 0.92], boot: 0.7, axles: [-1.18, 1.2], pillar: null, doors: [-0.34, 0.74] },
};

const quad = (a, b, c, d) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
    g.computeVertexNormals();
    return g;
};

const pane = mat('#a9d0e8', { roughness: 0.12, metalness: 0.25, side: THREE.DoubleSide });
const [day, dark] = ['#a9d0e8', '#22344f'].map((c) => new THREE.Color(c));
export const tintGlass = (night) => pane.color.lerpColors(day, dark, night);

export function buildCar({ kind = 'sedan', color, taxi = false, headMat, tailMat }) {
    const k = KINDS[kind];
    const paint = mat(color, { roughness: 0.3, metalness: 0.15 });
    const b = new Builder();
    const back = -k.long / 2;
    const front = k.long / 2;
    const [c0, c1, c2, c3] = k.cabin;

    /* Lower body, with the arches cut out over the wheels */
    const body = new THREE.Shape();
    body.moveTo(back + 0.02, 0.2);
    k.axles.forEach((x) => { body.lineTo(x - WHEEL - 0.07, 0.2); body.absarc(x, 0.2, WHEEL + 0.07, Math.PI, 0, true); });
    body.lineTo(front - 0.02, 0.2);
    body.bezierCurveTo(front + 0.03, 0.36, front + 0.02, 0.52, front - 0.1, 0.58);
    body.bezierCurveTo(front - 0.4, 0.66, c3 + 0.2, 0.7, c3, BELT + 0.02);
    body.lineTo(c0, BELT + 0.02);
    body.lineTo(back + 0.12, k.boot);
    body.bezierCurveTo(back - 0.03, 0.62, back - 0.02, 0.4, back + 0.02, 0.2);
    b.add(plate(body, WIDE, 0.07), paint);
    b.box(k.long - 0.5, 0.1, WIDE - 0.34, P.black, { y: 0.17 }, 0.02, noCast); // the dark underneath

    /* Cabin */
    const cabin = plate([[c0, BELT], [c3, BELT], [c2, ROOF], [c1, ROOF]], (WIDE / 2 - 0.05) * 2, 0.05);
    const p = cabin.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (half(p.getY(i)) / (WIDE / 2 - 0.05)));
    cabin.computeVertexNormals();
    b.add(cabin, paint);

    /* Glass: windscreen, back window and the doors' windows */
    const low = BELT + 0.05;
    const high = ROOF - 0.055;
    const at = (x0, x1, y) => x0 + ((x1 - x0) * (y - BELT)) / (ROOF - BELT);
    const across = (x0, x1, out) => {
        const z0 = half(low) - 0.08;
        const z1 = half(high) - 0.08;
        const [a, c] = [at(x0, x1, low) + out, at(x0, x1, high) + out];
        b.add(quad([a, low, z0], [a, low, -z0], [c, high, -z1], [c, high, z1]), pane, {}, noCast);
    };
    across(c3, c2, 0.012);
    across(c0, c1, -0.012);
    const side = (x0, x1, x2, x3) => [-1, 1].forEach((s) => {
        const [z0, z1] = [s * (half(low) + 0.006), s * (half(high) + 0.006)];
        b.add(quad([x0, low, z0], [x1, low, z0], [x2, high, z1], [x3, high, z1]), pane, {}, noCast);
    });
    const [g0, g1, g2, g3] = [at(c0, c1, low) + 0.09, at(c3, c2, low) - 0.09, at(c3, c2, high) - 0.07, at(c0, c1, high) + 0.07];
    if (k.pillar === null) side(g0, g1, g2, g3);
    else {
        side(g0, k.pillar - 0.035, k.pillar - 0.035, g3);
        side(k.pillar + 0.035, g1, g2, k.pillar + 0.035);
    }

    [-1, 1].forEach((s) => {
        const z = s * (WIDE / 2 + 0.002);
        /* Door seams and handles, the sill, the mirrors */
        k.doors.forEach((x) => b.box(0.012, 0.36, 0.006, S.rubber, { x, y: 0.52, z }, 0, noCast));
        k.doors.slice(0, -1).forEach((x) => b.box(0.13, 0.022, 0.026, P.chrome, { x: x + 0.13, y: 0.61, z: z + s * 0.008 }, 0.008, noCast));
        b.box(k.axles[1] - k.axles[0] - 0.8, 0.045, 0.03, P.black, { x: (k.axles[0] + k.axles[1]) / 2, y: 0.23, z }, 0.01, noCast);
        b.box(0.05, 0.02, 0.1, P.black, { x: c3 - 0.13, y: BELT + 0.05, z: s * (WIDE / 2 - 0.01) }, 0.006, noCast);
        b.add(squash(0.066, 0.62, 0.85, 1, 12), paint, { x: c3 - 0.12, y: BELT + 0.08, z: s * (WIDE / 2 + 0.07) }, noCast);
        /* Lamps */
        b.add(squash(0.1, 0.42, 0.78, 1.25, 16), headMat, { x: front - 0.045, y: 0.5, z: s * 0.5 }, noCast);
        b.box(0.05, 0.13, 0.2, tailMat, { x: back + 0.02, y: 0.55, z: s * 0.55 }, 0.02, noCast);
    });
    /* Grille, bumpers and plates */
    b.box(0.05, 0.14, 0.62, P.black, { x: front - 0.015, y: 0.47 }, 0.02, noCast);
    [0.43, 0.47, 0.51].forEach((y) => b.box(0.056, 0.012, 0.58, P.chrome, { x: front - 0.012, y }, 0.004, noCast));
    b.box(0.13, 0.12, WIDE - 0.06, P.chrome, { x: front + 0.02, y: 0.28 }, 0.05, noCast);
    b.box(0.13, 0.12, WIDE - 0.06, P.chrome, { x: back - 0.02, y: 0.3 }, 0.05, noCast);
    b.add(flat('plateA', 0.11), labelMat, { x: front + 0.088, y: 0.3, ry: Math.PI / 2 }, noCast);
    b.add(flat('plateA', 0.11), labelMat, { x: back - 0.012, y: 0.46, ry: -Math.PI / 2 }, noCast);

    if (kind === 'pickup') {
        /* The open bed, with a load on it */
        const middle = (back + c0) / 2 + 0.03;
        b.box(c0 - back - 0.26, 0.02, WIDE - 0.3, S.rubber, { x: middle, y: BELT + 0.012 }, 0, noCast);
        [-1, 1].forEach((s) => b.box(c0 - back - 0.14, 0.07, 0.08, paint, { x: middle, y: BELT + 0.035, z: s * (WIDE / 2 - 0.08) }, 0.03, noCast));
        b.box(0.08, 0.07, WIDE - 0.1, paint, { x: back + 0.1, y: BELT + 0.03 }, 0.03, noCast);
        b.box(0.46, 0.34, 0.5, P.oak, { x: middle - 0.22, y: BELT + 0.18, z: -0.22 }, 0.015, noCast);
        b.box(0.4, 0.26, 0.42, S.cream, { x: middle + 0.28, y: BELT + 0.14, z: 0.2 }, 0.02, noCast);
    }
    if (taxi) {
        b.box(0.2, 0.05, 0.5, P.black, { x: -0.22, y: ROOF + 0.02 }, 0.015, noCast);
        b.box(0.15, 0.17, 0.5, S.cream, { x: -0.22, y: ROOF + 0.12 }, 0.03, noCast);
        [-1, 1].forEach((s) => {
            b.add(flat('taxi', 0.145, 0.44), litLabelMat, { x: -0.22 + s * 0.0765, y: ROOF + 0.12, ry: (s * Math.PI) / 2 }, noCast);
            b.add(flat('checks', 0.1, 1.5), labelMat, { x: 0.02, y: 0.45, z: s * (WIDE / 2 + 0.004), ry: s > 0 ? 0 : Math.PI }, noCast);
            b.box(0.02, 0.17, 0.02, P.black, { x: -0.22, y: ROOF + 0.12, z: s * 0.25 }, 0, noCast);
            b.add(flat('taxi', 0.13, 0.36), labelMat, { x: 0.2, y: 0.6, z: s * (WIDE / 2 + 0.0045), ry: s > 0 ? 0 : Math.PI }, noCast);
        });
    }

    const g = group({}, contact(k.long + 0.7, WIDE + 0.55, 0, 0, -0.065));
    b.build(g);
    /* Each pair of wheels turns on its own axle. */
    const axles = k.axles.map((x) => {
        const w = new Builder();
        [-1, 1].forEach((s) => {
            const z = s * (WIDE / 2 - 0.1);
            w.add(new THREE.TorusGeometry(WHEEL - 0.075, 0.075, 8, 20), S.rubber, { z }, noCast);
            w.cyl(WHEEL - 0.07, WHEEL - 0.07, 0.09, S.rubber, { z, rx: Math.PI / 2 }, 20, noCast);
            w.cyl(0.165, 0.165, 0.11, P.chrome, { z: z + s * 0.012, rx: Math.PI / 2 }, 22, noCast);
            for (let i = 0; i < 5; i++) {
                const a = (i / 5) * Math.PI * 2;
                w.cyl(0.03, 0.03, 0.012, P.black, { x: Math.cos(a) * 0.1, y: Math.sin(a) * 0.1, z: z + s * 0.068, rx: Math.PI / 2 }, 10, noCast);
            }
            w.cyl(0.04, 0.04, 0.02, P.red, { z: z + s * 0.07, rx: Math.PI / 2 }, 12, noCast);
        });
        const axle = group({ x, y: 0.21 });
        w.build(axle);
        g.add(axle);
        return axle;
    });
    g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    return { g, axles, radius: WHEEL };
}
