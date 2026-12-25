// Two places far from the shop where a phone is all it takes to book: a break at work, and the bus. Marcus sits on the same
// spot in both, facing +z (see spots.js), and everything else round that spot is different.
import { THREE, Builder, PALETTE as P, mat, mesh, group, boxGeo, contact, canvasTexture, fitText, detail } from './kit.js';
import { tone } from './people.js';
import { WORK, BUS } from './spots.js';

const plain = { cast: false, receive: false };

export async function buildPlaces(scene, marcus, breathe) {
    const work = await buildWork(breathe);
    await breathe();
    const bus = await buildBus(breathe);
    const sets = { work, bus };
    Object.values(sets).forEach(({ root }) => { root.visible = false; scene.add(root); });

    return {
        /** place: 'work', 'bus' or null for neither. */
        direct(place, t) {
            Object.entries(sets).forEach(([name, { root }]) => { root.visible = name === place; });
            const here = sets[place];
            if (!here) return;
            if (marcus.root.parent !== here.root) here.root.add(marcus.root);
            marcus.vest.visible = place === 'work';
            marcus.update(t, 1);
            here.update?.(t);
        },
    };
}

/* ---- A break at work ---- on a stack of pallets, between the shelves of a warehouse */
async function buildWork(breathe) {
    const root = group({ x: WORK[0], y: WORK[1], z: WORK[2] });
    const b = new Builder();
    const wood = detail(mat('#c09461', { roughness: 0.9 }), 'wood');
    const kraft = [tone('#c99b66'), tone('#b98a56'), tone('#d6ac79')];
    const tape = tone('#e9d9b8', 0.5);
    const label = tone('#f7f5ef');
    const orange = tone('#e8702a', 0.5);
    const blue = tone('#2b5aa8', 0.5);
    const yellow = tone('#f4bd1f', 0.45);
    const red = tone('#c63d32', 0.45);
    const steel = mat('#8d97a3', { roughness: 0.4, metalness: 0.4 });

    b.slab(-7, 7, -0.05, 0, -6, 5, detail(mat('#a3a8ad', { roughness: 0.7 }), 'speckle'), 0, plain);
    b.slab(-7, 7, 0, 6, -6, -5.9, detail(mat('#d5dade'), 'plaster'), 0, plain);
    b.slab(-1.95, -1.83, 0, 0.004, -6, 5, yellow, 0, plain); // the line people walk behind
    b.slab(1.9, 2.02, 0, 0.004, -6, 5, yellow, 0, plain);

    /* The seat: four pallets */
    for (let i = 0; i < 4; i++) {
        const y = 0.152 * i;
        [-0.55, 0, 0.55].forEach((x) => b.box(0.1, 0.09, 0.98, wood, { x, y: y + 0.046, z: -0.12 }, 0.006, plain));
        for (let k = 0; k < 6; k++) b.box(1.3, 0.022, 0.12, wood, { y: y + 0.104, z: -0.55 + k * 0.172 }, 0.004, plain);
        [-0.55, 0.31].forEach((z) => b.box(1.3, 0.02, 0.1, wood, { y: y + 0.01, z }, 0.004, plain));
    }
    root.add(contact(1.9, 1.6, 0, -0.1, 0.008));

    /* Lunch on one side: a red box, open, with a sandwich and an apple. A yellow hard hat on the other. */
    b.within({ x: -0.44, y: 0.572, z: -0.02, ry: 0.3 }, () => {
        b.box(0.3, 0.1, 0.2, red, { y: 0.05 }, 0.02, plain);
        b.box(0.26, 0.012, 0.16, tone('#3a1512'), { y: 0.098 }, 0.004, plain);
        b.box(0.3, 0.19, 0.03, red, { y: 0.18, z: -0.115, rx: -0.25 }, 0.014, plain);
        b.box(0.12, 0.05, 0.11, tone('#e6c58c'), { x: -0.05, y: 0.12 }, 0.016, plain);
        b.box(0.126, 0.014, 0.116, tone('#5d9b4c'), { x: -0.05, y: 0.12 }, 0.004, plain);
        b.ball(0.042, tone('#cf2f2a', 0.3), { x: 0.075, y: 0.13 }, 14, plain);
        b.box(0.006, 0.03, 0.006, P.walnut, { x: 0.075, y: 0.178 }, 0, plain);
    });
    b.within({ x: 0.46, y: 0.572, z: 0.02, ry: 0.5 }, () => {
        const dome = new THREE.SphereGeometry(0.15, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
        dome.scale(0.92, 0.9, 1.1);
        b.add(dome, yellow, { y: 0.03 }, plain);
        b.cyl(0.168, 0.172, 0.018, yellow, { y: 0.03 }, 26, plain);
        b.box(0.2, 0.014, 0.12, yellow, { y: 0.03, z: 0.18 }, 0.006, plain);
        [-0.05, 0, 0.05].forEach((x) => b.add(new THREE.TorusGeometry(0.152, 0.01, 6, 20, Math.PI), yellow, { x, y: 0.03, ry: Math.PI / 2 }, plain));
    });

    await breathe();
    /* Shelves full of boxes: blue posts, orange beams */
    const carton = (w, h, d, at, n) => b.within(at, () => {
        b.box(w, h, d, kraft[n % 3], { y: h / 2 }, 0.012, plain);
        b.box(0.07, h + 0.004, d + 0.004, tape, { y: h / 2 }, 0, plain);
        if (n % 2) b.box(0.17, 0.12, 0.004, label, { x: w * 0.27, y: h * 0.62, z: d / 2 + 0.002 }, 0, plain);
        if (n % 3 === 0) [0, 0.05].forEach((x) => b.box(0.016, 0.1, 0.004, P.black, { x: -w * 0.33 + x, y: h * 0.3, z: d / 2 + 0.002 }, 0, plain));
    });
    const LEVELS = [0.12, 1.42, 2.72, 4.02];
    const bay = (x0, z, turn, seed) => b.within({ x: x0, z, ry: turn }, () => {
        [0, 2.7, 5.4].forEach((x) => [-0.42, 0.42].forEach((dz) => b.box(0.09, 5, 0.07, blue, { x, y: 2.5, z: dz }, 0.01, plain)));
        LEVELS.forEach((y) => {
            [-0.42, 0.42].forEach((dz) => b.box(5.4, 0.11, 0.05, orange, { x: 2.7, y: y - 0.06, z: dz }, 0.01, plain));
            b.box(5.3, 0.02, 0.84, steel, { x: 2.7, y: y - 0.012 }, 0, plain);
        });
        LEVELS.slice(0, 3).forEach((y, row) => {
            let x = 0.12;
            for (let n = seed + row * 5; x < 4.6; n++) {
                const w = 0.52 + ((n * 7) % 5) * 0.09;
                const h = 0.42 + ((n * 5) % 4) * 0.1;
                if ((n * 11) % 7 !== 3) {
                    carton(w, h, 0.62, { x: x + w / 2, y, ry: ((n % 3) - 1) * 0.05 }, n);
                    if (n % 4 === 1) carton(w * 0.8, 0.34, 0.5, { x: x + w / 2, y: y + h, ry: 0.08 }, n + 2);
                }
                x += w + 0.08;
            }
        });
    });
    bay(-3.9, -2.75, 0, 1);
    await breathe();
    bay(2.95, -2.2, -Math.PI / 2 + 0.0001, 4); // the next row, seen from its end
    await breathe();
    bay(-3.3, 3.2, Math.PI / 2, 2);
    await breathe();

    /* On the floor beside: a stack waiting to go, on a hand truck */
    b.within({ x: -1.28, z: -1.25, ry: 0.42 }, () => {
        carton(0.62, 0.46, 0.5, { y: 0.1 }, 1);
        carton(0.56, 0.42, 0.46, { y: 0.56, ry: 0.06 }, 3);
        carton(0.44, 0.32, 0.4, { y: 0.98, ry: -0.08 }, 5);
        [-0.2, 0.2].forEach((x) => b.box(0.035, 1.5, 0.035, red, { x, y: 0.78, z: -0.3 }, 0.01, plain));
        [0.4, 0.85, 1.52].forEach((y) => b.box(0.43, 0.035, 0.035, red, { y, z: -0.3 }, 0.01, plain));
        b.box(0.5, 0.02, 0.42, steel, { y: 0.08 }, 0, plain);
        [-0.27, 0.27].forEach((x) => b.cyl(0.13, 0.13, 0.07, P.black, { x, y: 0.13, z: -0.36, rz: Math.PI / 2 }, 20, plain));
    });
    root.add(contact(1.1, 1, -1.28, -1.25, 0.008));

    /* The clock everybody looks at: ten past one */
    b.box(0.16, 5, 0.16, steel, { x: 0.28, y: 2.5, z: -1.75 }, 0.01, plain);
    for (let i = 0; i < 6; i++) b.box(0.166, 0.13, 0.166, i % 2 ? P.black : yellow, { x: 0.28, y: 0.07 + i * 0.13, z: -1.75 }, 0, plain);
    b.cyl(0.29, 0.29, 0.06, P.black, { x: 0.28, y: 1.92, z: -1.63, rx: Math.PI / 2 }, 32, plain);
    b.build(root);
    await breathe();
    const face = canvasTexture(256, 256, (ctx, w) => {
        ctx.fillStyle = '#fbf8f0';
        ctx.fillRect(0, 0, w, w);
        ctx.translate(w / 2, w / 2);
        ctx.fillStyle = ctx.strokeStyle = '#14182a';
        ctx.lineCap = 'round';
        for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate((i / 12) * Math.PI * 2); ctx.fillRect(-4, -w * 0.45, 8, i % 3 ? 16 : 30); ctx.restore(); }
        const hands = (turn, long, wide) => { ctx.lineWidth = wide; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(turn) * long, -Math.cos(turn) * long); ctx.stroke(); };
        hands(((1 + 10 / 60) / 12) * Math.PI * 2, 62, 13);
        hands((10 / 60) * Math.PI * 2, 92, 8);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
    });
    root.add(mesh(new THREE.CircleGeometry(0.262, 32), new THREE.MeshStandardMaterial({ map: face, roughness: 0.5 }), { x: 0.28, y: 1.92, z: -1.598 }, plain));
    return { root };
}

/* ---- On the bus ---- in the evening, with the town going by */
async function buildBus(breathe) {
    const root = group({ x: BUS[0], y: BUS[1], z: BUS[2] });
    const b = new Builder();
    const [LEFT, RIGHT, FRONT, BACK, ROOF] = [-0.82, 2.02, 3.6, -3.9, 2.36];
    const shell = tone('#e6e4dd', 0.6);
    const seat = detail(mat('#3f8f80', { roughness: 0.95 }), 'speckle');
    const seatBack = tone('#39434f', 0.5);
    const pole = tone('#f6c21c', 0.3);
    const strap = tone('#22252c', 0.7);
    const floor = detail(mat('#4a5059', { roughness: 0.8 }), 'speckle');
    const lights = new THREE.MeshBasicMaterial({ color: '#fff3d6', toneMapped: false });

    b.slab(LEFT, RIGHT, -0.05, 0, BACK, FRONT, floor, 0, plain);
    [0.3, 0.9].forEach((x) => b.slab(x - 0.02, x + 0.02, 0, 0.004, BACK, FRONT, pole, 0, plain));
    b.slab(LEFT, RIGHT, ROOF, ROOF + 0.05, BACK, FRONT, shell, 0, plain);
    [0.02, 1.18].forEach((x) => b.slab(x - 0.07, x + 0.07, ROOF - 0.03, ROOF, BACK + 0.2, FRONT, lights, 0, plain));

    /* Both sides: low wall, tall windows between dark posts, and adverts under the roof */
    [[LEFT, 1], [RIGHT, -1]].forEach(([x, way]) => {
        const [x0, x1] = way > 0 ? [x - 0.06, x] : [x, x + 0.06];
        b.slab(x0, x1, 0, 0.92, BACK, FRONT, shell, 0, plain);
        b.slab(x0, x1, 1.92, ROOF, BACK, FRONT, shell, 0, plain);
        b.slab(x - 0.03, x + 0.03, 0.9, 0.95, BACK, FRONT, strap, 0.01, plain);
        for (let z = BACK + 0.05; z < FRONT; z += 1.35) b.slab(x - 0.045, x + 0.045, 0.92, 1.95, z - 0.05, z + 0.05, strap, 0.01, plain);
        ['#d9533f', '#f2b33d', '#3b8f7a', '#e9e2d2', '#2b5aa8', '#c98a4e'].forEach((color, i) => {
            const z = BACK + 0.7 + i * 1.14;
            b.within({ x: x + way * 0.03, y: 2.13, z, ry: (way * Math.PI) / 2 }, () => {
                b.box(0.9, 0.27, 0.012, tone(color), {}, 0.004, plain);
                b.box(0.4, 0.035, 0.014, P.white, { x: -0.16, y: 0.05 }, 0, plain);
                b.box(0.28, 0.024, 0.014, P.white, { x: -0.22, y: -0.02 }, 0, plain);
                b.cyl(0.08, 0.08, 0.014, P.white, { x: 0.28, rx: Math.PI / 2 }, 18, plain);
            });
        });
    });
    /* The back, with its window */
    b.slab(LEFT, RIGHT, 0, 1.0, BACK - 0.06, BACK, shell, 0, plain);
    b.slab(LEFT, RIGHT, 1.86, ROOF, BACK - 0.06, BACK, shell, 0, plain);
    [LEFT + 0.12, RIGHT - 0.12].forEach((x) => b.slab(x - 0.14, x + 0.14, 1.0, 1.86, BACK - 0.06, BACK, shell, 0, plain));

    await breathe();
    /* Seats in pairs, all facing forward. Marcus has the one by the aisle. */
    const chair = (x, z) => b.within({ x, z }, () => {
        b.box(0.46, 0.1, 0.5, seat, { y: 0.56, z: 0.05 }, 0.045, plain);
        b.box(0.44, 0.05, 0.46, seatBack, { y: 0.49, z: 0.04 }, 0.02, plain);
        b.box(0.45, 0.72, 0.09, seat, { y: 0.93, z: -0.25, rx: -0.1 }, 0.045, plain);
        b.box(0.47, 0.74, 0.05, seatBack, { y: 0.93, z: -0.305, rx: -0.1 }, 0.025, plain);
        b.box(0.34, 0.035, 0.035, pole, { y: 1.33, z: -0.32 }, 0.015, plain);
        [-0.13, 0.13].forEach((dx) => b.box(0.03, 0.06, 0.03, pole, { x: dx, y: 1.3, z: -0.315 }, 0.01, plain));
        b.box(0.07, 0.46, 0.3, seatBack, { y: 0.24, z: 0 }, 0.02, plain);
    });
    [0, -0.98, -1.96, -2.94].forEach((z) => [-0.53, 0, 1.2, 1.72].forEach((x) => chair(x, z)));

    await breathe();
    /* Yellow poles and rails, and the button to stop */
    const rails = [0.3, 0.92];
    rails.forEach((x, i) => {
        b.cyl(0.02, 0.02, FRONT - BACK - 0.3, pole, { x, y: 2.1, z: (FRONT + BACK) / 2, rx: Math.PI / 2 }, 12, plain);
        [-0.4, -2.36].forEach((z) => {
            b.cyl(0.021, 0.021, ROOF, pole, { x, y: ROOF / 2, z: z - i * 0.5 }, 14, plain);
            b.box(0.075, 0.12, 0.05, P.red, { x, y: 1.42, z: z - i * 0.5 + 0.03 }, 0.014, plain);
            b.cyl(0.02, 0.02, 0.012, P.white, { x, y: 1.43, z: z - i * 0.5 + 0.058, rx: Math.PI / 2 }, 14, plain);
        });
    });
    await breathe();
    b.build(root);
    await breathe();
    /* What people hold on to. All of one rail swing together. */
    const swinging = rails.map((x) => {
        const s = new Builder();
        for (let z = -3.3; z < 1.4; z += 0.52) {
            s.box(0.03, 0.2, 0.008, strap, { y: -0.1, z }, 0, plain);
            s.add(new THREE.TorusGeometry(0.062, 0.013, 8, 18), P.white, { y: -0.262, z, ry: 0.35 }, plain);
        }
        const g = group({ x, y: 2.08 });
        s.build(g);
        root.add(g);
        return g;
    });
    /* The sign at the back that says where it stops next */
    const next = canvasTexture(512, 96, (ctx, w, h) => {
        ctx.fillStyle = '#15120c';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ffb02e';
        fitText(ctx, 'NEXT STOP: MAIN ST', w / 2, h / 2 + 3, w - 40, 58, 800, 'condensed');
    });
    root.add(mesh(boxGeo(1.24, 0.27, 0.05, 0.02), strap, { x: 0.62, y: 2.08, z: BACK + 0.04 }, plain),
        mesh(new THREE.PlaneGeometry(1.18, 0.22), new THREE.MeshBasicMaterial({ map: next, toneMapped: false }), { x: 0.62, y: 2.08, z: BACK + 0.07 }, plain));

    await breathe();
    /* The street outside: dusk behind the houses, lamps and shop windows already on. One long picture that runs by. */
    const street = canvasTexture(2048, 512, (ctx, w, h) => {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        [[0, '#5a4f8f'], [0.45, '#e0836a'], [0.75, '#ffc07a']].forEach(([at, color]) => sky.addColorStop(at, color));
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
        const colours = ['#4a3550', '#5b3f4e', '#3d3a5c', '#6a4650', '#453258'];
        for (let x = 0, n = 0; x < w - 20; n++) {
            const wide = Math.min(150 + ((n * 67) % 5) * 26, w - x);
            const tall = 210 + ((n * 41) % 6) * 34;
            ctx.fillStyle = colours[n % 5];
            ctx.fillRect(x, h - tall, wide - 5, tall);
            for (let y = h - tall + 24; y < h - 150; y += 52) for (let k = 0; k * 40 + 34 < wide - 16; k++) {
                ctx.fillStyle = (n * 7 + k * 3 + Math.floor(y / 52) * 5) % 4 < 2 ? '#ffd58a' : '#2c2440';
                ctx.fillRect(x + 16 + k * 40, y, 20, 30);
            }
            /* A shop below: its awning and its lit window */
            ctx.fillStyle = '#ffe2a6';
            ctx.fillRect(x + 12, h - 112, wide - 30, 76);
            ctx.fillStyle = ['#c63d32', '#2f7564', '#2456a6', '#c69a45'][n % 4];
            ctx.fillRect(x + 6, h - 134, wide - 18, 28);
            x += wide;
        }
        ctx.fillStyle = '#2d2838';
        ctx.fillRect(0, h - 36, w, 36);
    }, { repeat: [1, 1] });
    street.wrapS = THREE.RepeatWrapping;
    const passing = new THREE.MeshBasicMaterial({ map: street, fog: false, toneMapped: false });
    const far = new THREE.PlaneGeometry(26, 6.5);
    root.add(mesh(far, passing, { x: -4.4, y: 1.9, z: -3, ry: Math.PI / 2 }, plain));
    const other = street.clone();
    other.repeat.x = -1;
    root.add(mesh(far, new THREE.MeshBasicMaterial({ map: other, fog: false, toneMapped: false }), { x: 5.6, y: 1.9, z: -3, ry: -Math.PI / 2 }, plain));
    root.add(mesh(new THREE.PlaneGeometry(14, 6.5), new THREE.MeshBasicMaterial({ color: '#e59a72', fog: false, toneMapped: false }), { x: 0.6, y: 1.9, z: -15 }, plain));

    return {
        root,
        update(t) {
            /* 26 metres of picture, 9 metres a second */
            street.offset.x = other.offset.x = (-t * 9) / 26;
            root.position.y = BUS[1] + Math.sin(t * 11) * 0.004 + Math.sin(t * 4.3) * 0.006;
            swinging.forEach((g, i) => { g.rotation.z = Math.sin(t * 2.3 + i) * 0.1; });
        },
    };
}
