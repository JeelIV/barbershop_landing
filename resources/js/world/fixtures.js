// The big things of a barbershop, built the way they really look: the chair, the till, the telephone, the wash basin.
import { THREE, PALETTE as P, lathe, plate, wire, taper, squash, boxGeo } from './kit.js';
import { SHADES as S } from './goods.js';

const noCast = { cast: false };

/** A classic barber chair: round foot, pump lever, buttoned back, porcelain arms and a big footrest. Seat top at 0.71. */
export function barberChair(b, leather = P.leather) {
    b.add(lathe([[0.001, 0], [0.47, 0], [0.5, 0.022], [0.48, 0.05], [0.32, 0.075], [0.19, 0.11], [0.14, 0.17], [0.125, 0.24]], 36), P.chrome);
    b.cyl(0.135, 0.135, 0.035, P.black, { y: 0.235 }, 28);
    b.cyl(0.085, 0.085, 0.28, P.chrome, { y: 0.37 }, 24);
    b.cyl(0.24, 0.13, 0.07, P.chrome, { y: 0.49 }, 28);
    /* The pump lever */
    b.add(wire([[0.1, 0.3, -0.08], [0.32, 0.31, -0.2], [0.5, 0.42, -0.27], [0.56, 0.52, -0.29]], 0.016, 16, 8), P.chrome);
    b.ball(0.034, P.black, { x: 0.565, y: 0.535, z: -0.292 }, 14);

    /* Seat, with its piping */
    b.box(0.76, 0.05, 0.7, P.chrome, { y: 0.545 }, 0.02);
    b.box(0.76, 0.15, 0.72, leather, { y: 0.638 }, 0.07);
    b.box(0.774, 0.016, 0.734, P.cream, { y: 0.6 }, 0.007, noCast);

    /* Back: a chrome shell with padded rolls in front */
    b.within({ y: 1.14, z: -0.38, rx: -0.14 }, () => {
        b.box(0.8, 0.96, 0.07, P.chrome, { z: -0.075 }, 0.034);
        b.box(0.75, 0.92, 0.11, leather, { z: -0.01 }, 0.05);
        [-0.262, -0.0875, 0.0875, 0.262].forEach((x) => b.box(0.168, 0.84, 0.1, leather, { x, z: 0.045 }, 0.048));
        [-0.175, 0, 0.175].forEach((x) => [-0.24, 0, 0.24].forEach((y) => b.add(squash(0.018, 1, 1, 0.5, 10), P.brass, { x, y, z: 0.068 }, noCast)));
    });
    /* Headrest on its two rods */
    b.within({ y: 1.7, z: -0.465, rx: -0.14 }, () => {
        [-0.09, 0.09].forEach((x) => b.cyl(0.014, 0.014, 0.2, P.chrome, { x, y: -0.1 }, 10));
        b.box(0.36, 0.2, 0.12, leather, { y: 0.04 }, 0.055);
        [-0.187, 0.187].forEach((x) => b.cyl(0.036, 0.036, 0.018, P.chrome, { x, y: 0.04, rz: Math.PI / 2 }, 16));
    });

    /* Arms: a curved chrome frame round a porcelain panel, a pad on top */
    [-1, 1].forEach((side) => {
        const x = side * 0.455;
        b.add(new THREE.TorusGeometry(0.2, 0.024, 10, 24, Math.PI), P.chrome, { x, y: 0.69, z: -0.02, ry: Math.PI / 2 });
        b.box(0.04, 0.17, 0.4, P.chrome, { x, y: 0.61, z: -0.02 }, 0.018);
        b.add(plate([[-0.15, 0], [0.15, 0], [0.135, 0.09], [0.08, 0.145], [0, 0.165], [-0.08, 0.145], [-0.135, 0.09]], 0.036, 0.008), P.cream, { x, y: 0.67, z: -0.02, ry: Math.PI / 2 });
        b.box(0.12, 0.075, 0.56, leather, { x, y: 0.93, z: 0.02 }, 0.036);
        b.add(squash(0.04, 0.35, 1, 1, 14), P.brass, { x: x + side * 0.02, y: 0.745, z: -0.02 }, noCast);
    });

    /* Footrest */
    [-0.2, 0.2].forEach((x) => b.add(wire([[x, 0.56, 0.3], [x, 0.5, 0.42], [x, 0.28, 0.5], [x, 0.19, 0.6], [x, 0.2, 0.72]], 0.018, 18, 8), P.chrome));
    b.add(wire([[-0.24, 0.4, 0.47], [0, 0.4, 0.475], [0.24, 0.4, 0.47]], 0.026, 6, 10), leather);
    b.within({ y: 0.225, z: 0.6, rx: 0.3 }, () => {
        b.box(0.54, 0.035, 0.27, P.chrome, {}, 0.014);
        [-0.085, -0.03, 0.025, 0.08].forEach((z) => b.box(0.46, 0.014, 0.026, S.rubber, { y: 0.02, z }, 0.005, noCast));
    });
}

/** A cash register, keys to +z. Its receipt comes up out of the top at y = 0.255, z = 0. The drawer is shut. */
export function cashRegister(b) {
    b.box(0.48, 0.1, 0.42, S.steel, { y: 0.055, z: -0.01 }, 0.014);
    b.box(0.43, 0.066, 0.014, S.grey, { y: 0.055, z: 0.203 }, 0.006);
    b.box(0.15, 0.016, 0.024, P.chrome, { y: 0.062, z: 0.216 }, 0.007);
    b.cyl(0.011, 0.011, 0.014, P.brass, { x: 0.16, y: 0.062, z: 0.212, rx: Math.PI / 2 }, 12, noCast);
    [-0.2, 0.2].forEach((x) => b.box(0.06, 0.014, 0.36, P.black, { x, y: 0.006 }, 0.005, noCast));
    /* The sloping keyboard and the housing behind it */
    b.add(plate([[-0.2, 0.105], [0.185, 0.105], [0.185, 0.135], [0.03, 0.2], [0.02, 0.252], [-0.2, 0.252]], 0.45, 0.012), S.slate, { ry: -Math.PI / 2 });
    b.within({ y: 0.171, z: 0.107, rx: Math.atan2(0.065, 0.155) }, () => {
        for (let i = 0; i < 24; i++) {
            const col = i % 6;
            const row = Math.floor(i / 6);
            const color = col === 5 ? (row === 3 ? S.green : P.red) : col === 4 ? S.gold : P.white;
            b.box(0.05, 0.022, 0.027, color, { x: -0.165 + col * 0.066, y: 0.008, z: -0.052 + row * 0.035 }, 0.007, noCast);
        }
    });
    /* The slot the receipt comes out of, and its cutter */
    b.box(0.46, 0.012, 0.06, P.black, { y: 0.254, z: 0 }, 0.004, noCast);
    b.box(0.46, 0.022, 0.012, P.chrome, { y: 0.262, z: 0.024 }, 0.003, noCast);
    /* The client's display on its post */
    b.cyl(0.016, 0.016, 0.16, P.chrome, { x: 0.13, y: 0.32, z: -0.13 }, 12);
    b.box(0.26, 0.11, 0.05, S.slate, { x: 0.13, y: 0.42, z: -0.13, rx: -0.12 }, 0.016);
}
/* Where the lit amount sits on that display. */
export const REGISTER_SCREEN = { x: 0.13, y: 0.4232, z: -0.104, rx: -0.12 };

/** A telephone with a dial. Returns nothing: `body` is what stands still, `handset` what jumps when it rings. */
export function telephone(body, handset) {
    body.add(taper(boxGeo(0.36, 0.15, 0.3, 0.045), 0.6, 0.52), P.red, { y: 0.08, z: -0.01 });
    body.box(0.375, 0.026, 0.315, P.red, { y: 0.014, z: -0.01 }, 0.012);
    /* The dial: finger holes round a white card */
    body.within({ y: 0.092, z: 0.1, rx: 0.92 }, () => {
        body.cyl(0.092, 0.097, 0.016, P.chrome, {}, 32);
        body.cyl(0.085, 0.085, 0.012, P.cream, { y: 0.008 }, 32);
        for (let i = 0; i < 10; i++) {
            const a = -0.7 + i * 0.5;
            body.cyl(0.0145, 0.0145, 0.005, P.black, { x: Math.cos(a) * 0.061, y: 0.0145, z: -Math.sin(a) * 0.061 }, 12, noCast);
        }
        body.cyl(0.034, 0.036, 0.008, P.red, { y: 0.016 }, 24, noCast);
        body.cyl(0.024, 0.024, 0.004, P.white, { y: 0.0215 }, 20, noCast);
        body.box(0.009, 0.007, 0.036, P.chrome, { x: 0.052, y: 0.018, z: 0.058, ry: 0.75 }, 0.002, noCast);
    });
    /* The cradle */
    [-0.075, 0.075].forEach((x) => [-0.052, 0.026].forEach((z) => body.box(0.034, 0.055, 0.014, P.red, { x, y: 0.172, z: z - 0.02 }, 0.006)));
    [-0.075, 0.075].forEach((x) => body.box(0.03, 0.014, 0.05, P.chrome, { x, y: 0.158, z: -0.03 }, 0.005, noCast));
    /* The curly cord, from the back of the phone round to the handset */
    const curl = Array.from({ length: 84 }, (_, i) => {
        const k = i / 83;
        const a = i * 1.55;
        const along = [-0.17 - Math.sin(k * Math.PI) * 0.11, 0.024 + k * k * 0.165, -0.13 + k * 0.1];
        return [along[0] + Math.cos(a) * 0.013, along[1] + Math.sin(a) * 0.013, along[2]];
    });
    body.add(wire(curl, 0.005, 260, 5), P.red, {}, noCast);

    /* The handset: a curved grip with an ear and a mouth piece turned down */
    const grip = [[-0.17, 0.012, 0], [-0.13, 0.05, 0], [-0.06, 0.068, 0], [0, 0.071, 0], [0.06, 0.068, 0], [0.13, 0.05, 0], [0.17, 0.012, 0]];
    handset.add(wire(grip, 0.028, 28, 12), P.red);
    [-0.172, 0.172].forEach((x) => {
        handset.add(lathe([[0.001, 0.045], [0.035, 0.04], [0.05, 0.015], [0.056, -0.018], [0.05, -0.03], [0.001, -0.03]], 22), P.red, { x, y: -0.004, rz: x > 0 ? 0.22 : -0.22 });
        handset.cyl(0.04, 0.04, 0.006, P.black, { x: x * 0.965, y: -0.036, rz: x > 0 ? 0.22 : -0.22 }, 18, noCast);
    });
}

/** Where hair is washed: a reclined seat with its neck over a white basin. Basin at the back (-z). */
export function washChair(b) {
    b.box(0.5, 0.34, 0.6, P.black, { y: 0.19, z: 0.2 }, 0.04);
    b.box(0.6, 0.14, 0.62, P.leather, { y: 0.44, z: 0.24 }, 0.06);
    b.within({ y: 0.8, z: -0.2, rx: -0.42 }, () => {
        b.box(0.58, 0.72, 0.14, P.leather, {}, 0.06);
        [-0.14, 0.14].forEach((x) => b.box(0.24, 0.64, 0.05, P.leather, { x, z: 0.062 }, 0.024));
    });
    [-0.34, 0.34].forEach((x) => {
        b.box(0.08, 0.06, 0.52, P.leather, { x, y: 0.66, z: 0.16 }, 0.028);
        b.box(0.05, 0.3, 0.08, P.chrome, { x, y: 0.5, z: 0.2 }, 0.015);
    });
    b.box(0.4, 0.95, 0.24, P.white, { y: 0.475, z: -0.78 }, 0.05);
    const bowl = lathe([[0.04, 0.02], [0.17, 0.03], [0.26, 0.12], [0.3, 0.22], [0.33, 0.235], [0.335, 0.215], [0.29, 0.09], [0.19, 0], [0.001, -0.02]], 28);
    b.add(bowl, P.white, { y: 0.92, z: -0.66 });
    b.cyl(0.035, 0.035, 0.01, P.chrome, { y: 0.945, z: -0.66 }, 14, noCast);
    b.add(wire([[0.1, 1.08, -0.88], [0.1, 1.32, -0.88], [0.08, 1.38, -0.8], [0.05, 1.3, -0.7]], 0.018, 18, 10), P.chrome);
    [-0.08, 0.02].forEach((x) => b.cyl(0.024, 0.03, 0.05, P.chrome, { x: x - 0.06, y: 1.14, z: -0.87 }, 12));
}
