// What makes the street a street: the other shops with something in their windows, trees, flowers, a hydrant, a mailbox.
import { THREE, PALETTE as P, mat, detail, canvasTexture, fitText, squash, rough, lathe, wire } from './kit.js';
import { SHADES as S } from './goods.js';
import { flat, labelMat } from './labels.js';

const noCast = { cast: false };
const quiet = { cast: false, receive: false };

/* ---- The other shops ---- each has a name over the door and its goods in the window, all on one picture. */
const W = 384;
const H = 288;
const back = (c, top, bottom) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
};
const box = (c, color, x, y, w, h, r = 0) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const dot = (c, color, x, y, rx, ry = rx) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
const lamps = (c, xs) => xs.forEach((x) => { box(c, '#2a2320', x - 1.5, 0, 3, 44); dot(c, '#ffe7a8', x, 56, 15, 12); box(c, '#2a2320', x - 15, 42, 30, 10, 5); });

const SHOPS = {
    CAFE: (c) => {
        back(c, '#c98f56', '#7a4a2c');
        lamps(c, [70, 192, 314]);
        box(c, '#4a2c1c', 0, 200, W, 88);
        box(c, '#e9d8b8', 0, 192, W, 12);
        /* the coffee machine, and cups with steam */
        box(c, '#d8dde2', 40, 116, 110, 76, 10); box(c, '#3a4250', 54, 130, 82, 22, 4); box(c, '#8b94a3', 66, 156, 12, 20); box(c, '#8b94a3', 112, 156, 12, 20);
        [210, 262, 314].forEach((x) => {
            box(c, '#ffffff', x, 160, 32, 30, 6); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.beginPath(); c.arc(x + 34, 173, 9, -1.4, 1.4); c.stroke();
            c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 16, 150); c.bezierCurveTo(x + 4, 138, x + 28, 130, x + 16, 114); c.stroke();
        });
    },
    BAKERY: (c) => {
        back(c, '#f2d9a6', '#c98f56');
        [92, 178, 258].forEach((y) => box(c, '#7a4a2c', 12, y, W - 24, 9));
        for (let i = 0; i < 6; i++) { dot(c, '#b8692c', 48 + i * 58, 76, 25, 17); c.strokeStyle = '#f0c98a'; c.lineWidth = 4; [-9, 0, 9].forEach((d) => { c.beginPath(); c.moveTo(44 + i * 58 + d, 66); c.lineTo(52 + i * 58 + d, 84); c.stroke(); }); }
        for (let i = 0; i < 4; i++) { box(c, '#f7efe2', 34 + i * 86, 134, 60, 44, 6); box(c, i % 2 ? '#d86a7c' : '#6b3a22', 34 + i * 86, 126, 60, 18, 8); dot(c, '#c63d32', 64 + i * 86, 121, 7); }
        for (let i = 0; i < 9; i++) box(c, '#c07a35', 24 + i * 39, 198, 19, 62, 9);
    },
    BOOKS: (c) => {
        back(c, '#e6d3ae', '#b08a5c');
        const colors = ['#c63d32', '#2456a6', '#2f7a4f', '#d9a13b', '#7a5aa6', '#1c2c49', '#d97b4a'];
        [86, 178, 270].forEach((y, row) => {
            for (let i = 0; i < 17; i++) { const tall = 52 + ((i * 5 + row * 3) % 4) * 7; box(c, colors[(i * 3 + row) % 7], 16 + i * 21, y - tall, 18, tall, 2); box(c, 'rgba(255,255,255,0.65)', 20 + i * 21, y - tall + 12, 10, 5); }
            box(c, '#5b3a29', 8, y, W - 16, 10);
        });
    },
    FLOWERS: (c) => {
        back(c, '#cfe6d2', '#8fb596');
        box(c, '#6b4a33', 0, 238, W, 50);
        ['#e0573f', '#f2b134', '#e88bab', '#8d6bc4', '#ffffff'].forEach((color, i) => {
            const x = 44 + i * 74;
            for (let n = 0; n < 7; n++) { c.strokeStyle = '#2f7a4f'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 200); c.lineTo(x + (n - 3) * 10, 110 + (n % 3) * 18); c.stroke(); }
            for (let n = 0; n < 7; n++) { const [fx, fy] = [x + (n - 3) * 10, 106 + (n % 3) * 18]; [0, 1, 2, 3, 4].forEach((k) => dot(c, color, fx + Math.cos(k * 1.257) * 8, fy + Math.sin(k * 1.257) * 8, 7)); dot(c, '#6b3a22', fx, fy, 4.5); }
            box(c, '#c9d1d8', x - 23, 188, 46, 56, 5); box(c, '#8b94a3', x - 26, 186, 52, 8, 3);
        });
    },
    PIZZA: (c) => {
        back(c, '#e9a06a', '#a3442c');
        lamps(c, [96, 288]);
        dot(c, '#d79a4e', 192, 170, 98, 90); dot(c, '#c63d32', 192, 170, 84, 77); dot(c, '#f6cf6b', 192, 170, 78, 71);
        for (let i = 0; i < 9; i++) dot(c, '#b02a20', 192 + Math.cos(i * 2.4) * (18 + (i % 3) * 20), 170 + Math.sin(i * 2.4) * (16 + (i % 3) * 18), 12);
        c.strokeStyle = 'rgba(120,50,20,0.55)'; c.lineWidth = 4;
        [0, 1.05, 2.1].forEach((a) => { c.beginPath(); c.moveTo(192 - Math.cos(a) * 84, 170 - Math.sin(a) * 77); c.lineTo(192 + Math.cos(a) * 84, 170 + Math.sin(a) * 77); c.stroke(); });
    },
    LAUNDRY: (c) => {
        back(c, '#d7ecf5', '#9cc3d6');
        [0, 1, 2].forEach((i) => { const x = 22 + i * 118; box(c, '#ffffff', x, 92, 104, 176, 8); box(c, '#cfd8df', x, 92, 104, 30, 8); dot(c, '#c63d32', x + 84, 107, 6); dot(c, '#8b94a3', x + 52, 196, 40); dot(c, '#2c6a94', x + 52, 196, 31); dot(c, ['#f2b134', '#e88bab', '#ffffff'][i], x + 44, 206, 16, 11); });
    },
    TOYS: (c) => {
        back(c, '#ffe3a8', '#f0a45c');
        box(c, '#7a4a2c', 0, 246, W, 42);
        /* a bear, a ball, blocks */
        [[84, 100], [140, 100]].forEach(([x, y]) => dot(c, '#8a5a34', x, y, 18)); dot(c, '#9c6a40', 112, 128, 42); dot(c, '#9c6a40', 112, 204, 50, 46); dot(c, '#e6c9a0', 112, 142, 19, 15); dot(c, '#2a1d17', 112, 136, 6); [96, 128].forEach((x) => dot(c, '#2a1d17', x, 120, 5));
        dot(c, '#2456a6', 226, 210, 38); c.strokeStyle = '#ffffff'; c.lineWidth = 9; c.beginPath(); c.arc(226, 210, 24, 0.6, 3.4); c.stroke();
        box(c, '#c63d32', 282, 196, 50, 50, 5); box(c, '#2f7a4f', 322, 146, 46, 50, 5); box(c, '#d9a13b', 296, 148, 26, 48, 5);
    },
    MUSIC: (c) => {
        back(c, '#6a5a8c', '#33284e');
        [[86, '#b8692c'], [192, '#c63d32'], [298, '#e6d3ae']].forEach(([x, color]) => { box(c, '#3a2416', x - 6, 38, 12, 120); box(c, '#241710', x - 12, 24, 24, 26, 4); dot(c, color, x, 172, 34, 30); dot(c, color, x, 220, 46, 40); dot(c, '#1a1210', x, 188, 14); box(c, '#1a1210', x - 16, 226, 32, 7, 2); });
    },
};
const NAMES = Object.keys(SHOPS);
const windows = canvasTexture(W * 4, H * 2, (ctx) => NAMES.forEach((name, i) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect((i % 4) * W, Math.floor(i / 4) * H, W, H);
    ctx.clip();
    ctx.translate((i % 4) * W, Math.floor(i / 4) * H);
    SHOPS[name](ctx);
    /* A slant of daylight on the glass */
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    [[40, 46], [110, 16]].forEach(([x, w]) => { ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + w, H); ctx.lineTo(x + w + 130, 0); ctx.lineTo(x + 130, 0); ctx.fill(); });
    ctx.restore();
}));
const signs = canvasTexture(1024, 512, (ctx) => NAMES.forEach((name, i) => {
    ctx.fillStyle = '#fff3d8';
    fitText(ctx, name, 256 + (i % 2) * 512, 64 + Math.floor(i / 2) * 128 + 6, 460, 112, 850, 'normal');
}));
const cell = (geometry, i, cols, rows) => {
    const uv = geometry.attributes.uv;
    for (let n = 0; n < uv.count; n++) uv.setXY(n, ((i % cols) + 0.004 + uv.getX(n) * 0.992) / cols, 1 - (Math.floor(i / cols) + 1 - (0.004 + uv.getY(n) * 0.992)) / rows);
    return geometry;
};
export const displayMat = new THREE.MeshStandardMaterial({ map: windows, emissiveMap: windows, emissive: '#ffffff', emissiveIntensity: 0.12, roughness: 0.35 });
const signMat = new THREE.MeshStandardMaterial({ map: signs, emissiveMap: signs, emissive: '#ffffff', emissiveIntensity: 0.25, transparent: true, depthWrite: false, roughness: 0.7 });
export const redrawStreet = () => signs.redraw();

/** One shop front between x0 and x1, facing +z with its wall at z = 0. */
export function shopFront(b, x0, x1, height, wallColor, trimColor, name, lit) {
    const wall = detail(mat(wallColor), 'brick');
    const trim = mat(trimColor, { roughness: 0.6 });
    const centre = (x0 + x1) / 2;
    const width = x1 - x0;
    b.slab(x0 + 0.04, x1 - 0.04, 0, height, -4.5, 0, wall, 0, noCast);
    /* Roof edge on small brackets */
    b.slab(x0 - 0.02, x1 + 0.02, height, height + 0.2, -4.55, 0.24, trim, 0.03, noCast);
    b.slab(x0, x1, height - 0.2, height - 0.08, 0, 0.1, trim, 0.02, noCast);
    for (let x = x0 + 0.3; x < x1 - 0.15; x += 0.5) b.box(0.11, 0.17, 0.17, trim, { x, y: height - 0.03, z: 0.09 }, 0, noCast);
    b.slab(x0 + 0.04, x1 - 0.04, 0, 0.3, 0, 0.07, P.stone, 0.01, noCast);

    /* The window: a frame, the goods behind the glass, a sill */
    const [w0, w1] = [x0 + 0.45, x0 + width * 0.63];
    const wide = w1 - w0;
    b.slab(w0 - 0.1, w1 + 0.1, 0.45, 2.72, 0, 0.06, trim, 0.02, noCast);
    b.add(cell(new THREE.PlaneGeometry(wide, 2.02), NAMES.indexOf(name), 4, 2), displayMat, { x: (w0 + w1) / 2, y: 1.6, z: 0.064 }, quiet);
    [w0, w0 + wide / 2, w1].forEach((x) => b.box(0.055, 2.1, 0.07, P.cream, { x, y: 1.6, z: 0.08 }, 0.01, noCast));
    [0.59, 2.61].forEach((y) => b.box(wide + 0.06, 0.055, 0.07, P.cream, { x: (w0 + w1) / 2, y, z: 0.08 }, 0.01, noCast));
    b.box(wide + 0.3, 0.09, 0.22, trim, { x: (w0 + w1) / 2, y: 0.5, z: 0.12 }, 0.02, noCast);

    /* The door: a glass pane, a handle, a step */
    const [d0, d1] = [x1 - width * 0.3, x1 - 0.42];
    const dx = (d0 + d1) / 2;
    b.slab(d0 - 0.08, d1 + 0.08, 0, 2.72, 0, 0.05, P.cream, 0.02, noCast);
    b.slab(d0, d1, 0.04, 2.62, 0.03, 0.09, trim, 0.02, noCast);
    b.slab(d0 + 0.17, d1 - 0.17, 0.95, 2.42, 0.08, 0.1, lit, 0, noCast);
    b.slab(d0 + 0.17, d1 - 0.17, 0.24, 0.76, 0.08, 0.1, P.cream, 0.01, noCast);
    b.cyl(0.022, 0.022, 0.3, P.brass, { x: d0 + 0.09, y: 1.2, z: 0.13 }, 10, noCast);
    b.box(d1 - d0 + 0.3, 0.09, 0.42, P.stone, { x: dx, y: 0.045, z: 0.2 }, 0.02, noCast);

    /* A striped awning with a hanging edge, and the name above it */
    const count = Math.round((width - 0.5) / 0.36);
    const strip = (width - 0.5) / count;
    for (let i = 0; i < count; i++) {
        const x = x0 + 0.25 + strip * (i + 0.5);
        const cloth = i % 2 ? P.cream : trim;
        b.box(strip, 0.035, 0.86, cloth, { x, y: 2.98, z: 0.4, rx: 0.42 }, 0, noCast);
        b.box(strip, 0.15, 0.03, cloth, { x, y: 2.74, z: 0.785 }, 0, noCast);
        b.cyl(strip / 2, strip / 2, 0.03, cloth, { x, y: 2.67, z: 0.785, rx: Math.PI / 2 }, 12, noCast);
    }
    b.box(width - 0.9, 0.62, 0.09, trim, { x: centre, y: 3.62, z: 0.04 }, 0.04, noCast);
    const sign = Math.min(width - 1.3, 3.2);
    b.add(cell(new THREE.PlaneGeometry(sign, sign / 4), NAMES.indexOf(name), 2, 4), signMat, { x: centre, y: 3.61, z: 0.092 }, quiet);

    /* Upstairs, when there is one */
    if (height < 5.5) return;
    const flats = Math.max(Math.round((width - 1) / 1.6), 2);
    for (let i = 0; i < flats; i++) {
        const x = x0 + (width * (i + 0.5)) / flats;
        const top = Math.min(height - 0.34, 5.35);
        const mid = (4.22 + top) / 2;
        b.slab(x - 0.46, x + 0.46, 4.18, top + 0.04, 0, 0.05, P.cream, 0.02, noCast);
        b.slab(x - 0.38, x + 0.38, 4.25, top - 0.03, 0.03, 0.06, lit, 0, noCast);
        b.box(0.045, top - 4.25, 0.05, P.cream, { x, y: mid, z: 0.055 }, 0, noCast);
        b.box(0.8, 0.045, 0.05, P.cream, { x, y: mid + 0.06, z: 0.055 }, 0, noCast);
        b.box(1.06, 0.08, 0.2, trim, { x, y: 4.16, z: 0.09 }, 0.02, noCast);
    }
}

/* ---- Green things ---- */

/** A round shrub made of leaves, with or without flowers. */
export function shrub(b, at, r, { leaves = 46, flower = null } = {}) {
    b.within(at, () => {
        b.add(rough(squash(r * 0.86, 1, 0.95, 1, 14), r * 0.07, 9 / r), P.leafDark);
        for (let i = 0; i < leaves; i++) {
            /* Evenly spread over the ball */
            const y = 1 - ((i + 0.5) / leaves) * 1.72;
            const a = i * 2.39996;
            const q = Math.sqrt(Math.max(1 - y * y, 0));
            const out = new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q);
            const leaf = squash(r * 0.27, 0.62, 1, 0.2, 6);
            leaf.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), out.clone().add(new THREE.Vector3(0, 0.55, 0)).normalize()));
            b.add(leaf, i % 3 ? P.leaf : S.sprout, { x: out.x * r * 0.93, y: out.y * r * 0.9, z: out.z * r * 0.93 });
            if (flower && i % 4 === 1 && y > -0.35) blossom(b, { x: out.x * r * 1.08, y: out.y * r * 1.05, z: out.z * r * 1.08, ry: Math.atan2(out.x, out.z), rx: -y * 0.8 }, r * 0.2, flower);
        }
    });
}

/** One flower facing +z: five petals round a yellow heart. */
export function blossom(b, at, r, material) {
    b.within(at, () => {
        for (let k = 0; k < 5; k++) b.add(squash(r * 0.5, 1, 1, 0.45, 6), material, { x: Math.cos(k * 1.2566) * r * 0.55, y: Math.sin(k * 1.2566) * r * 0.55 }, noCast);
        b.ball(r * 0.32, S.gold, { z: r * 0.16 }, 6, noCast);
    });
}

/** A street tree in its iron grate. */
export function tree(b, x, z, s = 1, turn = 0) {
    b.within({ x, z, s, ry: turn }, () => {
        b.box(1.15, 0.03, 1.15, P.black, { y: 0.012 }, 0.01, noCast);
        b.cyl(0.36, 0.42, 0.05, S.coffee, { y: 0.03 }, 20, noCast);
        b.add(lathe([[0.27, 0], [0.18, 0.18], [0.145, 0.6], [0.13, 1.6], [0.12, 2.3]], 14), P.walnut);
        [[0.62, 3.0, 0.1], [-0.6, 2.9, -0.12], [0.08, 3.3, -0.5], [-0.12, 3.1, 0.52]].forEach((to) => b.add(wire([[0, 1.85, 0], [to[0] * 0.4, 2.35, to[2] * 0.4], to], 0.062, 8, 7), P.walnut));
        const crown = [[0, 3.75, 0, 0.92], [0.78, 3.3, 0.16, 0.66], [-0.78, 3.25, -0.08, 0.68], [0.18, 3.2, 0.66, 0.62], [-0.2, 3.25, -0.66, 0.62], [0.44, 4.15, -0.22, 0.6], [-0.46, 4.1, 0.24, 0.62], [0.02, 4.55, 0.02, 0.5], [-0.98, 2.9, 0.3, 0.42], [0.98, 2.95, -0.28, 0.42]];
        crown.forEach(([cx, cy, cz, r], i) => {
            const clump = rough(new THREE.SphereGeometry(r, 16, 11), r * 0.085, 7.5 / r ** 0.5, i * 1.7);
            b.add(clump, i % 3 === 1 ? P.leafDark : P.leaf, { x: cx, y: cy, z: cz });
        });
        /* Loose leaves on the outline, so it reads as leaves and not as balls */
        for (let i = 0; i < 170; i++) {
            const [cx, cy, cz, r] = crown[i % crown.length];
            const y = 1 - (((i * 0.61803) % 1)) * 1.5;
            const a = i * 2.39996;
            const q = Math.sqrt(Math.max(1 - y * y, 0));
            const out = new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q);
            const leaf = squash(0.17, 0.6, 1, 0.2, 5);
            leaf.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), out.clone().add(new THREE.Vector3(Math.sin(i * 3) * 0.5, 0.6, Math.cos(i * 5) * 0.5)).normalize()));
            b.add(leaf, i % 3 ? S.sprout : P.leaf, { x: cx + out.x * r, y: cy + out.y * r, z: cz + out.z * r });
        }
    });
}

/** A house plant with long pointed leaves in a clay pot. */
export function houseplant(b, at, { pot = P.pot, leaf = P.leaf, dark = P.leafDark, earth = S.coffee, opts } = {}) {
    b.within(at, () => {
        b.add(lathe([[0.001, 0], [0.2, 0], [0.27, 0.4], [0.31, 0.4], [0.315, 0.5], [0.275, 0.5], [0.265, 0.45]], 22), pot, {}, opts);
        b.cyl(0.265, 0.265, 0.02, earth, { y: 0.455 }, 18, noCast);
        for (let i = 0; i < 17; i++) {
            const a = i * 2.39996;
            const lean = 0.16 + (i / 17) * 0.95;
            const long = 1.02 - (i / 17) * 0.34;
            /* A leaf: narrow at the foot, wide in the middle, bending over at the tip */
            const g = new THREE.PlaneGeometry(1, long, 2, 7);
            const p = g.attributes.position;
            for (let n = 0; n < p.count; n++) {
                const k = p.getY(n) / long + 0.5;
                const wide = 0.115 * Math.sin(Math.PI * Math.min(k * 0.82 + 0.13, 1)) ** 0.8;
                const bend = lean * (0.35 + k * 0.95);
                p.setXYZ(n, p.getX(n) * 2 * wide, Math.cos(bend) * k * long, Math.sin(bend) * k * long - Math.abs(p.getX(n)) * -0.035);
            }
            const other = g.clone();
            other.index.array.reverse(); // the underside
            [g, other].forEach((face) => { face.computeVertexNormals(); b.add(face, i % 3 === 1 ? dark : leaf, { x: Math.sin(a) * 0.07, y: 0.45, z: Math.cos(a) * 0.07, ry: a }, opts); });
        }
    });
}

/* ---- Along the kerb ---- */

export function hydrant(b, at) {
    b.within(at, () => {
        b.cyl(0.19, 0.2, 0.06, P.red, { y: 0.03 }, 20);
        b.cyl(0.13, 0.14, 0.48, P.red, { y: 0.3 }, 20);
        b.cyl(0.175, 0.175, 0.05, P.red, { y: 0.55 }, 20);
        b.add(lathe([[0.155, 0.57], [0.15, 0.65], [0.09, 0.73], [0.045, 0.75], [0.04, 0.8], [0.001, 0.8]], 20), P.red);
        [-1, 1].forEach((s) => { b.cyl(0.07, 0.07, 0.1, P.red, { x: s * 0.16, y: 0.41, rz: Math.PI / 2 }, 16); b.cyl(0.05, 0.05, 0.03, P.cream, { x: s * 0.215, y: 0.41, rz: Math.PI / 2 }, 6); });
        b.cyl(0.085, 0.085, 0.08, P.red, { y: 0.36, z: 0.15, rx: Math.PI / 2 }, 16);
        b.cyl(0.06, 0.06, 0.03, P.cream, { y: 0.36, z: 0.2, rx: Math.PI / 2 }, 6);
    });
}

export function mailbox(b, at) {
    b.within(at, () => {
        [-0.19, 0.19].forEach((x) => [-0.15, 0.15].forEach((z) => b.box(0.05, 0.2, 0.05, P.black, { x, y: 0.1, z })));
        b.box(0.52, 0.72, 0.46, P.blue, { y: 0.54 }, 0.02);
        b.cyl(0.23, 0.23, 0.518, P.blue, { y: 0.9, rz: Math.PI / 2 }, 26);
        b.box(0.4, 0.14, 0.03, P.navyDeep, { y: 0.94, z: 0.215, rx: -0.2 }, 0.01);
        b.box(0.22, 0.02, 0.04, P.chrome, { y: 0.885, z: 0.245 }, 0.006);
        b.add(flat('mail', 0.17), labelMat, { y: 0.58, z: 0.234 }, noCast);
    });
}

export function meter(b, at) {
    b.within(at, () => {
        b.cyl(0.032, 0.036, 1.12, S.grey, { y: 0.56 }, 12);
        b.box(0.19, 0.24, 0.13, S.slate, { y: 1.22 }, 0.04);
        b.cyl(0.095, 0.095, 0.13, S.slate, { y: 1.34, rx: Math.PI / 2 }, 22);
        b.cyl(0.07, 0.07, 0.012, P.white, { y: 1.34, z: 0.066, rx: Math.PI / 2 }, 20, noCast);
        b.box(0.008, 0.055, 0.006, P.red, { y: 1.355, z: 0.075, rz: -0.6 }, 0, noCast);
        b.box(0.05, 0.012, 0.012, P.black, { y: 1.2, z: 0.066 }, 0, noCast);
    });
}

