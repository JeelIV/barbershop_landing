// Inside the shop: waiting bench, front desk, chairs, counter and back wall, one station per chapter.
import { THREE, Builder, PALETTE as P, mat, mesh, group, glow, contact, canvasTexture, fitText, font, boxGeo, cylGeo, ballGeo, squash, bubble } from './kit.js';
import { person, head, hand as fist, bone, tone, standingLegs } from './people.js';
import { buildProps } from './props.js';
import { buildDecor } from './decor.js';
import { SHADES as S, shelfRow, priceTag, disinfectant, clippers, comb, sprayer, tin, bottle, shavingBrush, mug, dryer, tipJar, cardReader, biro, magazine, framed, broom, clippings, hook, handPhone } from './goods.js';
import { barberChair, cashRegister, REGISTER_SCREEN, telephone, washChair } from './fixtures.js';
import { flat, labelMat, litLabelMat, redrawLabels } from './labels.js';
import { houseplant } from './street.js';

const BARBERS = ['Sam', 'Alex', 'Riley'];
const SLOTS = ['1:00 PM', '1:45 PM', '2:30 PM', '3:15 PM', '4:00 PM'];
const BUSY = [[0, 0], [1, 1], [2, 0], [1, 3], [0, 4]];

export function buildInterior(scene) {
    const root = group({});
    scene.add(root);
    const still = new Builder();
    const state = { name: 'Your Barbershop', accent: '#c69a45', client: 'Jordan', time: '2:30 PM', barber: 'Sam', service: 'Skin fade', price: 35, pomade: false, extra: '8.05', total: '43.05', night: 0, receipt: 0, ring: 0, dark: false, act: null, look: 0 };
    const accentMat = mat(state.accent, { roughness: 0.6 });

    /* Room: floor, walls, wainscot and roof beams. Walls do not cast shadows, so daylight gets in. */
    // Old checkerboard tiles: every one a slightly different shade, with fine grout between.
    const tiles = canvasTexture(512, 512, (ctx, w) => {
        const size = w / 4;
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                const dark = (i + j) % 2;
                const shade = ((i * 7 + j * 13) % 5) - 2;
                ctx.fillStyle = dark ? `hsl(218 30% ${23 + shade}%)` : `hsl(39 36% ${82 + shade}%)`;
                ctx.fillRect(i * size, j * size, size, size);
                ctx.strokeStyle = 'rgba(60,45,30,0.35)';
                ctx.lineWidth = 2;
                ctx.strokeRect(i * size + 1, j * size + 1, size - 2, size - 2);
            }
        }
        for (let n = 0; n < 2600; n++) {
            ctx.fillStyle = n % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(40,25,10,0.08)';
            ctx.fillRect((n * 197) % w, (n * 331 + (n % 7) * 53) % w, 2, 2);
        }
    }, { repeat: [4.5, 6] });
    root.add(mesh(new THREE.PlaneGeometry(12, 15.85), new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.24, metalness: 0.06 }), { y: 0.012, z: -8.075, rx: -Math.PI / 2 }, { cast: false }));

    const noCast = { cast: false };
    still.slab(-6.3, -6, 0, 5, -16.3, -0.15, P.plaster, 0, noCast);
    still.slab(6, 6.3, 0, 5, -16.3, -0.15, P.plaster, 0, noCast);
    still.slab(-6.3, 6.3, 0, 5, -16.3, -16, P.plaster, 0, noCast);
    still.slab(-6, 6, 1.2, 5, -16, -15.97, P.brickWall, 0, noCast);
    still.slab(-6, -5.94, 0, 1.15, -16, -0.15, P.walnut, 0, noCast);
    still.slab(5.94, 6, 0, 1.15, -16, -0.15, P.walnut, 0, noCast);
    still.slab(-6, 6, 0, 1.15, -16, -15.94, P.walnut, 0, noCast);
    still.slab(-5.96, -5.9, 1.15, 1.22, -16, -0.15, P.brass, 0, noCast);
    still.slab(5.9, 5.96, 1.15, 1.22, -16, -0.15, P.brass, 0, noCast);
    still.slab(-6, 6, 1.15, 1.22, -15.96, -15.9, P.brass, 0, noCast);
    for (let z = -2.5; z > -16; z -= 4.2) still.slab(-6, 6, 4.88, 5.02, z - 0.1, z + 0.1, P.walnut, 0.02, noCast);

    /* Pendant lamps down the aisle */
    const bulbMat = mat('#fff0cf', { emissive: '#ffc96b', emissiveIntensity: 0.6 });
    const lampHalos = [-3.6, -7.8, -12.4].map((z, i) => {
        const x = i === 1 ? 1.9 : -1.9;
        still.cyl(0.012, 0.012, 1.1, P.black, { x, y: 4.4, z }, 6, noCast);
        still.cyl(0.08, 0.34, 0.26, P.brass, { x, y: 3.75, z }, 24, noCast);
        root.add(mesh(ballGeo(0.11), bulbMat, { x, y: 3.62, z }, { cast: false }));
        const halo = glow('#ffd28a', 1.4, { x, y: 3.6, z }, 0.3);
        root.add(halo);
        return halo;
    });

    /* Ceiling fan */
    const fan = group({ x: 0, y: 4.55, z: -5.8 }, mesh(cylGeo(0.16, 0.16, 0.14), P.brass, {}, noCast));
    for (let i = 0; i < 4; i++) {
        const blade = group({ ry: (i * Math.PI) / 2 }, mesh(boxGeo(1.05, 0.03, 0.22, 0.01), P.walnut, { x: 0.68, rx: 0.12 }, noCast));
        fan.add(blade);
    }
    still.cyl(0.02, 0.02, 0.4, P.black, { x: 0, y: 4.78, z: -5.8 }, 6, noCast);
    root.add(fan);

    /* ---- Waiting corner (booking) ---- */
    still.box(0.78, 0.2, 2.8, P.leather, { x: -5.45, y: 0.52, z: -2.9 }, 0.08);
    still.box(0.2, 0.72, 2.8, P.leather, { x: -5.82, y: 0.98, z: -2.9, rz: 0.1 }, 0.08);
    [-4.15, -1.65].forEach((z) => still.box(0.7, 0.42, 0.09, P.walnut, { x: -5.45, y: 0.21, z }, 0.02));
    still.box(0.14, 0.42, 0.55, accentMat, { x: -5.62, y: 0.9, z: -3.8, rz: 0.25 }, 0.06);
    still.box(0.14, 0.42, 0.55, P.cream, { x: -5.62, y: 0.9, z: -2.1, rz: 0.22 }, 0.06);
    root.add(contact(1.5, 3.4, -5.3, -2.9));
    still.cyl(0.55, 0.55, 0.07, P.walnut, { x: -4.3, y: 0.55, z: -2.9 }, 32);
    still.cyl(0.06, 0.06, 0.55, P.brass, { x: -4.3, y: 0.27, z: -2.9 });
    still.cyl(0.3, 0.33, 0.04, P.brass, { x: -4.3, y: 0.02, z: -2.9 }, 24);
    root.add(contact(1.4, 1.4, -4.3, -2.9));
    magazine(still, { x: -4.44, y: 0.585, z: -3.1, ry: Math.PI / 2 + 0.35 }, 'fades');
    magazine(still, { x: -4.36, y: 0.607, z: -3.04, ry: Math.PI / 2 - 0.12 }, 'sharp');
    mug(still, { x: -4.05, y: 0.585, z: -2.65, ry: -0.7, s: 1.45 });
    const steam = [0, 1, 2, 3].map(() => {
        const s = glow('#ffffff', 0.16, { x: -4.05, y: 0.8, z: -2.65 }, 0.25);
        root.add(s);
        return s;
    });
    /* Three style posters: a profile with its haircut. */
    const posterArt = (bg, fg, label, cut) => canvasTexture(256, 340, (ctx, w, h) => {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = fg;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.moveTo(88, 180);
        ctx.lineTo(160, 180);
        ctx.lineTo(166, 250);
        ctx.lineTo(96, 250);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(124, 138, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(178, 116);
        ctx.lineTo(204, 160);
        ctx.lineTo(176, 166);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        if (cut === 'fade') {
            ctx.moveTo(66, 122);
            ctx.bezierCurveTo(70, 56, 150, 30, 204, 78);
            ctx.bezierCurveTo(182, 88, 160, 92, 130, 92);
            ctx.lineTo(70, 134);
        } else if (cut === 'classic') {
            ctx.moveTo(62, 176);
            ctx.bezierCurveTo(40, 66, 130, 40, 188, 96);
            ctx.bezierCurveTo(150, 92, 124, 108, 118, 130);
            ctx.lineTo(96, 178);
        } else {
            ctx.moveTo(68, 116);
            ctx.bezierCurveTo(84, 62, 150, 62, 184, 104);
            ctx.lineTo(70, 126);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(106, 152);
            ctx.bezierCurveTo(130, 184, 164, 168, 188, 168);
            ctx.bezierCurveTo(188, 236, 112, 232, 100, 168);
        }
        ctx.fill();
        fitText(ctx, label, w / 2, h * 0.87, w - 30, 46, 850, 'condensed');
    });
    [['#1c2c49', '#f1e6d2', 'SKIN FADE', 'fade', -3.9], ['#c63d32', '#fff3e0', 'THE CLASSIC', 'classic', -2.9], ['#d0a54e', '#1c2c49', 'BEARD TRIM', 'beard', -1.9]].forEach(([bg, fg, label, cut, z]) => {
        still.box(0.05, 1.02, 0.8, P.walnut, { x: -5.97, y: 2.4, z }, 0.01, noCast);
        root.add(mesh(new THREE.PlaneGeometry(0.7, 0.92), new THREE.MeshStandardMaterial({ map: posterArt(bg, fg, label, cut) }), { x: -5.93, y: 2.4, z, ry: Math.PI / 2 }, { cast: false }));
    });
    const plant = (x, z, s = 1) => {
        houseplant(still, { x, z, s, ry: x });
        root.add(contact(1.1 * s, 1.1 * s, x, z));
    };
    plant(-5.35, -0.75, 1.1);
    plant(5.4, -1, 1);
    plant(-5.4, -15.2, 1.15);
    plant(5.4, -15.2, 1.15);

    /* A person, built facing +z. Used for Jordan on the bench and Sam with a phone. */
    const jordanBody = person({
        skin: '#c99274', shirt: '#3f6f63', style: 'short', hipY: 0.72, shoulderY: 1.3, headY: 1.63,
        arms: [-1, 1].map((side) => [[side * 0.23, 1.25, 0], [side * 0.29, 0.99, 0.13], [side * 0.085, 1.1, 0.39]]),
        legs: [-1, 1].map((side) => [[side * 0.11, 0.73, 0], [side * 0.14, 0.72, 0.45], [side * 0.14, 0.14, 0.53]]),
    });
    const jordan = group({ x: -5.35, z: -3.65, ry: Math.PI / 2 }, jordanBody.root, handPhone({ y: 1.19, z: 0.42 }));
    root.add(jordan);

    /* ---- Front desk (calendar) ---- */
    still.box(2.3, 0.1, 0.95, P.walnut, { x: 3.7, y: 1.08, z: -5.6 }, 0.03);
    still.box(2.2, 1.02, 0.1, P.navy, { x: 3.7, y: 0.51, z: -5.17 }, 0.03);
    [2.62, 4.78].forEach((x) => still.box(0.1, 1.02, 0.85, P.navy, { x, y: 0.51, z: -5.6 }, 0.03));
    still.box(2.22, 0.06, 0.03, P.brass, { x: 3.7, y: 0.82, z: -5.11 });
    root.add(contact(3, 1.8, 3.7, -5.5));
    const calendarDraw = (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#101a30';
        fitText(ctx, state.name, w / 2, 40, w - 60, 40, 850, 'condensed');
        ctx.fillStyle = state.accent;
        ctx.fillRect(0, 70, w, 8);
        const col = (w - 110) / 3;
        BARBERS.forEach((b, i) => { ctx.fillStyle = '#101a30'; ctx.font = font(30, 800); ctx.textAlign = 'center'; ctx.fillText(b, 100 + col * i + col / 2, 112); });
        SLOTS.forEach((slot, row) => {
            const y = 140 + row * 66;
            ctx.fillStyle = '#e3e8ea';
            ctx.fillRect(10, y, w - 20, 2);
            ctx.fillStyle = '#4f5d75';
            ctx.font = font(22, 650);
            ctx.textAlign = 'left';
            ctx.fillText(slot.replace(' PM', ''), 22, y + 34);
        });
        const block = (c, r, fill, edge) => {
            ctx.fillStyle = fill;
            ctx.fillRect(104 + col * c, 146 + r * 66, col - 8, 56);
            ctx.fillStyle = edge;
            ctx.fillRect(104 + col * c, 146 + r * 66, 8, 56);
        };
        BUSY.forEach(([c, r]) => block(c, r, '#dfe8f4', '#2456a6'));
        const c = BARBERS.indexOf(state.barber);
        const r = SLOTS.indexOf(state.time);
        if (c >= 0 && r >= 0) {
            block(c, r, state.accent, '#101a30');
            ctx.fillStyle = state.accent === '#c69a45' ? '#101a30' : '#fff';
            ctx.font = font(26, 850);
            ctx.textAlign = 'left';
            ctx.fillText(state.client, 120 + col * c, 182 + r * 66, col - 30);
        }
    };
    const calendarMap = canvasTexture(640, 480, calendarDraw);
    const monitor = group({ x: 3.7, y: 1.66, z: -5.7, ry: -0.72 },
        mesh(boxGeo(1.4, 0.98, 0.07, 0.04), P.black),
        mesh(new THREE.PlaneGeometry(1.3, 0.9), new THREE.MeshBasicMaterial({ map: calendarMap, toneMapped: false }), { z: 0.037 }, { cast: false }));
    root.add(monitor);
    monitor.add(
        mesh(cylGeo(0.05, 0.05, 0.2, 12), P.chrome, { x: 0, y: -0.46, z: -0.04 }),
        mesh(cylGeo(0.22, 0.24, 0.03, 24), P.chrome, { x: 0, y: -0.52, z: -0.04 }));
    {
        /* Keyboard and mouse, so it is plainly a computer */
        const b = new Builder();
        b.box(0.52, 0.02, 0.18, S.steel, { x: 0.05, y: -0.515, z: 0.33, rx: 0.05 }, 0.008);
        for (let i = 0; i < 48; i++) b.box(0.034, 0.012, 0.03, P.white, { x: -0.18 + (i % 12) * 0.0415, y: -0.5 + (1.5 - Math.floor(i / 12)) * 0.002, z: 0.272 + Math.floor(i / 12) * 0.038 }, 0, noCast);
        b.add(squash(0.04, 0.8, 0.5, 1.25, 14), P.white, { x: 0.4, y: -0.515, z: 0.34 });
        b.box(0.004, 0.006, 0.026, P.black, { x: 0.4, y: -0.496, z: 0.318 }, 0, noCast);
        b.build(monitor);
    }
    const handset = group({ y: 0.2 });
    const deskPhone = group({ x: 3.1, y: 1.13, z: -5.4, ry: 0.32 });
    {
        const body = new Builder();
        const receiver = new Builder();
        telephone(body, receiver);
        body.build(deskPhone);
        receiver.build(handset);
        handset.position.z = -0.035;
        deskPhone.add(handset);
    }
    root.add(deskPhone);
    const rings = [0, 1, 2].map(() => {
        const ring = mesh(new THREE.TorusGeometry(0.22, 0.008, 8, 40),
            new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
            { x: 3.1, y: 1.28, z: -5.4, rx: Math.PI / 2 }, { cast: false, receive: false });
        root.add(ring);
        return ring;
    });

    /* How much of the right-hand page has been written: a film writes it in front of you. */
    const written = { one: 1, two: 1, circle: 1 };
    const page = (title, rows) => canvasTexture(320, 420, (ctx, w, h) => {
        ctx.fillStyle = '#fbf4e2';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#c63d32';
        ctx.fillRect(58, 0, 3, h);
        ctx.fillStyle = '#1c2c49';
        ctx.font = font(27, 900);
        ctx.textAlign = 'left';
        ctx.fillText(title, 74, 42);
        ctx.strokeStyle = 'rgba(36,86,166,0.3)';
        ctx.lineWidth = 2;
        for (let y = 62; y < h; y += 58) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        rows.forEach(([time, name, crossed, part], i) => {
            const y = 108 + i * 58;
            const k = part ? written[part] : 1;
            ctx.fillStyle = '#4f5d75';
            ctx.font = font(22, 700);
            ctx.fillText(time, 8, y);
            ctx.fillStyle = '#1c2c49';
            ctx.font = `600 ${crossed ? 40 : 34}px "Bradley Hand", "Segoe Script", cursive`;
            ctx.save();
            if (part) {
                ctx.beginPath();
                ctx.rect(70, y - 46, ctx.measureText(name).width * k + 6, 64);
                ctx.clip();
            }
            if (k > 0) ctx.fillText(name, 74, y);
            ctx.restore();
            if (crossed && written.circle > 0) {
                ctx.strokeStyle = '#c63d32';
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.ellipse(160, y - 12, 130, 34, -0.04, 0, Math.PI * 2 * written.circle);
                ctx.stroke();
            }
        });
    });
    const leaf = (map, x) => mesh(new THREE.PlaneGeometry(0.4, 0.52), new THREE.MeshStandardMaterial({ map, roughness: 0.9 }), { x, y: 0.035, rx: -Math.PI / 2 }, { cast: false });
    const clashPage = page('AFTERNOON', [['2:00', ''], ['2:30', 'Jordan', false, 'one'], ['2:30', 'Marcus??', true, 'two'], ['3:00', '']]);
    const pen = group({ x: 0.03, y: 0.05, z: 0.05, ry: 0.4 });
    {
        const b = new Builder();
        biro(b, { s: 0.95 });
        b.build(pen);
    }
    const paperBook = group({ x: 3.75, y: 1.13, z: -5.55, ry: -0.35 },
        mesh(boxGeo(0.88, 0.018, 0.6, 0.008), P.walnut, { y: 0.009 }),
        mesh(boxGeo(0.82, 0.024, 0.53, 0.006), P.white, { y: 0.02 }, noCast), // the other pages
        mesh(boxGeo(0.013, 0.004, 0.62), P.red, { x: 0.004, y: 0.034, z: 0.03 }, noCast), // ribbon
        leaf(page('SATURDAY', [['1:00', 'Marcus'], ['1:45', 'Theo'], ['3:15', 'Devon'], ['4:00', 'Chris']]), -0.205),
        leaf(clashPage, 0.205),
        pen);
    root.add(paperBook);
    still.cyl(0.11, 0.14, 0.04, P.black, { x: 4.62, y: 1.15, z: -5.8 });
    still.cyl(0.012, 0.012, 0.55, P.brass, { x: 4.62, y: 1.42, z: -5.8 });
    still.cyl(0.07, 0.17, 0.16, P.red, { x: 4.55, y: 1.72, z: -5.74, rx: 0.4 }, 24);
    still.ball(0.05, bulbMat, { x: 4.555, y: 1.655, z: -5.715 }, 12, noCast);
    const deskHalo = glow('#ffd690', 0.9, { x: 4.53, y: 1.6, z: -5.68 }, 0.35);
    root.add(deskHalo);

    /* ---- Chairs and mirrors ---- */
    const stations = [-6.6, -9.6, -12.7];
    stations.forEach((z) => {
        still.box(0.08, 2.15, 1.7, P.brass, { x: -5.95, y: 2.5, z }, 0.03, noCast);
        still.box(0.04, 2.0, 1.55, P.mirror, { x: -5.9, y: 2.5, z }, 0, noCast);
        still.box(0.46, 0.08, 2.0, P.walnut, { x: -5.72, y: 1.34, z }, 0.02);
        /* What a barber reaches for, left to right */
        still.within({ x: -5.68, y: 1.38, z, ry: Math.PI / 2 }, () => {
            disinfectant(still, { x: 0.74, z: 0.02, s: 1.35 });
            sprayer(still, { x: 0.52, z: -0.02, ry: 0.35, s: 1.2 });
            tin(still, { x: 0.3, z: 0.06, ry: 0.15, s: 1.1 }, { color: P.navy, label: 'pomade' });
            bottle(still, { x: 0.1, z: -0.02, ry: -0.1, s: 1.2 }, { color: S.green, label: 'tonic' });
            comb(still, { x: -0.04, y: 0.006, z: 0.165, rx: -Math.PI / 2, rz: 0.1, s: 1.15 }, { color: P.red });
            mug(still, { x: -0.13, z: 0.02, ry: 2.6, s: 1.1 }, { color: S.wine, foam: true });
            shavingBrush(still, { x: -0.27, z: 0.05, s: 1.15 });
            still.cyl(0.055, 0.062, 0.03, P.black, { x: -0.47, y: 0.015, z: 0.02 }, 20); // the clippers in their stand
            clippers(still, { x: -0.47, y: 0.022, z: 0.02, ry: 0.25, s: 1.3 }, { cord: false });
            /* The dryer hangs next to the mirror, its cord under it */
            hook(still, { x: -0.955, y: 0.58, z: -0.24 });
            dryer(still, { x: -0.955, y: 0.52, z: -0.13, ry: -0.5, s: 1.1 }, { color: P.red });
        });
        [-0.42, 0, 0.42].forEach((dz) => root.add(mesh(ballGeo(0.085, 18), bulbMat, { x: -5.79, y: 3.74, z: z + dz }, noCast)));
        still.box(0.14, 0.09, 1.2, P.brass, { x: -5.88, y: 3.72, z }, 0.03, noCast);
        const halo = glow('#ffdca0', 1.7, { x: -5.7, y: 3.6, z }, 0.3);
        root.add(halo);
        lampHalos.push(halo);
    });

    const chair = (x, z, ry) => {
        const g = group({ x, z, ry });
        const b = new Builder();
        barberChair(b);
        b.build(g);
        g.add(contact(1.5, 1.5, 0, 0));
        root.add(g);
        return g;
    };
    chair(-4.35, stations[0], 1.35);
    const busyChair = chair(-4.2, stations[1], 1.3);
    const idleChair = chair(-4.35, stations[2], 1.5);

    /* A client under the cape, and a barber at work behind */
    /* The cape: round the neck, over the shoulders and the arms on the rests, down over the knees, falling in folds. */
    const STRIPES = 16;
    const pinstripes = canvasTexture(256, 8, (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(16,20,38,0.55)';
        for (let x = 7; x < w; x += w / STRIPES) ctx.fillRect(x, 0, 2, h);
    }, { repeat: [1, 1] });
    const capeMat = mat(state.accent, { roughness: 0.7, map: pinstripes, side: THREE.DoubleSide });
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
    const cape = mesh(capeGeo, capeMat, { z: 0.0 });
    const clientHead = head({ skin: '#c99274', style: 'fade', beard: true });
    clientHead.position.set(0, 1.77, -0.05);
    const clientLegs = group({});
    {
        const b = new Builder();
        const jeans = tone('#35496e', 0.85);
        const shoe = tone('#e9e3d6', 0.6);
        [-0.15, 0.15].forEach((x) => {
            bone(b, jeans, [x, 0.72, 0.52], [x, 0.36, 0.6], 0.085, 0.066);
            b.box(0.12, 0.1, 0.17, shoe, { x, y: 0.31, z: 0.6, rx: 0.3 }, 0.045);
            b.add(squash(0.066, 0.94, 0.66, 1.3, 14), shoe, { x, y: 0.265, z: 0.7, rx: 0.3 });
            b.box(0.13, 0.024, 0.28, tone('#c63d32', 0.6), { x, y: 0.25, z: 0.645, rx: 0.3 }, 0.01);
        });
        /* Cut hair on the shoulders of the cape */
        for (let i = 0; i < 16; i++) b.add(new THREE.TorusGeometry(0.014, 0.0045, 4, 7, 3.2), tone('#2b1d16', 0.85), { x: (i % 2 ? 1 : -1) * (0.15 + (i % 5) * 0.026), y: 1.528 - (i % 5) * 0.012, z: ((i * 7) % 9 - 4) * 0.018, rx: 1.4, ry: i, rz: i * 2 });
        b.build(clientLegs);
    }
    const client = group({},
        cape,
        mesh(cylGeo(0.07, 0.085, 0.14, 14), P.skin, { y: 1.6, z: -0.05 }),
        mesh(new THREE.TorusGeometry(0.1, 0.024, 8, 24), P.white, { y: 1.575, z: -0.03, rx: Math.PI / 2 }, noCast),
        clientHead,
        clientLegs);
    busyChair.add(client);

    const shirt = '#f3efe6';
    // Beside the chair and turned to the client, so the chair back does not hide the barber.
    const barberBody = person({ skin: '#8d5f46', shirt, style: 'fade', beard: true, apron: '#1b2a4a', wear: 'shirt', towel: '#c63d32', legs: standingLegs() });
    const barber = group({ x: -0.76, z: -0.42, ry: 1.15 }, barberBody.root);
    const arms = [-1, 1].map((side) => {
        const b = new Builder();
        bone(b, tone(shirt), [0, -0.02, 0], [side * 0.02, -0.2, 0.14], 0.078, 0.06);
        bone(b, tone('#8d5f46', 0.62), [side * 0.02, -0.2, 0.14], [-side * 0.1, -0.2, 0.5], 0.048, 0.036);
        fist(b, tone('#8d5f46', 0.62), [-side * 0.1, -0.19, 0.52], side, [-side * 0.12, 0.05, 0.36], 0.9);
        /* Clippers in the right hand, a comb in the left */
        if (side > 0) clippers(b, { x: -0.13, y: -0.285, z: 0.458, rx: 0.7, rz: 0.04, s: 1.6 }, { body: P.white, cord: false }); // blades up, along the side of the head
        else comb(b, { x: 0.13, y: -0.15, z: 0.62, ry: 0.35, rx: -0.5 }, { color: P.red, long: 0.24 });
        const shoulder = group({ x: side * 0.25, y: 1.56, rx: -0.4 });
        b.build(shoulder);
        barber.add(shoulder);
        return shoulder;
    });
    busyChair.add(barber);

    const samBody = person({
        skin: '#8d5f46', shirt, style: 'fade', beard: true, apron: '#1b2a4a', wear: 'shirt', towel: '#c63d32', legs: standingLegs(), grip: 0.8,
        arms: [-1, 1].map((side) => [[side * 0.25, 1.52, 0], [side * 0.31, 1.22, 0.07], [side * 0.08, 1.33, 0.36]]),
    });
    const sam = group({ x: -2.9, z: -8.3, ry: 1.07 }, samBody.root, handPhone({ y: 1.41, z: 0.39 }));
    root.add(sam);
    const samShadow = contact(1, 1, -2.9, -8.3);
    root.add(samShadow);
    const samSays = bubble('“I did 9, not 7.”', { x: 2.6, y: 2.42, z: -11.6 }, 0.95);
    root.add(samSays);

    /* Someone just in from the street, asking for a chair */
    const walkBody = person({
        skin: '#c99274', shirt: '#b4553f', hair: '#6a3f24', style: 'bun', legs: standingLegs(0.14), walking: true, bag: '#7a4a2c',
        arms: [[[-0.25, 1.52, 0], [-0.33, 1.2, 0], [-0.34, 0.9, 0.07]], [[0.25, 1.52, 0], [0.42, 1.3, 0.08], [0.4, 1.58, 0.22]]],
    });
    const walkIn = group({ x: 0.3, z: -3.1, ry: 0.65 }, walkBody.root);
    const walkSays = bubble('“Any time today?”', { x: 0.3, y: 2.4, z: -3.1 }, 0.95);
    const walkShadow = contact(1, 1, 0.3, -3.1);
    walkIn.traverse((o) => { if (o.isMesh) o.castShadow = false; }); // the shadow map is not redrawn while they walk
    root.add(walkIn, walkSays, walkShadow);
    /* In through the door and up to the chairs. */
    const walkPath = new THREE.CatmullRomCurve3([new THREE.Vector3(1.55, 0, 1.1), new THREE.Vector3(1.35, 0, -0.8), new THREE.Vector3(0.3, 0, -3.1)]);

    /* ---- Checkout counter ---- */
    still.box(1.15, 1.1, 2.5, P.navy, { x: 3.95, y: 0.55, z: -10.7 }, 0.05);
    still.box(1.32, 0.09, 2.66, P.marble, { x: 3.95, y: 1.14, z: -10.7 }, 0.03);
    still.box(0.03, 0.09, 2.4, P.brass, { x: 3.36, y: 0.14, z: -10.7 });
    still.box(0.03, 0.06, 2.4, accentMat, { x: 3.36, y: 0.9, z: -10.7 });
    root.add(contact(2.2, 3.4, 3.95, -10.7));
    const till = { x: 3.7, y: 1.185, z: -10.2, ry: -1.05 };
    still.within(till, () => cashRegister(still));
    /* The amount on the register's display */
    const amountMap = canvasTexture(256, 100, (ctx, w, h) => {
        ctx.fillStyle = '#0c1f1a';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#7dffc4';
        fitText(ctx, state.before ? '$0.00' : `$${state.total}`, w / 2, h * 0.56, w - 24, 84, 800, 'normal');
    });
    root.add(group(till, mesh(new THREE.PlaneGeometry(0.225, 0.082), new THREE.MeshBasicMaterial({ map: amountMap, toneMapped: false }), REGISTER_SCREEN, { cast: false })));
    const receiptDraw = (ctx, w, h) => {
        ctx.fillStyle = '#fffdf7';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#101a30';
        fitText(ctx, state.name, w / 2, 44, w - 30, 38, 850, 'condensed');
        ctx.fillRect(20, 78, w - 40, 3);
        ctx.font = font(26, 650, 'semi-condensed');
        ctx.textAlign = 'left';
        /* Every line that makes up the total, so it adds up. */
        const rows = [[state.service, `$${state.price}.00`], ...(state.pomade ? [['Pomade', '$18.00']] : []), ['Tax and tip', `$${state.extra}`]];
        rows.forEach(([label, amount], i) => {
            ctx.textAlign = 'left';
            ctx.fillText(label, 24, 120 + i * 38);
            ctx.textAlign = 'right';
            ctx.fillText(amount, w - 24, 120 + i * 38);
        });
        ctx.textAlign = 'left';
        ctx.fillText('Total', 24, 246);
        ctx.textAlign = 'right';
        ctx.font = font(44, 900);
        ctx.fillText(`$${state.total}`, w - 24, 248);
        ctx.strokeStyle = '#c63d32';
        ctx.lineWidth = 6;
        ctx.strokeRect(w / 2 - 70, 296, 140, 68);
        ctx.fillStyle = '#c63d32';
        fitText(ctx, 'PAID', w / 2, 332, 120, 50, 900, 'condensed');
    };
    const receiptMap = canvasTexture(320, 400, receiptDraw);
    const paperGeo = new THREE.PlaneGeometry(0.42, 0.53);
    paperGeo.translate(0, 0.265, 0);
    const paper = mesh(paperGeo, new THREE.MeshBasicMaterial({ map: receiptMap, side: THREE.DoubleSide, toneMapped: false }), { x: 3.7, y: 1.436, z: -10.2, ry: -1.05, rx: 0 }, { cast: false });
    paper.scale.y = 0.001;
    root.add(paper);
    const slips = group({ x: 3.72, y: 1.19, z: -10.66 });
    const slipKinds = ['slipFade', 'slipCut', 'slipBeard'];
    const slipGeo = slipKinds.map((name) => flat(name, 0.2, 0.144).rotateX(-Math.PI / 2));
    const sheets = Array.from({ length: 22 }, (_, i) => {
        const a = i * 2.39;
        const reach = 0.05 + (i % 5) * 0.045;
        const sheet = mesh(slipGeo[i % 3], labelMat, { x: Math.cos(a) * reach, y: 0.004 + i * 0.0055, z: Math.sin(a) * reach, ry: a * 1.7, rz: ((i % 3) - 1) * 0.05 }, { cast: false });
        slips.add(sheet);
        return { sheet, y: sheet.position.y, rz: sheet.rotation.z };
    });
    const calculator = group({ x: -0.25, y: 0.045, z: 0.04, ry: -0.3 }, mesh(boxGeo(0.2, 0.04, 0.28, 0.015), P.black, {}), mesh(boxGeo(0.15, 0.005, 0.06), mat('#a9c9b4'), { y: 0.022, z: -0.085 }));
    for (let i = 0; i < 12; i++) calculator.add(mesh(boxGeo(0.034, 0.012, 0.032, 0.004), P.cream, { x: -0.05 + (i % 3) * 0.05, y: 0.024, z: -0.015 + Math.floor(i / 3) * 0.042 }));
    calculator.scale.setScalar(1.35);
    slips.add(calculator);
    root.add(slips);
    cardReader(still, { x: 3.52, y: 1.185, z: -10.98, ry: -1.15, s: 1.05 }, litLabelMat);
    tipJar(still, { x: 3.62, y: 1.185, z: -11.5, ry: -1.1 });
    still.within({ x: 4.2, y: 1.185, z: -11.35, ry: -Math.PI / 2 }, () => shelfRow(still, {}, 0.86, 5, 2));
    /* Things to take home, each shelf with its prices */
    [2.1, 2.85].forEach((y, row) => still.within({ x: 5.84, y, z: -10.7, ry: -Math.PI / 2 }, () => {
        still.box(2.6, 0.06, 0.3, P.walnut, {}, 0.01);
        shelfRow(still, { y: 0.03 }, 2.36, 12, row * 3);
        [-0.95, -0.32, 0.32, 0.95].forEach((x, i) => priceTag(still, { x, y: -0.002, z: 0.156 }, ['tag18', 'tag14', 'tag22'][(i + row) % 3]));
        [-1.15, 1.15].forEach((x) => still.box(0.03, 0.16, 0.2, P.brass, { x, y: -0.1, z: -0.04 }, 0.006, noCast));
    }));
    still.within({ x: 5.96, y: 3.42, z: -10.7, ry: -Math.PI / 2 }, () => {
        still.box(1.5, 0.32, 0.04, P.walnut, {}, 0.012, noCast);
        still.add(flat('sale', 0.26, 1.42), labelMat, { z: 0.0215 }, noCast);
    });
    /* The papers every barbershop has on its wall */
    still.within({ x: 5.96, y: 2.55, z: -6.62, ry: -Math.PI / 2 }, () => {
        framed(still, { x: -0.36, y: 0.12 }, 'license', 0.44);
        framed(still, { x: 0.38, y: 0.12 }, 'award', 0.44);
        framed(still, { x: 0, y: -0.4 }, 'dollar', 0.17);
    });

    /* Small striped poles between the mirrors, turning like the one outside */
    const poleMap = canvasTexture(64, 64, (ctx, w, h) => {
        ctx.fillStyle = '#f7f5ef';
        ctx.fillRect(0, 0, w, h);
        [[0, '#c63d32'], [h / 2, '#2456a6']].forEach(([offset, color]) => {
            ctx.fillStyle = color;
            for (let k = -1; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(0, k * h + offset); ctx.lineTo(w, k * h + offset - h); ctx.lineTo(w, k * h + offset - h * 0.76); ctx.lineTo(0, k * h + offset + h * 0.24); ctx.fill(); }
        });
    }, { repeat: [1, 2] });
    const poleMat = new THREE.MeshStandardMaterial({ map: poleMap, emissiveMap: poleMap, emissive: '#ffffff', emissiveIntensity: 0.25, roughness: 0.35 });
    [-8.1, -11.15].forEach((z) => {
        const x = -5.8;
        root.add(mesh(cylGeo(0.085, 0.085, 0.56, 22), poleMat, { x, y: 1.95, z }, noCast));
        [[1.65, 0.11], [2.25, 0.11]].forEach(([y, r]) => still.cyl(r, r, 0.07, P.brass, { x, y, z }, 20, noCast));
        still.ball(0.07, P.brass, { x, y: 2.32, z }, 14, noCast);
        still.ball(0.045, P.brass, { x, y: 1.6, z }, 12, noCast);
        [1.65, 2.25].forEach((y) => still.box(0.16, 0.035, 0.05, P.brass, { x: x - 0.1, y, z }, 0.01, noCast));
    });

    /* Where hair is washed, under the price board; the broom, and what there is to sweep up */
    [-1.05, 1.05].forEach((x) => { still.within({ x, z: -14.95 }, () => washChair(still)); root.add(contact(1.2, 1.9, x, -15.1)); });
    broom(still, { x: -5.78, y: 0, z: -11.2, rz: 0.075, ry: Math.PI / 2 });
    clippings(still, { x: -4.2, y: 0.012, z: -9.6 }, 46, tone('#2b1d16', 0.85));

    /* ---- The back wall: the shop's price board and the clock ---- */
    const boardDraw = (ctx, w, h) => {
        ctx.fillStyle = '#121d35';
        ctx.fillRect(0, 0, w, h);
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#dfbb72';
        ctx.font = font(66, 900);
        ctx.fillText('SERVICES', w / 2, 96);
        ctx.fillStyle = state.accent;
        ctx.fillRect(w / 2 - 80, 118, 160, 6);
        [['Skin fade', 35], ['Haircut', 28], ['Beard trim', 18], ['Hot towel shave', 30]].forEach(([name, price], i) => {
            const y = 204 + i * 76;
            ctx.textAlign = 'left';
            ctx.fillStyle = '#ffffff';
            ctx.font = font(46, 700);
            ctx.fillText(name, 130, y);
            ctx.textAlign = 'right';
            ctx.fillStyle = '#dfbb72';
            ctx.fillText(`$${price}`, w - 130, y);
        });
    };
    const boardMap = canvasTexture(1024, 500, boardDraw);
    still.box(5.1, 2.62, 0.1, P.walnut, { x: 0, y: 2.55, z: -15.94 }, 0.04, noCast);
    const board = mesh(new THREE.PlaneGeometry(4.9, 2.42), new THREE.MeshBasicMaterial({ map: boardMap, toneMapped: false }), { y: 2.55, z: -15.88 }, { cast: false });
    root.add(board);
    const clockMap = canvasTexture(256, 256, (ctx, w) => {
        ctx.fillStyle = '#fbf6ea';
        ctx.beginPath();
        ctx.arc(w / 2, w / 2, w / 2 - 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#101a30';
        for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            ctx.save();
            ctx.translate(w / 2 + Math.sin(a) * 100, w / 2 - Math.cos(a) * 100);
            ctx.rotate(a);
            ctx.fillRect(-4, -12, 8, i % 3 ? 16 : 26);
            ctx.restore();
        }
    });
    root.add(mesh(new THREE.CircleGeometry(0.44, 40), new THREE.MeshBasicMaterial({ map: clockMap, toneMapped: false }), { y: 4.42, z: -15.9 }, { cast: false }));
    still.add(new THREE.TorusGeometry(0.46, 0.045, 10, 48), P.brass, { y: 4.42, z: -15.89 }, noCast);
    const hand = (length, width, z) => {
        const geometry = new THREE.BoxGeometry(width, length, 0.015);
        geometry.translate(0, length / 2 - 0.03, 0);
        const m = mesh(geometry, P.navyDeep, { y: 4.42, z }, noCast);
        root.add(m);
        return m;
    };
    const hourHand = hand(0.24, 0.04, -15.86);
    const minuteHand = hand(0.36, 0.025, -15.84);
    [-4.3, 4.3].forEach((x) => [1.7, 2.45, 3.2].forEach((y, row) => {
        still.box(2.2, 0.06, 0.32, P.walnut, { x, y, z: -15.85 }, 0.01);
        shelfRow(still, { x, y: y + 0.03, z: -15.82, s: 1.35 }, 1.42, 7, row * 2 + (x > 0 ? 3 : 0));
    }));

    const props = buildProps(root, paperBook);
    const decor = buildDecor(root, still, accentMat);
    still.build(root);

    /* Dust in the daylight */
    const dustCount = 160;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSeed = Array.from({ length: dustCount }, () => [(Math.random() - 0.5) * 10, Math.random() * 3.6 + 0.3, -Math.random() * 15 - 0.6, Math.random() * 6]);
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#ffe8bd', size: 0.022, transparent: true, opacity: 0.55, depthWrite: false }));
    dust.frustumCulled = false;
    root.add(dust);

    /* Two warm lights give the room its glow */
    const lights = [-4.5, -11.5].map((z) => {
        const light = new THREE.PointLight('#ffcb85', 8, 13, 1.6);
        light.position.set(0, 3.7, z);
        light.decay = 1.45;
        scene.add(light); // not under root: hiding the room must not change how many lamps the materials count
        return light;
    });

    const redrawScreens = () => { calendarMap.redraw(); receiptMap.redraw(); boardMap.redraw(); amountMap.redraw(); };
    const redrawBubbles = () => { samSays.material.map.redraw(); walkSays.material.map.redraw(); };

    const applyLight = () => {
        const power = state.act?.power ?? (state.dark ? 0.16 : 1);
        lights.forEach((l) => { l.intensity = (10 + state.night * 17) * power; });
        bulbMat.emissiveIntensity = (0.55 + state.night * 1.8) * power;
        lampHalos.forEach((h) => { h.material.opacity = (0.22 + state.night * 0.5) * power; });
        deskHalo.material.opacity = (0.3 + state.night * 0.4) * power;
    };

    return {
        root,
        setShop(name) { state.name = name; redrawScreens(); },
        setAccent(hex) { state.accent = hex; accentMat.color.set(hex); capeMat.color.set(hex); redrawScreens(); },
        setBooking(next) {
            if (['client', 'time', 'barber', 'service', 'price', 'pomade', 'extra', 'total'].every((k) => state[k] === next[k])) return;
            Object.assign(state, next);
            redrawScreens();
        },
        refresh() { redrawLabels(); redrawScreens(); redrawBubbles(); decor.refresh(); },
        setNight(n) { state.night = n; applyLight(); decor.setNight(n, state.dark); },
        /** Who and what is in the room at this point of the day. */
        setRoom({ before, chair: seat, jordan: waiting, sam: standing, walkin, dark }) {
            monitor.visible = board.visible = !before;
            if (state.before !== before) { state.before = before; amountMap.redraw(); }
            paperBook.visible = before;
            slips.visible = before;
            client.visible = barber.visible = seat !== 'empty';
            jordan.visible = waiting;
            // Sam stands by his chair with a phone, or by the counter on payday.
            const payday = standing === 'payday';
            const [x, z, ry] = payday ? [2.6, -11.6, -0.65] : [-2.9, -8.3, 1.07];
            sam.position.set(x, 0, z);
            sam.rotation.y = ry;
            samShadow.position.set(x, samShadow.position.y, z);
            sam.visible = samShadow.visible = Boolean(standing);
            samSays.visible = payday;
            walkIn.visible = walkSays.visible = walkShadow.visible = Boolean(walkin);
            state.here = { payday, walkin: Boolean(walkin) };
            state.dark = Boolean(dark);
            applyLight();
            decor.setNight(state.night, state.dark);
        },
        setRing(k) { state.ring = k; },
        /** What a film scene has people and things doing, or null to leave them to themselves. */
        direct(act) {
            const power = state.act?.power;
            state.act = act;
            if (act?.power !== power) applyLight();

            const next = { one: 1, two: 1, circle: 1, ...act?.page };
            if (Object.keys(next).some((k) => Math.abs(next[k] - written[k]) > 0.012 || (next[k] !== written[k] && (next[k] === 0 || next[k] === 1)))) {
                Object.assign(written, next);
                clashPage.redraw();
            }
            pen.visible = !act?.hands;
            props.direct(act);

            walkSays.visible = Boolean(state.here?.walkin) && !act?.quiet;
            samSays.visible = Boolean(state.here?.payday) && !act?.quiet;
            const walk = act?.walk;
            if (walk === undefined) {
                walkIn.position.set(0.3, 0, -3.1);
                walkIn.rotation.y = 0.65;
                walkBody.legs.forEach((leg) => { leg.rotation.x = 0; });
            } else {
                walkPath.getPointAt(walk, walkIn.position);
                const way = walkPath.getTangentAt(Math.min(walk, 0.999));
                const heading = Math.atan2(way.x, way.z);
                const turn = Math.min(Math.max((walk - 0.82) / 0.18, 0), 1);
                // Coming in, they stop and turn to the barber. Going out, they face the door.
                walkIn.rotation.y = act.back ? heading + Math.PI : heading + (-2.25 - heading) * turn;
                const stride = walk < 1 ? Math.sin(walk * walkPath.getLength() * 6.2) * 0.45 : 0;
                walkBody.legs[0].rotation.x = stride;
                walkBody.legs[1].rotation.x = -stride;
                walkIn.position.y = Math.abs(stride) * 0.04;
            }
            walkShadow.position.set(walkIn.position.x, walkShadow.position.y, walkIn.position.z);

            const drop = act?.drop;
            sheets.forEach(({ sheet, y, rz }, i) => {
                const k = drop === undefined ? 1 : Math.min(Math.max((drop - (i / 22) * 0.72) / 0.28, 0), 1);
                sheet.visible = k > 0;
                sheet.position.y = y + (1 - k * k) * 0.95;
                sheet.rotation.x = (1 - k) * (i % 2 ? 1.3 : -1.1);
                sheet.rotation.z = rz + (1 - k) * (i % 3 - 1) * 0.8;
            });
        },
        setReceipt(k) { paper.scale.y = Math.max(k, 0.001); paper.visible = k > 0.01; },
        setClock(hours) {
            hourHand.rotation.z = -((hours % 12) / 12) * Math.PI * 2;
            minuteHand.rotation.z = -(hours % 1) * Math.PI * 2;
        },
        update(t) {
            fan.rotation.y = t * 2.4;
            const { act } = state;
            const burst = act ? act.ring ?? 0 : state.ring * (Math.sin(t * 3.4) > -0.25 ? 1 : 0.1);
            const busy = act?.snip ?? 1;
            const look = (state.look += ((act?.look ?? 0) - state.look) * 0.25);
            handset.position.y = 0.2 + Math.abs(Math.sin(t * 34)) * 0.035 * burst;
            handset.rotation.z = Math.sin(t * 41) * 0.09 * burst;
            rings.forEach((ring, i) => {
                const spread = (t * 1.1 + i / rings.length) % 1;
                ring.scale.setScalar(0.8 + spread * 1.5);
                ring.position.y = 1.26 + spread * 0.22;
                ring.material.opacity = (1 - spread) * 0.85 * burst;
                ring.visible = burst > 0.02;
            });
            steam.forEach((s, i) => {
                const rise = (t * 0.35 + i / steam.length) % 1;
                s.position.y = 0.78 + rise * 0.55;
                s.position.x = -4.05 + Math.sin(rise * 6 + i) * 0.035;
                s.scale.setScalar(0.09 + rise * 0.18);
                s.material.opacity = (1 - rise) * 0.28;
            });
            idleChair.rotation.y = 1.5 + Math.sin(t * 0.55) * 0.55;
            arms[0].rotation.x = -0.4 + Math.sin(t * 1.9) * 0.09 * busy;
            arms[1].rotation.x = -0.46 + (Math.sin(t * 2.6 + 1) * 0.1 + Math.sin(t * 60) * 0.0035) * busy; // the clippers buzz
            arms[1].rotation.y = Math.sin(t * 0.8) * 0.12 * busy - 0.06;
            poleMap.offset.y = -t * 0.3;
            client.rotation.y = Math.sin(t * 0.5) * 0.04 * busy;
            /* Looking over at the phone: the barber turns body and head, the client only the head. */
            barber.rotation.y = 1.15 - 0.3 * look;
            clientHead.rotation.y = -0.3 * look;
            /* Small movements: nobody stands completely still. */
            jordanBody.head.rotation.set(0.24 + Math.sin(t * 0.9) * 0.05, Math.sin(t * 0.37) * 0.1, 0);
            barberBody.head.rotation.set((0.2 + Math.sin(t * 1.1) * 0.04) * (1 - look), Math.sin(t * 0.55) * 0.12 * (1 - look) - look, 0);
            const no = act?.shake ?? 0; // shaking his head: that is not the number
            samBody.head.rotation.set(0.16 + Math.sin(t * 0.8 + 2) * 0.05, Math.sin(t * 0.43) * 0.14 * (1 - no) + Math.sin(t * 11) * 0.38 * no, 0);
            walkBody.head.rotation.set(Math.sin(t * 1.3) * 0.04, Math.sin(t * 0.7) * 0.2, Math.sin(t * 0.9) * 0.05);
            samBody.root.scale.y = 1 + Math.sin(t * 1.7) * 0.004;
            walkBody.root.scale.y = 1 + Math.sin(t * 1.9 + 1) * 0.004;
            decor.update(t);
            dustSeed.forEach(([x, y, z, p], i) => {
                dustPos[i * 3] = x + Math.sin(t * 0.18 + p) * 0.35;
                dustPos[i * 3 + 1] = y + Math.sin(t * 0.27 + p * 2) * 0.22;
                dustPos[i * 3 + 2] = z + Math.cos(t * 0.15 + p) * 0.3;
            });
            dustGeo.attributes.position.needsUpdate = true;
        },
    };
}
