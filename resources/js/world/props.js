// Things that only exist while a film is playing: two hands writing, one lost slip and a golden thread.
import { THREE, Builder, mesh, group, PALETTE as P } from './kit.js';
import { flat, labelMat } from './labels.js';
import { hand as fist, bone, tone } from './people.js';

const clamp = (v) => Math.min(Math.max(v, 0), 1);

/* A hand holding a pen, built with the pen's tip at the origin. side: 1 comes in from the right, -1 from the left. */
function writingHand(skin, sleeve, side) {
    const b = new Builder();
    const s = tone(skin, 0.62);
    b.add(new THREE.CylinderGeometry(0.006, 0.0025, 0.17, 8), P.black, { x: side * 0.018, y: 0.078, z: 0.026, rx: 0.32, rz: -side * 0.22 });
    fist(b, s, [side * 0.05, 0.075, 0.062], side, [-side * 0.5, -0.3, -0.75], 1.05);
    bone(b, s, [side * 0.055, 0.07, 0.075], [side * 0.15, 0.105, 0.27], 0.028, 0.038);
    bone(b, tone(sleeve), [side * 0.13, 0.1, 0.23], [side * 0.27, 0.17, 0.58], 0.05, 0.062);
    const g = group({});
    b.build(g);
    g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    g.visible = false;
    return g;
}

export function buildProps(root, book) {
    /* ---- Two people writing in one book ---- */
    const hands = [writingHand('#8d5f46', '#f3efe6', 1), writingHand('#c99274', '#c63d32', -1)];
    hands.forEach((h) => book.add(h));
    /* Where each name sits on the page: [first pixel, width, baseline] on the 320 x 420 canvas. */
    const names = [[74, 108, 166], [74, 176, 224]];
    const onPage = (px, py) => [0.205 + (px / 320 - 0.5) * 0.4, (py / 420 - 0.5) * 0.52];

    /* ---- The slip that goes missing ---- */
    const paper = labelMat.clone(); // lit a little, so the eye follows it to the floor
    Object.assign(paper, { emissiveMap: paper.map, emissiveIntensity: 0.45, side: THREE.DoubleSide });
    paper.emissive.set('#fff1c4');
    const lone = mesh(flat('slipFade', 0.29, 0.21).rotateX(-Math.PI / 2), paper, {}, { cast: false });
    lone.visible = false;
    root.add(lone);

    /* ---- A tangle of thread that pulls itself straight, out towards the door ---- */
    const count = 44;
    const way = new THREE.CatmullRomCurve3([[3.6, 1.5, -10.6], [2.3, 1.8, -8.6], [0.8, 1.55, -6], [1.7, 1.75, -3], [1.4, 1.7, 0.2]].map((p) => new THREE.Vector3(...p)));
    const straight = Array.from({ length: count }, (_, i) => way.getPoint(i / (count - 1)));
    const tangle = straight.map((p, i) => {
        const loose = clamp((34 - i) / 8);
        const knot = new THREE.Vector3(3 + Math.sin(i * 1.9) * 0.8, 1.75 + Math.cos(i * 2.7) * 0.48, -10.2 + Math.sin(i * 1.2 + 1) * 0.7);
        return p.clone().lerp(knot, loose);
    });
    const threadMat = new THREE.MeshBasicMaterial({ color: '#ffcf6e', toneMapped: false });
    const thread = mesh(new THREE.BufferGeometry(), threadMat, {}, { cast: false, receive: false });
    thread.visible = false;
    thread.frustumCulled = false;
    root.add(thread);
    let drawn = -1;
    const points = straight.map((p) => p.clone());
    const curve = new THREE.CatmullRomCurve3(points);

    return {
        direct(act) {
            hands.forEach((h, i) => {
                const move = act?.hands?.[i];
                h.visible = Boolean(move) && move.reach > 0.001;
                if (!h.visible) return;
                const [from, width, base] = names[i];
                const [x, z] = onPage(from + width * move.write, base - 8 + Math.sin(move.write * 46) * 5);
                const away = (1 - move.reach) ** 2;
                h.position.set(x + (i ? -0.35 : 0.35) * away, 0.04 + away * 0.3, z + 0.55 * away);
            });

            const fall = act?.lone;
            lone.visible = fall !== undefined;
            if (lone.visible) {
                const k = clamp(fall);
                const flutter = Math.sin(k * 11) * (1 - k);
                lone.position.set(3.36 - 0.6 * Math.min(k * 1.6, 1) + flutter * 0.14, 0.03 + 1.19 * (1 - k ** 1.7), -10.9 - 0.25 * k);
                lone.rotation.set(flutter * 0.9, (k - 1) * 3.6 - 0.6, Math.sin(k * 14) * (1 - k) * 0.8); // lands the right way up for the camera
            }

            const pull = act?.thread;
            thread.visible = Boolean(pull) && pull.grow > 0;
            if (!thread.visible) return;
            if (Math.abs(pull.straight - drawn) > 0.004) {
                drawn = pull.straight;
                points.forEach((p, i) => {
                    p.lerpVectors(tangle[i], straight[i], clamp(drawn * 1.7 - (i / count) * 0.7));
                });
                curve.updateArcLengths();
                thread.geometry.dispose();
                thread.geometry = new THREE.TubeGeometry(curve, 220, 0.016, 6);
            }
            thread.geometry.setDrawRange(0, Math.floor((thread.geometry.index.count / 36) * clamp(pull.grow)) * 36);
        },
    };
}
