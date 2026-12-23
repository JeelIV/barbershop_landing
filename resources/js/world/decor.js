// What makes the room feel like a real barbershop: windows with daylight, wall panelling, neon, lamps and soft shade.
import { THREE, mat, mesh, glow, canvasTexture, fitText, PALETTE as P } from './kit.js';
import { towels } from './goods.js';

/* A flat picture that only adds light or shade to what is behind it. */
const wash = (map, w, h, at, { opacity = 1, color = '#ffffff', add = true } = {}) => mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, depthWrite: false, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }),
    at, { cast: false, receive: false },
);

const fade = (stops) => canvasTexture(16, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
});

export function buildDecor(root, still, accentMat) {
    const noCast = { cast: false };

    /* Panelling: raised frames in the wood below, a moulding under the roof. */
    const walls = [{ x: -5.93, along: 'z' }, { x: 5.93, along: 'z' }];
    walls.forEach(({ x }) => {
        for (let z = -1.3; z > -15.5; z -= 1.55) {
            still.box(0.03, 0.05, 1.15, P.oak, { x, y: 0.92, z }, 0.008, noCast);
            still.box(0.03, 0.05, 1.15, P.oak, { x, y: 0.22, z }, 0.008, noCast);
            [-0.55, 0.55].forEach((dz) => still.box(0.03, 0.7, 0.05, P.oak, { x, y: 0.57, z: z + dz }, 0.008, noCast));
        }
        still.box(0.14, 0.16, 15.85, P.cream, { x: x * 1.004, y: 4.8, z: -8.075 }, 0.03, noCast);
    });
    for (let x = -5.1; x < 5.5; x += 1.7) {
        still.box(1.3, 0.05, 0.03, P.oak, { x, y: 0.92, z: -15.92 }, 0.008, noCast);
        still.box(1.3, 0.05, 0.03, P.oak, { x, y: 0.22, z: -15.92 }, 0.008, noCast);
    }

    /* Arched windows on the right wall, with the light they let in. */
    const skyMap = canvasTexture(256, 384, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#9cc9f5');
        g.addColorStop(0.62, '#ffe9c8');
        g.addColorStop(1, '#f3cfa0');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(70,90,120,0.45)';
        [[0, 250, 70], [66, 285, 60], [122, 232, 74], [192, 270, 64]].forEach(([x, y, bw]) => ctx.fillRect(x, y, bw, h - y));
    });
    const skyMat = new THREE.MeshBasicMaterial({ map: skyMap, toneMapped: false });
    const beamMap = fade([[0, 'rgba(255,226,170,0.55)'], [1, 'rgba(255,226,170,0)']]);
    const poolMap = canvasTexture(128, 128, (ctx, w) => {
        const g = ctx.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2);
        g.addColorStop(0, 'rgba(255,219,160,0.8)');
        g.addColorStop(1, 'rgba(255,219,160,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, w);
    });
    const daylight = [];
    const arch = new THREE.Shape().moveTo(-0.72, 0).lineTo(0.72, 0).lineTo(0.72, 1.35).absarc(0, 1.35, 0.72, 0, Math.PI).lineTo(-0.72, 0);
    const archGeo = new THREE.ShapeGeometry(arch, 24);
    const uv = archGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.44 + 0.5, uv.getY(i) / 2.07);
    [-2.7, -8.1, -13.6].forEach((z) => {
        root.add(mesh(archGeo, skyMat, { x: 5.975, y: 1.55, z, ry: -Math.PI / 2 }, { cast: false, receive: false }));
        still.add(new THREE.TorusGeometry(0.75, 0.055, 8, 32, Math.PI), P.walnut, { x: 5.95, y: 2.9, z, ry: -Math.PI / 2 }, noCast);
        [-0.75, 0, 0.75].forEach((dz) => still.box(0.07, dz ? 1.4 : 2.1, dz ? 0.11 : 0.05, P.walnut, { x: 5.95, y: dz ? 2.22 : 2.57, z: z + dz }, 0.02, noCast));
        still.box(0.07, 0.05, 1.5, P.walnut, { x: 5.95, y: 2.9, z }, 0.01, noCast);
        still.box(0.26, 0.09, 1.66, P.cream, { x: 5.86, y: 1.52, z }, 0.03, noCast);
        const beam = wash(beamMap, 1.4, 3.6, { x: 4.55, y: 1.65, z, ry: 0, rz: -0.95 }, { opacity: 0.28 });
        const beam2 = wash(beamMap, 1.4, 3.6, { x: 4.55, y: 1.65, z: z - 0.45, rz: -0.95 }, { opacity: 0.16 });
        const pool = wash(poolMap, 2.8, 2.2, { x: 3.6, y: 0.03, z, rx: -Math.PI / 2 }, { opacity: 0.5 });
        root.add(beam, beam2, pool);
        daylight.push([beam, 0.28], [beam2, 0.16], [pool, 0.5]);
    });

    /* Warm lamps on the walls, washing light up and down the plaster. */
    const washMap = canvasTexture(128, 256, (ctx, w, h) => {
        ctx.translate(w / 2, h / 2);
        ctx.scale(1, 2);
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, w / 2);
        g.addColorStop(0, 'rgba(255,196,120,0.75)');
        g.addColorStop(1, 'rgba(255,196,120,0)');
        ctx.fillStyle = g;
        ctx.fillRect(-w / 2, -w / 2, w, w);
    });
    const shade = mat('#fff1d2', { emissive: '#ffc877', emissiveIntensity: 1 });
    const lamps = [];
    const sconce = (x, y, z, ry) => {
        const out = Math.sign(-x) || 0;
        const at = out ? { x: x + out * 0.09, y, z } : { x, y, z: z + 0.09 };
        still.box(out ? 0.06 : 0.12, 0.3, out ? 0.12 : 0.06, P.brass, { x: at.x - out * 0.05, y: y - 0.05, z: at.z - (out ? 0 : 0.05) }, 0.02, noCast);
        root.add(mesh(new THREE.SphereGeometry(0.09, 16, 12), shade, { x: at.x + out * 0.04, y: y + 0.12, z: at.z + (out ? 0 : 0.04) }, { cast: false }));
        const light = wash(washMap, 1.5, 2.6, { x: out ? x + out * 0.035 : x, y: y + 0.1, z: out ? z : z + 0.035, ry }, { opacity: 0.45 });
        root.add(light);
        lamps.push(light);
    };
    [-5.1, -8.1, -11.15, -14.3].forEach((z) => sconce(-5.95, 2.75, z, Math.PI / 2));
    [-5.4, -12.3].forEach((z) => sconce(5.95, 2.75, z, -Math.PI / 2));
    [-3.05, 3.05].forEach((x) => sconce(x, 2.9, -15.94, 0));

    /* A neon sign over the style posters. */
    const neonMap = canvasTexture(768, 192, (ctx, w, h) => {
        ctx.shadowColor = '#ff6a4d';
        ctx.fillStyle = '#ffd9cc';
        [46, 22, 8].forEach((blur) => { ctx.shadowBlur = blur; fitText(ctx, 'LOOK SHARP', w / 2, h / 2 + 4, w - 90, 116, 850, 'condensed'); });
    });
    const neon = wash(neonMap, 2.6, 0.65, { x: -5.92, y: 3.5, z: -2.9, ry: Math.PI / 2 }, { add: false });
    const neonGlow = glow('#ff6a4d', 2.6, { x: -5.6, y: 3.5, z: -2.9 }, 0.22);
    root.add(neon, neonGlow);

    /* A patterned rug under the waiting corner. */
    const rugMap = canvasTexture(256, 384, (ctx, w, h) => {
        ctx.fillStyle = '#7c2b28';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#e4c98a';
        ctx.lineWidth = 6;
        ctx.strokeRect(14, 14, w - 28, h - 28);
        ctx.lineWidth = 2;
        ctx.strokeRect(28, 28, w - 56, h - 56);
        for (let y = 70; y < h - 40; y += 62) {
            for (let x = 64; x < w - 30; x += 64) {
                ctx.beginPath();
                ctx.moveTo(x, y - 20);
                ctx.lineTo(x + 18, y);
                ctx.lineTo(x, y + 20);
                ctx.lineTo(x - 18, y);
                ctx.closePath();
                ctx.stroke();
            }
        }
    });
    root.add(mesh(new THREE.PlaneGeometry(2.6, 4.1), new THREE.MeshStandardMaterial({ map: rugMap, roughness: 1 }), { x: -4.5, y: 0.02, z: -2.9, rx: -Math.PI / 2 }, { cast: false }));

    /* Shade where the floor meets the walls and the walls meet the roof, so the room has depth. */
    const floorShade = fade([[0, 'rgba(12,10,20,0)'], [1, 'rgba(12,10,20,0.55)']]);
    const flat = (w, h, at) => root.add(wash(floorShade, w, h, at, { add: false }));
    flat(15.85, 1.1, { x: -5.4, y: 0.025, z: -8.075, rx: -Math.PI / 2, rz: -Math.PI / 2 });
    flat(15.85, 1.1, { x: 5.4, y: 0.025, z: -8.075, rx: -Math.PI / 2, rz: Math.PI / 2 });
    flat(12, 1.1, { x: 0, y: 0.028, z: -15.4, rx: -Math.PI / 2, rz: 0 });
    [[-5.89, Math.PI / 2], [5.89, -Math.PI / 2]].forEach(([x, ry]) => {
        const top = wash(floorShade, 15.85, 1.5, { x, y: 4.2, z: -8.075, ry }, { add: false, opacity: 0.7 });
        top.rotateZ(Math.PI);
        root.add(top);
    });

    /* The mirrors show a soft picture of the room across from them: a window, the shelves, the chair from behind. */
    const mirrorMap = canvasTexture(384, 496, (ctx, w, h) => {
        const box = (color, x, y, bw, bh, r = 0) => { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, bw, bh, r); ctx.fill(); };
        ctx.filter = 'blur(1.5px)';
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#d8c7a8');
        g.addColorStop(1, '#eadcc0');
        ctx.fillStyle = g;
        ctx.fillRect(-9, -9, w + 18, h + 18);
        /* window */
        box('#5b3a29', 222, 60, 122, 214, [61, 61, 4, 4]);
        box('#bcdcf5', 231, 70, 104, 196, [52, 52, 2, 2]);
        box('#f3dcb4', 231, 206, 104, 60);
        box('#5b3a29', 280, 66, 6, 204);
        box('#5b3a29', 228, 158, 110, 6);
        /* shelves with bottles, a lamp */
        [128, 212].forEach((y, row) => {
            for (let i = 0; i < 7; i++) box(['#2c7fb8', '#c63d32', '#2f7a4f', '#f7f5ef', '#a9581f', '#1c2c49', '#d9a13b'][(i * 3 + row) % 7], 34 + i * 22, y - 30 - (i % 3) * 7, 14, 30 + (i % 3) * 7, 3);
            box('#5b3a29', 24, y, 168, 8);
        });
        ctx.fillStyle = '#fff0c4';
        ctx.beginPath(); ctx.arc(128, 44, 15, 0, Math.PI * 2); ctx.fill();
        /* panelling and floor */
        box('#6b4632', -9, 316, w + 18, 104);
        box('#c69a45', -9, 310, w + 18, 7);
        [20, 146, 272].forEach((x) => { ctx.strokeStyle = '#a87350'; ctx.lineWidth = 4; ctx.strokeRect(x, 336, 94, 60); });
        /* The floor tiles run away to one point, like the real ones. */
        const rows = [420, 437, 461, 497];
        const tile = (y) => (y - 330) * 0.52;
        for (let row = 0; row < 3; row++) for (let i = -9; i < 9; i++) {
            ctx.fillStyle = (i + row) % 2 ? '#2b3a59' : '#e9dcc2';
            ctx.beginPath();
            [[i, row], [i + 1, row], [i + 1, row + 1], [i, row + 1]].forEach(([c, r], n) => ctx[n ? 'lineTo' : 'moveTo'](w / 2 + c * tile(rows[r]), rows[r]));
            ctx.fill();
        }
        /* the chair from behind */
        box('#c9d1d8', 122, 286, 140, 260, 26);
        box('#8a2f28', 134, 298, 116, 260, 22);
        box('#8a2f28', 156, 236, 72, 46, 18);
        box('#c9d1d8', 172, 276, 6, 18); box('#c9d1d8', 206, 276, 6, 18);
        ctx.filter = 'none';
        /* light on the glass */
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        [[30, 52], [112, 18]].forEach(([x, width]) => {
            ctx.beginPath();
            ctx.moveTo(x, h);
            ctx.lineTo(x + width, h);
            ctx.lineTo(x + width + 170, 0);
            ctx.lineTo(x + 170, 0);
            ctx.fill();
        });
    });
    const mirrorMat = new THREE.MeshBasicMaterial({ map: mirrorMap, toneMapped: false });
    [-6.6, -9.6, -12.7].forEach((z) => root.add(mesh(new THREE.PlaneGeometry(1.55, 2), mirrorMat, { x: -5.875, y: 2.5, z, ry: Math.PI / 2 }, { cast: false, receive: false })));

    /* Folded towels at the end of each station. */
    [-6.6, -9.6, -12.7].forEach((z) => towels(still, { x: -5.68, y: 1.38, z: z + 0.82, ry: Math.PI / 2 }, accentMat));

    return {
        setNight(night, dark) {
            const day = (1 - night) * (dark ? 0.15 : 1);
            const lit = dark ? 0.14 : 1;
            skyMat.color.set('#ffffff').lerp(new THREE.Color('#1c2852'), night);
            daylight.forEach(([m, full]) => { m.material.opacity = full * day; });
            lamps.forEach((m) => { m.material.opacity = (0.32 + night * 0.45) * lit; });
            mirrorMat.color.setScalar(dark ? 0.25 : 1 - night * 0.3);
            shade.emissiveIntensity = (0.8 + night * 1.6) * lit;
            neon.material.opacity = dark ? 0.55 : 1;
            neonGlow.material.opacity = (0.18 + night * 0.35) * (dark ? 0.5 : 1);
        },
        update(t) {
            neonGlow.scale.setScalar(2.6 + Math.sin(t * 27) * 0.04);
        },
        refresh() { neonMap.redraw(); },
    };
}
