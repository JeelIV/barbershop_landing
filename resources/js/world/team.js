// Payday, and what comes of it: Alex, your best barber, gives back the key of the shop; the two of you at the counter; nine
// paper slips, one of them on the floor; and Alex crossing the road with two of your clients. The fix needs the same people
// on a good day. And everybody who comes to you with a question.
// Built with the other places, a little at a time. Nothing of it is in the picture until a film asks for it.
import { THREE, Builder, PALETTE as P, mesh, group, glow, contact, canvasTexture, fitText, font, wire } from './kit.js';
import { person, pairOfArms, putApron, tone, standingLegs } from './people.js';
import { handPhone } from './goods.js';
import { ALEX, RILEY } from './marcus.js';

const quiet = { cast: false, receive: false };
const clamp = (v) => Math.min(Math.max(v, 0), 1);
const ease = (k) => k * k * (3 - 2 * k);
const mix = (a, b, k) => a + (b - a) * k;

/** The third chair, and how far it is turned to the camera. */
const ALEX_CHAIR = { at: [-4.35, -12.7], turn: 1.08 };
const [CHAIR_X, CHAIR_Z] = ALEX_CHAIR.at;
/* A place measured from that chair, as if it faced +z. */
const by = (x, z, ry = 0) => {
    const [s, c] = [Math.sin(ALEX_CHAIR.turn), Math.cos(ALEX_CHAIR.turn)];
    return { at: [CHAIR_X + x * c + z * s, CHAIR_Z - x * s + z * c], ry: ALEX_CHAIR.turn + ry };
};
const SPOTS = { chair: by(-0.86, 0.2, 0.42), counter: { at: [2.72, -10.72], ry: Math.PI / 2 } };
const OWNER = { at: [5.08, -10.72], ry: -Math.PI / 2 };
const GRID = [3.83, 1.192, -10.72]; // the slips on the counter: 3 by 3, read from the clients' side
const FLOOR = [2.72, 0.034, -11.02]; // where the ninth one is
/* One hand hangs, the other is held out, palm up: well? */
const ASKING = [
    [[-0.25, 1.52, 0], [-0.33, 1.22, 0.02], [-0.31, 0.94, 0.12]],
    [[0.25, 1.52, 0], [0.36, 1.24, 0.12], [0.3, 1.31, 0.42]],
];
const KEY = [[3.36, 1.5, -10.76], [3.62, 1.2, -10.7]]; // the key of the shop: in Alex's hand, held out to you, and on the counter

export async function buildTeam(scene, breathe) {
    const root = group({});
    root.visible = false;
    scene.add(root);

    /* ---- Alex ---- one body, with a pair of arms for each moment */
    const shirt = '#f3efe6';
    const wear = { skin: ALEX.skin, shirt, wear: 'shirt' };
    const body = person({ ...ALEX, ...wear, mood: 'sorry', trousers: '#2b3550', legs: standingLegs(0.13), walking: true });
    await breathe();
    body.change('happy', { mood: 'content' });
    const both = (from, mid, to) => [-1, 1].map((side) => [from, mid, to].map(([x, y, z]) => [side * x, y, z]));
    const poses = {
        give: pairOfArms({ ...wear, grip: 0.5 }, [
            [[-0.25, 1.52, 0], [-0.33, 1.22, 0.02], [-0.31, 0.94, 0.12]],
            [[0.25, 1.52, 0], [0.35, 1.33, 0.26], [0.05, 1.5, 0.6]],
        ]),
        hold: pairOfArms({ ...wear, grip: 0.8 }, both([0.25, 1.52, 0], [0.31, 1.22, 0.07], [0.085, 1.31, 0.36])),
        walk: pairOfArms(wear, both([0.25, 1.52, 0], [0.33, 1.22, 0], [0.32, 0.93, 0.09])),
        ask: pairOfArms({ ...wear, grip: 0.12 }, ASKING),
    };
    await breathe();
    const alex = group({}, body.root, contact(1, 1, 0, 0));
    Object.values(poses).flat().forEach((arm) => alex.add(arm));

    const apron = group({});
    {
        const b = new Builder();
        putApron(b, '#1b2a4a');
        b.build(apron);
    }
    alex.add(apron);

    /* Payday: an envelope with the money in it */
    const pay = canvasTexture(256, 160, (ctx, w, h) => {
        ctx.fillStyle = '#d9b27a';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(80,50,20,0.35)';
        ctx.lineWidth = 5;
        ctx.strokeRect(5, 5, w - 10, h - 10);
        ctx.fillStyle = '#101a30';
        fitText(ctx, 'PAY', w / 2, h * 0.55, w * 0.7, h * 0.62, 900, 'condensed');
    });
    const envelope = group({ y: 1.4, z: 0.4, rx: -0.5 });
    {
        const b = new Builder();
        b.box(0.24, 0.15, 0.022, tone('#d9b27a', 0.85), {}, 0.006);
        [[-0.045, 0.1, 0.06], [0.03, 0.115, -0.05], [0.075, 0.095, -0.16]].forEach(([x, y, rz], i) => b.box(0.1, 0.13, 0.004, tone(['#7fae7c', '#8dbb88', '#74a372'][i], 0.85), { x, y, z: -0.004 + i * 0.004, rz }));
        b.build(envelope);
    }
    [0.0125, -0.0125].forEach((z) => envelope.add(mesh(new THREE.PlaneGeometry(0.232, 0.142), new THREE.MeshStandardMaterial({ map: pay, roughness: 0.85 }), { z, ry: z > 0 ? 0 : Math.PI }, quiet)));
    const phone = handPhone({ y: 1.41, z: 0.39 });
    alex.add(envelope, phone);

    /* ---- The bag ---- a black duffel with a red trim, over the shoulder and on the back */
    const name = canvasTexture(256, 128, (ctx, w, h) => {
        ctx.fillStyle = '#f7f5ef';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#c63d32';
        ctx.lineWidth = 10;
        ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = '#101a30';
        fitText(ctx, 'ALEX', w / 2, h * 0.55, w * 0.72, h * 0.66, 900, 'condensed');
    });
    const nameMat = new THREE.MeshStandardMaterial({ map: name, roughness: 0.8 });
    const closedBag = group({ x: 0.03, y: 0.98, z: -0.31, rz: -0.1 });
    {
        const b = new Builder();
        const cloth = tone('#23262f', 0.85);
        const trim = tone('#c63d32', 0.6);
        b.box(0.62, 0.3, 0.32, cloth, { y: 0.15 }, 0.09);
        [-0.312, 0.312].forEach((x) => b.box(0.012, 0.2, 0.22, trim, { x, y: 0.15 }, 0.05));
        [-0.17, 0.17].forEach((x) => b.box(0.036, 0.302, 0.328, trim, { x, y: 0.151 }, 0.09)); // the straps run right round it
        [-1, 1].forEach((side) => b.add(wire([[-0.17, 0.24, side * 0.165], [-0.13, 0.378, side * 0.12], [0, 0.43, side * 0.05], [0.13, 0.378, side * 0.12], [0.17, 0.24, side * 0.165]], 0.013, 26, 7), trim)); // two handles
        b.box(0.5, 0.012, 0.02, P.chrome, { y: 0.299 }, 0.004);
        b.build(closedBag);
        [-1, 1].forEach((side) => closedBag.add(mesh(new THREE.PlaneGeometry(0.24, 0.12), nameMat, { y: 0.16, z: side * 0.167, ry: side > 0 ? 0 : Math.PI }, quiet)));
    }
    const strap = group({});
    {
        const b = new Builder();
        const at = [[0.24, 1.14, -0.2], [0.2, 1.3, -0.17], [0.06, 1.5, -0.15], [-0.13, 1.585, -0.06], [-0.15, 1.585, 0.05], [-0.04, 1.45, 0.17], [0.14, 1.22, 0.155], [0.22, 1.1, 0.02], [0.27, 1.08, -0.16]];
        b.add(wire(at, 0.017, 60, 7), tone('#c63d32', 0.6));
        b.build(strap);
    }
    alex.add(closedBag, strap);
    root.add(alex);
    await breathe();

    /* ---- The key of the shop ---- a big one, with Alex's name on the tag, so it is read at a glance */
    const key = group({});
    {
        const b = new Builder();
        /* As it hangs, seen from the front: the ring at the top, a brass key, a smaller one behind it, and the tag. */
        const cut = (color, at, s) => b.within({ ...at, s }, () => {
            b.add(new THREE.TorusGeometry(0.062, 0.017, 10, 30), color, { y: -0.062 });
            b.box(0.026, 0.2, 0.02, color, { y: -0.234 }, 0.006);
            [[0.262, 0.034], [0.29, 0.05], [0.318, 0.036]].forEach(([y, wide]) => b.box(wide, 0.017, 0.016, color, { x: wide / 2 + 0.006, y: -y }, 0.003));
        });
        cut(P.brass, { x: 0.03, y: -0.02, z: 0.014, rz: 0.2 }, 1);
        cut(P.chrome, { x: 0.01, y: -0.02, z: -0.012, rz: 0.62 }, 0.84);
        b.add(new THREE.TorusGeometry(0.042, 0.007, 8, 30), P.chrome, {}); // the ring
        b.box(0.3, 0.15, 0.018, tone('#c63d32', 0.55), { x: -0.115, y: -0.125, z: 0.012, rz: 0.08 }, 0.03);
        b.build(key);
        key.add(mesh(new THREE.PlaneGeometry(0.262, 0.118), nameMat, { x: -0.115, y: -0.125, z: 0.0225, rz: 0.08 }, quiet));
    }
    key.rotation.order = 'YXZ';
    key.rotation.y = Math.PI / 2;
    root.add(key);

    /* ---- You, behind the counter ---- */
    const ownerBody = person({
        skin: '#8d5f46', style: 'fade', beard: true, wear: 'shirt', shirt, apron: '#1b2a4a', towel: '#c63d32', mood: 'sorry', legs: standingLegs(), grip: 0.25,
        arms: [-1, 1].map((side) => [[side * 0.25, 1.52, 0], [side * 0.38, 1.3, 0.1], [side * 0.24, 1.225, 0.44]]),
    });
    ownerBody.change('happy', { mood: 'content' });
    const owner = group({ x: OWNER.at[0], z: OWNER.at[1], ry: OWNER.ry }, ownerBody.root, contact(1, 1, 0, 0));
    root.add(owner);
    await breathe();

    /* ---- Riley, from your first chair ---- */
    const rileyBody = person({ ...RILEY, shirt, wear: 'shirt', apron: '#1b2a4a', towel: '#c63d32', legs: standingLegs(), grip: 0.12, arms: ASKING });
    const riley = group({}, rileyBody.root, contact(1, 1, 0, 0));
    root.add(riley);
    await breathe();

    /* ---- Two of your clients, on their way over the road ---- */
    const swing = both([0.25, 1.52, 0], [0.33, 1.22, 0], [0.32, 0.93, 0.09]);
    const clients = [
        { skin: '#c99274', hair: '#8a5a34', style: 'long', shirt: '#d9a441', trousers: '#2b3550', bag: '#7a4a2c' },
        { skin: '#6f4a36', hair: '#17120f', style: 'short', shirt: '#b4553f', wear: 'hoodie', trousers: '#33353f', shoes: '#f1ece2' },
    ].map((look) => {
        const one = person({ ...look, legs: standingLegs(0.13), walking: true, swing: true, arms: swing });
        const g = group({}, one.root, contact(0.9, 0.9, 0, 0));
        root.add(g);
        return { g, body: one };
    });
    await breathe();

    /* ---- Nine cuts on paper ---- each slip has its number, so everybody can count along */
    const [COLS, ROWS, W, H] = [5, 2, 0.156, 0.196];
    const paper = canvasTexture(COLS * 200, ROWS * 250, (ctx, w, h) => {
        const [cw, ch] = [w / COLS, h / ROWS];
        for (let i = 0; i < 10; i++) {
            ctx.save();
            ctx.translate((i % COLS) * cw, Math.floor(i / COLS) * ch);
            ctx.beginPath();
            ctx.rect(0, 0, cw, ch);
            ctx.clip();
            if (i === 9) { // the place that stays empty
                ctx.strokeStyle = '#ff5a45';
                ctx.lineWidth = 12;
                ctx.setLineDash([30, 20]);
                ctx.strokeRect(12, 12, cw - 24, ch - 24);
                ctx.fillStyle = '#ff5a45';
                fitText(ctx, '9?', cw / 2, ch * 0.53, cw * 0.66, 130, 900, 'condensed');
            } else {
                ctx.fillStyle = ['#fff8e2', '#fdf1d3', '#fffaf0'][i % 3];
                ctx.fillRect(0, 0, cw, ch);
                ctx.fillStyle = '#c63d32';
                ctx.fillRect(0, 0, cw, 46);
                ctx.fillStyle = '#ffffff';
                fitText(ctx, 'CUT', cw / 2, 25, cw * 0.8, 38, 900, 'normal');
                ctx.fillStyle = '#101a30';
                fitText(ctx, i + 1, cw / 2, ch * 0.5, cw * 0.7, 128, 900, 'condensed');
                ctx.font = font(44, 700);
                ctx.fillStyle = '#2456a6';
                ctx.fillText('$35', cw / 2, ch * 0.86);
            }
            ctx.restore();
        }
    });
    const paperMat = new THREE.MeshStandardMaterial({ map: paper, roughness: 0.85, emissiveMap: paper, emissive: '#fff1c4', emissiveIntensity: 0.32, side: THREE.DoubleSide, transparent: true });
    const slip = (i, scale = 1) => {
        const g = new THREE.PlaneGeometry(W * scale, H * scale).rotateX(-Math.PI / 2);
        const uv = g.attributes.uv;
        for (let n = 0; n < uv.count; n++) uv.setXY(n, ((i % COLS) + uv.getX(n)) / COLS, 1 - (Math.floor(i / COLS) + 1 - uv.getY(n)) / ROWS);
        return mesh(g, paperMat, {}, quiet);
    };
    const table = group({ x: GRID[0], y: GRID[1], z: GRID[2], ry: -Math.PI / 2 });
    const cards = Array.from({ length: 9 }, (_, i) => {
        const one = slip(i < 8 ? i : 9);
        const spot = [((i % 3) - 1) * (W + 0.016), (Math.floor(i / 3) - 1) * (H + 0.016)];
        table.add(one);
        return { one, spot, tilt: i < 8 ? ((i * 7) % 5 - 2) * 0.018 : 0 };
    });
    root.add(table);
    /* The ninth: on the floor */
    const lost = slip(8, 1.75);
    const spark = glow('#ffd27a', 0.4, {}, 0.85);
    lost.position.set(...FLOOR);
    lost.rotation.y = -0.73;
    root.add(lost, spark);

    root.traverse((o) => { if (o.isMesh) o.castShadow = false; }); // the shadow map is not redrawn while people move

    let look = null;
    const step = (one, z, x, heading, metres) => {
        const stride = Math.sin(metres * 4.6) * 0.5;
        one.g.position.set(x, Math.abs(stride) * 0.04 - (z > 4.4 && z < 10.2 ? 0.08 : 0), z);
        one.g.rotation.y = heading;
        one.body.legs[0].rotation.x = stride;
        one.body.legs[1].rotation.x = -stride;
        one.body.arms[0].rotation.x = -stride * 0.7;
        one.body.arms[1].rotation.x = stride * 0.7;
    };

    return {
        /**
         * act.team: who and what is there. alex: { spot: 'chair' | 'counter' or at: [x, z] and ry, pose: 'give' | 'hold' | 'walk', reach: how
         * far the hand is over the counter, apron, pay, phone, happy, look: [down, aside], step: metres walked }. key: 0 in the hand, 1 on
         * the counter; sway: how it swings there. owner: { happy, look, ry }. clients: metres walked. dealt: how many slips lie there, 0 to 9. slip: the ninth on the
         * floor. spark: 0 to 1, on its way into the phone. riley, guest: { at: [x, z], ry, look }, standing there with a question.
         */
        direct(act) {
            root.visible = Boolean(act);
            look = act;
            if (!act) return;
            const a = act.alex;
            alex.visible = Boolean(a);
            if (a) {
                const { at, ry } = SPOTS[a.spot] ?? a;
                const stride = a.step === undefined ? 0 : Math.sin(a.step * 4.6) * 0.5;
                const road = at[1] > 4.4 && at[1] < 10.2 ? 0.08 : 0; // it lies a little lower than the pavement
                alex.position.set(at[0], Math.abs(stride) * 0.04 - road, at[1]);
                alex.rotation.y = ry;
                body.legs[0].rotation.x = stride;
                body.legs[1].rotation.x = -stride;
                Object.entries(poses).forEach(([pose, arms]) => arms.forEach((arm) => { arm.visible = pose === (a.pose ?? 'hold'); }));
                poses.walk[0].rotation.x = -stride * 0.7;
                poses.walk[1].rotation.x = stride * 0.7;
                poses.give[1].rotation.x = mix(0.75, 0, ease(clamp(a.reach ?? 0)));
                apron.visible = Boolean(a.apron);
                envelope.visible = Boolean(a.pay);
                phone.visible = Boolean(a.phone);
                closedBag.visible = strap.visible = a.pose === 'walk';
                body.change(a.happy ? 'happy' : '');
            }
            key.visible = act.key !== undefined;
            if (key.visible) { // it swings, falls, and rings on the counter once more
                const k = clamp(act.key);
                const flat = ease(clamp(act.key * 1.15));
                const rings = act.key > 1 && act.key < 1.9 ? 0.02 * Math.sin(((act.key - 1) / 0.9) * Math.PI) : 0;
                key.position.set(mix(KEY[0][0], KEY[1][0], k), mix(KEY[0][1], KEY[1][1], k * k) + rings, mix(KEY[0][2], KEY[1][2], k));
                key.rotation.x = -flat * Math.PI / 2;
                key.rotation.z = (1 - flat) * (act.sway ?? 0);
            }
            owner.visible = Boolean(act.owner);
            if (act.owner) {
                ownerBody.change(act.owner.happy ? 'happy' : '');
                owner.rotation.y = act.owner.ry ?? OWNER.ry;
            }
            riley.visible = Boolean(act.riley);
            if (act.riley) {
                riley.position.set(act.riley.at[0], 0, act.riley.at[1]);
                riley.rotation.y = act.riley.ry;
            }
            clients.forEach(({ g }, i) => { g.visible = act.clients !== undefined || Boolean(i && act.guest); });
            if (act.guest) step(clients[1], act.guest.at[1], act.guest.at[0], act.guest.ry, 0);
            if (act.clients !== undefined) {
                step(clients[0], 2.5 + act.clients, 1.25, 0.06, act.clients);
                step(clients[1], 4 + act.clients, 2.25, -0.04, act.clients + 0.35);
            }
            table.visible = act.dealt !== undefined;
            if (table.visible) cards.forEach(({ one, spot, tilt }, i) => {
                const k = ease(clamp(act.dealt - i));
                one.visible = k > 0;
                one.position.set(spot[0], 0.004 + (1 - k) * 0.32, spot[1] + (1 - k) * 0.2);
                one.rotation.set((1 - k) * 0.9, tilt + (1 - k) * 0.5, 0);
            });
            lost.visible = Boolean(act.slip);
            spark.visible = act.spark > 0 && act.spark < 1;
            if (spark.visible) { // into the phone in Alex's hand, from below and clear of the face
                const [x, z] = SPOTS.chair.at;
                const away = (1 - act.spark) ** 2;
                spark.position.set(x + Math.sin(SPOTS.chair.ry) * 0.4 + away * 1.5, 1.42 - away * 0.9, z + Math.cos(SPOTS.chair.ry) * 0.4 + away * 1.1);
            }
        },
        update(t) {
            if (!look) return;
            const [down, aside] = look.alex?.look ?? [0, 0];
            body.head.rotation.set(down + Math.sin(t * 1.1) * 0.025, aside + Math.sin(t * 0.6) * 0.04, 0);
            const [low, side] = look.owner?.look ?? [0, 0];
            ownerBody.head.rotation.set(low + Math.sin(t * 0.9 + 1) * 0.025, side + Math.sin(t * 0.5 + 2) * 0.05, 0);
            [[rileyBody, look.riley], [clients[1].body, look.guest]].forEach(([one, who], i) => {
                if (who) one.head.rotation.set((who.look?.[0] ?? 0) + Math.sin(t * 1.2 + i) * 0.025, (who.look?.[1] ?? 0) + Math.sin(t * 0.7 + i * 2) * 0.04, 0);
            });
        },
        refresh() { [pay, name, paper].forEach((map) => map.redraw()); },
    };
}
