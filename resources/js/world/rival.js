// The barber over the road, and Marcus: the client who tries your shop three times and ends up in that chair, or, with a
// booking, in yours. Nothing of it is in the picture until a film asks for it.
import { THREE, Builder, PALETTE as P, mat, mesh, group, glow, contact, canvasTexture, fitText, detail, cylGeo } from './kit.js';
import { person, tone, standingLegs } from './people.js';
import { clientInCape, barberAtWork, snip, capeMat } from './cut.js';
import { SHADES as S, shelfRow, clippings, bottle, sprayer, tin, disinfectant, mug } from './goods.js';
import { barberChair } from './fixtures.js';
import { houseplant } from './street.js';
import { MARCUS, CLOTHES, DRESSED } from './marcus.js';

const noCast = { cast: false };
const quiet = { cast: false, receive: false };
const [LEFT, RIGHT, FRONT, BACK, CEILING] = [-6.2, 2.6, 13.6, 19.9, 3.5];

/** `home` is your own shop's chair and cape, for the day Marcus sits there. */
export function buildRival(scene, home) {
    const shop = group({});
    shop.visible = false;
    scene.add(shop);
    const still = new Builder();

    /* Everything here is green and black, where your own shop is blue, red and gold. */
    const green = detail(mat('#2f7564'), 'plaster');
    const deep = mat('#173f38', { roughness: 0.6 });
    const facade = detail(mat('#1d5448'), 'brick');
    const boards = detail(mat('#a8764c', { roughness: 0.55 }), 'wood');
    const tiles = mat('#eef1ec', { roughness: 0.3 });

    /* The front, with one wide window and a glass door */
    const wall = (x0, x1, y0, y1) => still.slab(x0, x1, y0, y1, FRONT, FRONT + 0.2, facade, 0, noCast);
    const [w0, w1, d0, d1] = [-5.7, 0.95, 1.25, 2.25];
    wall(LEFT, w0, 0, CEILING);
    wall(w0, w1, 0, 0.5);
    wall(w1, d0, 0, CEILING);
    wall(d1, RIGHT, 0, CEILING);
    wall(LEFT, RIGHT, 3.2, 5.3);
    still.slab(LEFT - 0.1, RIGHT + 0.1, 5.3, 5.5, FRONT - 0.25, FRONT + 0.3, P.cream, 0.03, noCast);
    still.slab(w0, w1, 0.5, 3.2, FRONT + 0.09, FRONT + 0.11, P.glass, 0, quiet);
    still.slab(d0, d1, 0.1, 3.2, FRONT + 0.09, FRONT + 0.11, P.glass, 0, quiet);
    [[w0, 0.5, 3.2], [-3.6, 0.5, 3.2], [w1, 0.5, 3.2], [d0, 0, 3.2], [d1, 0, 3.2]].forEach(([x, y0, y1]) => still.slab(x - 0.05, x + 0.05, y0, y1, FRONT - 0.04, FRONT + 0.24, P.black, 0.015, noCast));
    [[w0, w1, 0.5], [w0, w1, 3.2], [d0, d1, 3.2], [d0, d1, 0.12], [d0, d1, 1.05]].forEach(([x0, x1, y]) => still.slab(x0, x1, y - 0.05, y + 0.05, FRONT - 0.04, FRONT + 0.24, P.black, 0.015, noCast));
    const name = canvasTexture(1024, 200, (ctx, w, h) => {
        ctx.fillStyle = '#f7f5ef';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#173f38';
        fitText(ctx, 'BARBERS', w / 2, h / 2 + 8, w - 60, 170, 900, 'normal');
    });
    shop.add(mesh(new THREE.PlaneGeometry(4.9, 0.96), new THREE.MeshStandardMaterial({ map: name, emissiveMap: name, emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.6 }), { x: -2.4, y: 4.2, z: FRONT - 0.03, ry: Math.PI }, quiet));
    /* A plain house fills the rest of the row. */
    still.slab(RIGHT, 4.4, 0, 4.7, FRONT, FRONT + 4, detail(mat('#c8b7a3'), 'brick'), 0, noCast);
    still.slab(-6.6, LEFT, 0, 5, FRONT, FRONT + 4, detail(mat('#c8b7a3'), 'brick'), 0, noCast);
    /* What every barber has by the door */
    const stripes = canvasTexture(64, 64, (ctx, w, h) => {
        ctx.fillStyle = '#f7f5ef';
        ctx.fillRect(0, 0, w, h);
        [[0, '#c63d32'], [h / 2, '#2456a6']].forEach(([offset, color]) => {
            ctx.fillStyle = color;
            for (let k = -1; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(0, k * h + offset); ctx.lineTo(w, k * h + offset - h); ctx.lineTo(w, k * h + offset - h * 0.76); ctx.lineTo(0, k * h + offset + h * 0.24); ctx.fill(); }
        });
    }, { repeat: [1, 2] });
    shop.add(mesh(cylGeo(0.17, 0.17, 1.2, 22), new THREE.MeshStandardMaterial({ map: stripes, emissiveMap: stripes, emissive: '#ffffff', emissiveIntensity: 0.25, roughness: 0.35 }), { x: 1.1, y: 2.1, z: FRONT - 0.3 }, quiet));
    [[1.42, 0.22], [2.78, 0.22]].forEach(([y, r]) => still.cyl(r, r, 0.14, P.chrome, { x: 1.1, y, z: FRONT - 0.3 }, 20, noCast));

    /* The room */
    still.slab(LEFT, RIGHT, -0.05, 0.012, FRONT + 0.2, BACK, boards, 0, noCast);
    still.slab(LEFT, RIGHT, CEILING, CEILING + 0.1, FRONT + 0.2, BACK, mat('#7f9188'), 0, noCast);
    [[LEFT, LEFT + 0.08], [RIGHT - 0.08, RIGHT]].forEach(([x0, x1]) => still.slab(x0, x1, 0, CEILING, FRONT + 0.2, BACK, green, 0, noCast));
    still.slab(LEFT, RIGHT, 0, CEILING, BACK, BACK + 0.1, green, 0, noCast);
    still.slab(LEFT + 0.08, LEFT + 0.12, 0, 1.2, FRONT + 0.2, BACK, tiles, 0, noCast);
    still.slab(LEFT + 0.08, LEFT + 0.16, 1.2, 1.27, FRONT + 0.2, BACK, P.black, 0, noCast);
    /* Along the wall: a mirror with what stands under it, and shelves */
    still.box(0.06, 1.75, 1.5, P.black, { x: LEFT + 0.12, y: 2.4, z: 15.35 }, 0.03, noCast);
    still.box(0.04, 1.62, 1.37, P.mirror, { x: LEFT + 0.15, y: 2.4, z: 15.35 }, 0, noCast);
    still.box(0.42, 0.07, 1.8, deep, { x: LEFT + 0.33, y: 1.36, z: 15.35 }, 0.02, noCast);
    still.within({ x: LEFT + 0.34, y: 1.395, z: 15.35, ry: Math.PI / 2 }, () => {
        disinfectant(still, { x: 0.68, s: 1.3 });
        sprayer(still, { x: 0.42, ry: 0.4, s: 1.2 });
        tin(still, { x: 0.16, z: 0.04, s: 1.15 }, { color: S.wine, label: 'pomade' });
        bottle(still, { x: -0.1, s: 1.25 }, { color: S.green, label: 'tonic' });
        mug(still, { x: -0.4, ry: 2, s: 1.15 }, { color: P.white, foam: true });
        bottle(still, { x: -0.68, s: 1.2 }, { color: S.sea, label: 'tonic' });
    });
    [1.75, 2.4].forEach((y, row) => still.within({ x: LEFT + 0.28, y, z: 17.6, ry: Math.PI / 2 }, () => {
        still.box(1.9, 0.05, 0.3, deep, {}, 0.01, noCast);
        shelfRow(still, { y: 0.03, s: 1.25 }, 1.3, 8, row * 3 + 1);
    }));
    houseplant(still, { x: LEFT + 0.75, z: 14.35, s: 0.85, ry: 1 });
    shop.add(contact(1, 1, LEFT + 0.75, 14.35));
    [[-3.9, 16.2], [-0.6, 16.6]].forEach(([x, z]) => {
        still.cyl(0.012, 0.012, 0.7, P.black, { x, y: 3.15, z }, 6, noCast);
        still.cyl(0.07, 0.3, 0.22, P.black, { x, y: 2.75, z }, 22, noCast);
        shop.add(glow('#ffd890', 0.9, { x, y: 2.62, z }, 0.5));
    });

    /* Marcus in the chair, a fresh cut, and the barber who gave it */
    const seat = group({ x: -2.4, z: 15.4, ry: 0.62 }, contact(1.5, 1.5, 0, 0));
    {
        const b = new Builder();
        barberChair(b, P.black);
        b.build(seat);
    }
    const cape = capeMat('#30343d');
    cape.map = null; // plain black cloth
    const sitting = clientInCape({ ...MARCUS, style: 'fade', shoe: '#f1ece2', sole: '#e9e3d6' }, cape);
    const other = barberAtWork({ skin: '#e3b48f', hair: '#8a3f1d', style: 'short', beard: true, shirt: '#23262e', apron: '#8a4b2a' });
    seat.add(sitting.g, other.g);
    seat.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    shop.add(seat);
    clippings(still, { x: -2.4, y: 0.014, z: 15.4 }, 40, tone(MARCUS.hair, 0.85));
    still.build(shop);

    /* Marcus on foot, in your shop and in front of it: let down, or later with that fresh cut. */
    const body = person({
        ...MARCUS, ...CLOTHES, ...DRESSED, style: 'short', mood: 'sorry', legs: standingLegs(0.14), walking: true, swing: true,
        arms: [-1, 1].map((side) => [[side * 0.25, 1.52, 0], [side * 0.33, 1.22, 0], [side * 0.32, 0.93, 0.09]]),
    });
    body.change('fresh', { style: 'fade', mood: 'content' });
    const marcus = group({}, body.root, contact(0.9, 0.9, 0, 0));
    marcus.traverse((o) => { if (o.isMesh) o.castShadow = false; }); // the shadow map is not redrawn while Marcus walks
    marcus.visible = false;
    scene.add(marcus);
    let look = [0, 0];

    /* The booking at the end of its way: in from the street, through the glass of the locked door and into the computer on the desk. */
    const way = new THREE.CatmullRomCurve3([[1.6, 3.6, 2.6], [1.3, 2.5, 1], [1.25, 1.9, 0], [1.35, 1.75, -2], [2.7, 1.95, -4.3], [3.68, 1.68, -5.62]].map((p) => new THREE.Vector3(...p)));
    const thread = mesh(new THREE.TubeGeometry(way, 120, 0.013, 6), new THREE.MeshBasicMaterial({ color: '#ffcf6e', toneMapped: false }), {}, quiet);
    const spark = glow('#ffd27a', 0.55, {}, 0.95);
    const booking = group({}, thread, spark);
    booking.visible = false;
    scene.add(booking);
    const RING = 36; // corners of the tube's triangles from one of its rings to the next

    let atHome = false;
    /* The same Marcus, the same fresh cut: only the chair and the cape are another barber's. */
    function sit(mine) {
        if (mine === atHome) return;
        atHome = mine;
        (mine ? home.chair : seat).add(sitting.g);
        sitting.g.children[0].material = mine ? home.cape : cape;
    }

    return {
        /** act.rival: the shop is there. act.over: the camera is inside it. act.mine: Marcus sits in your own chair.
            act.marcus: { at: [x, z], ry, step: metres walked, mood: '' or 'fresh', look: [down, aside] }. act.booking: how far it has got. */
        direct(act) {
            shop.visible = Boolean(act?.rival);
            sit(Boolean(act?.mine));
            sitting.g.visible = Boolean(act?.over || act?.mine); // seen from the street, Marcus has already left the chair
            const sent = act?.booking;
            booking.visible = sent !== undefined && sent < 1;
            if (booking.visible) {
                way.getPointAt(sent, spark.position);
                const tail = Math.floor(Math.max(sent * 1.25 - 0.45, 0) * 120);
                thread.geometry.setDrawRange(tail * RING, (Math.floor(sent * 120) - tail) * RING);
            }
            const m = act?.marcus;
            marcus.visible = Boolean(m);
            if (!m) return;
            const stride = Math.sin((m.step ?? 0) * 4.6) * 0.5 * (m.pace ?? 1);
            marcus.position.set(m.at[0], Math.abs(stride) * 0.04, m.at[1]);
            marcus.rotation.y = m.ry;
            body.legs[0].rotation.x = stride;
            body.legs[1].rotation.x = -stride;
            body.arms[0].rotation.x = -stride * 0.7;
            body.arms[1].rotation.x = stride * 0.7;
            body.change(m.mood ?? '');
            look = m.look ?? [0, 0];
        },
        update(t) {
            if (marcus.visible) body.head.rotation.set(look[0] + Math.sin(t * 1.3) * 0.03, look[1] + Math.sin(t * 0.7) * 0.05, 0);
            if (sitting.g.visible) sitting.head.rotation.set(-0.03 + Math.sin(t * 2.1) * 0.04, Math.sin(t * 1.6) * 0.22, 0); // left side, right side: yes
            if (!shop.visible) return;
            stripes.offset.y = -t * 0.3;
            snip(other.arms, t, 0.5);
            other.body.head.rotation.set(0.16, Math.sin(t * 0.8) * 0.08, 0);
        },
    };
}
