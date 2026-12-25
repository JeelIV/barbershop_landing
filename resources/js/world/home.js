// A living room at night, and somebody on the sofa with a phone: Jordan in the long story, Marcus in the short one.
// No real lamps are added: one more light would make every material on the page rebuild itself in the middle of
// the film. The warm floor lamp and the pale light of the phone are worked out inside these materials instead.
import { THREE, Builder, mat, mesh, group, boxGeo, glow, contact, canvasTexture, fitText, detail } from './kit.js';
import { person } from './people.js';
import { houseplant } from './street.js';
import { HOME, WINDOW } from './city.js';

/* The room sits behind the warm window of Jordan's building. Everything below is measured from its floor. */
export const ROOM = new THREE.Vector3(HOME.x, 6, HOME.z - 0.1);

export async function buildHome(scene, seated, breathe) {
    const root = group({ x: ROOM.x, y: ROOM.y, z: ROOM.z });
    root.visible = false;
    scene.add(root);
    const state = { name: 'Your Barbershop', accent: '#c69a45' };

    const lamp = {
        lampAt: { value: new THREE.Vector3(-1.62, 1.7, 1.7).add(ROOM) },
        lampTint: { value: new THREE.Color(1.0, 0.6, 0.3).multiplyScalar(2.0) },
        phoneAt: { value: new THREE.Vector3(0, 1.22, 0.5).add(ROOM) },
        phoneTint: { value: new THREE.Color(0, 0, 0) },
    };
    /* Teaches a material about the two lamps of this room. */
    const lit = (material) => {
        const before = material.onBeforeCompile;
        const key = material.customProgramCacheKey();
        material.onBeforeCompile = (shader, renderer) => {
            before.call(material, shader, renderer);
            Object.assign(shader.uniforms, lamp);
            shader.vertexShader = shader.vertexShader
                .replace('#include <common>', '#include <common>\nvarying vec3 vRoomAt;\nvarying vec3 vRoomFace;')
                .replace('#include <fog_vertex>', '#include <fog_vertex>\nvRoomAt = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvRoomFace = mat3(modelMatrix) * objectNormal;');
            shader.fragmentShader = shader.fragmentShader
                .replace('#include <common>', '#include <common>\nuniform vec3 lampAt, lampTint, phoneAt, phoneTint;\nvarying vec3 vRoomAt;\nvarying vec3 vRoomFace;')
                .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{
    vec3 face = normalize(vRoomFace) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 way = lampAt - vRoomAt;
    float far = length(way);
    totalEmissiveRadiance += diffuseColor.rgb * lampTint * (max(dot(face, way / far), 0.0) * 0.8 + 0.2) / (1.0 + far * far * 0.24);
    way = phoneAt - vRoomAt;
    far = length(way);
    totalEmissiveRadiance += diffuseColor.rgb * phoneTint * max(dot(face, way / far), 0.0) / (1.0 + far * far * 9.0);
}`);
        };
        material.customProgramCacheKey = () => `room ${key}`;
        return material;
    };

    const still = new Builder();
    const soft = { cast: false, receive: false };
    const wall = lit(detail(mat('#6f7f84'), 'plaster'));
    const floor = lit(detail(mat('#8a5c40', { roughness: 0.6 }), 'wood'));
    const ceiling = lit(mat('#c9bfae'));
    const trim = lit(mat('#e7dcc6', { roughness: 0.6 }));
    const walnut = lit(detail(mat('#5b3a29', { roughness: 0.55 }), 'wood'));
    const sofa = lit(detail(mat('#9c4b38', { roughness: 0.9 }), 'speckle'));
    const sofaDeep = lit(detail(mat('#83392c', { roughness: 0.9 }), 'speckle'));
    const mustard = lit(mat('#d9a24e', { roughness: 0.9 }));
    const cloth = lit(mat('#d5c3a2', { roughness: 0.95 }));
    const dark = lit(mat('#262b33', { roughness: 0.5 }));
    const leaf = lit(mat('#3f7d52', { roughness: 0.7 }));
    const pot = lit(mat('#c56f48'));
    const page = [lit(mat('#b9513f')), lit(mat('#3f6f8f')), lit(mat('#d8b56a')), lit(mat('#566b4e'))];

    /* Floor, ceiling and three plain walls */
    still.slab(-3, 3, -0.12, 0, -2.5, 2.5, floor, 0, soft);
    still.slab(-3, 3, 3, 3.12, -2.5, 2.5, ceiling, 0, soft);
    still.slab(-3.12, -3, 0, 3, -2.5, 2.5, wall, 0, soft);
    still.slab(3, 3.12, 0, 3, -2.5, 2.5, wall, 0, soft);
    still.slab(-3, 3, 0, 3, -2.62, -2.5, wall, 0, soft);
    /* The window wall, built round its opening */
    const left = WINDOW.x - ROOM.x - WINDOW.w / 2;
    const right = left + WINDOW.w;
    const sill = WINDOW.y - ROOM.y - WINDOW.h / 2;
    const head = sill + WINDOW.h;
    still.slab(-3, left, 0, 3, 2.5, 2.62, wall, 0, soft);
    still.slab(right, 3, 0, 3, 2.5, 2.62, wall, 0, soft);
    still.slab(left, right, 0, sill, 2.5, 2.62, wall, 0, soft);
    still.slab(left, right, head, 3, 2.5, 2.62, wall, 0, soft);
    still.slab(left - 0.06, right + 0.06, sill - 0.08, sill, 2.42, 2.66, trim, 0.02, soft);
    still.slab(left - 0.06, right + 0.06, head, head + 0.07, 2.45, 2.62, trim, 0.02, soft);
    [left, (left + right) / 2, right].forEach((x) => still.slab(x - 0.03, x + 0.03, sill, head, 2.5, 2.57, trim, 0.01, soft));
    still.slab(left, right, head - 0.46, head - 0.42, 2.5, 2.57, trim, 0.01, soft);
    await breathe();
    /* Curtains and their rod */
    still.cyl(0.018, 0.018, WINDOW.w + 0.9, dark, { x: (left + right) / 2, y: head + 0.16, z: 2.4, rz: Math.PI / 2 }, 10, soft);
    [left - 0.2, right + 0.2].forEach((x) => [-0.13, 0, 0.13].forEach((dx, i) => still.box(0.16, head + 0.1, 0.07, cloth, { x: x + dx, y: (head + 0.1) / 2, z: 2.4 + (i % 2) * 0.03 }, 0.035, soft)));
    /* Skirting */
    still.slab(-3, 3, 0, 0.09, 2.47, 2.5, trim, 0, soft);
    still.slab(-3, -2.97, 0, 0.09, -2.5, 2.5, trim, 0, soft);
    still.slab(2.97, 3, 0, 0.09, -2.5, 2.5, trim, 0, soft);

    /* Sofa: Jordan faces into the room, away from the window */
    still.slab(-1.15, 1.35, 0.1, 0.36, 0.5, 1.45, sofaDeep, 0.08, soft);
    still.slab(-0.98, 0.1, 0.36, 0.62, 0.47, 1.2, sofa, 0.11, soft);
    still.slab(0.12, 1.18, 0.36, 0.62, 0.47, 1.2, sofa, 0.11, soft);
    still.slab(-1.15, 1.35, 0.36, 1.2, 1.18, 1.48, sofaDeep, 0.13, soft);
    still.slab(-0.96, 0.08, 0.6, 1.13, 1.06, 1.3, sofa, 0.11, soft);
    still.slab(0.13, 1.16, 0.6, 1.13, 1.06, 1.3, sofa, 0.11, soft);
    [[-1.33, -0.98], [1.18, 1.53]].forEach(([x0, x1]) => still.slab(x0, x1, 0.1, 0.84, 0.47, 1.46, sofaDeep, 0.14, soft));
    [-1.12, 1.32].forEach((x) => [0.6, 1.36].forEach((z) => still.cyl(0.035, 0.025, 0.1, walnut, { x, y: 0.05, z }, 8, soft)));
    still.box(0.46, 0.42, 0.16, mustard, { x: 0.86, y: 0.85, z: 1.01, rz: -0.14, rx: 0.16 }, 0.08, soft);
    root.add(contact(3.4, 1.7, 0.1, 0.98, 0.028));

    /* Rug */
    const rugMap = canvasTexture(512, 384, (ctx, w, h) => {
        ctx.fillStyle = '#d8c9a8';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#2b3a5c';
        ctx.lineWidth = 22;
        ctx.strokeRect(22, 22, w - 44, h - 44);
        ctx.strokeStyle = '#a4533a';
        ctx.lineWidth = 8;
        ctx.strokeRect(54, 54, w - 108, h - 108);
        ctx.fillStyle = '#2b3a5c';
        for (let x = 110; x < w - 90; x += 74) {
            for (let y = 112; y < h - 92; y += 80) {
                ctx.beginPath();
                ctx.moveTo(x, y - 15);
                ctx.lineTo(x + 15, y);
                ctx.lineTo(x, y + 15);
                ctx.lineTo(x - 15, y);
                ctx.fill();
            }
        }
    });
    const rug = mesh(new THREE.PlaneGeometry(3.4, 2.3), lit(new THREE.MeshStandardMaterial({ map: rugMap, roughness: 1 })), { x: 0, y: 0.012, z: -0.05, rx: -Math.PI / 2 }, { cast: false });
    root.add(rug);

    await breathe();
    /* Side table with a mug, at the arm of the sofa */
    still.cyl(0.33, 0.33, 0.05, walnut, { x: -1.78, y: 0.66, z: 0.68 }, 28, soft);
    still.cyl(0.03, 0.03, 0.62, dark, { x: -1.78, y: 0.34, z: 0.68 }, 10, soft);
    still.cyl(0.2, 0.22, 0.04, dark, { x: -1.78, y: 0.04, z: 0.68 }, 20, soft);
    still.cyl(0.055, 0.05, 0.12, trim, { x: -1.72, y: 0.75, z: 0.62 }, 16, soft);
    still.add(new THREE.TorusGeometry(0.034, 0.009, 8, 16, Math.PI), trim, { x: -1.673, y: 0.75, z: 0.655, ry: -0.6, rz: -Math.PI / 2 }, soft);

    /* Floor lamp: its shade is the light in the room */
    still.cyl(0.19, 0.22, 0.04, dark, { x: -1.72, y: 0.03, z: 1.9 }, 20, soft);
    still.cyl(0.018, 0.018, 1.6, dark, { x: -1.72, y: 0.82, z: 1.9 }, 8, soft);
    root.add(mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.38, 28, 1, true), new THREE.MeshBasicMaterial({ color: '#ffcf8a', side: THREE.DoubleSide, toneMapped: false }), { x: -1.72, y: 1.74, z: 1.9 }, soft));
    const lampGlow = glow('#ffb765', 2.0, { x: -1.7, y: 1.72, z: 1.72 }, 0.42);
    root.add(lampGlow);

    /* Plant by the window */
    houseplant(still, { x: 2.5, z: 1.95, s: 1.05 }, { pot, leaf, dark: leaf, earth: dark, opts: soft });

    await breathe();
    /* Low shelf with books on one side, pictures on the other walls */
    still.slab(-3, -2.66, 0.0, 0.72, -1.2, 0.5, walnut, 0.02, soft);
    for (let i = 0; i < 13; i++) still.box(0.2, 0.24 + (i % 3) * 0.05, 0.07, page[i % 4], { x: -2.8, y: 0.72 + (0.24 + (i % 3) * 0.05) / 2, z: -1.08 + i * 0.085 }, 0.008, soft);
    const art = (colours) => canvasTexture(256, 320, (ctx, w, h) => {
        ctx.fillStyle = colours[0];
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = colours[1];
        ctx.beginPath();
        ctx.arc(w * 0.62, h * 0.36, w * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = colours[2];
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(w * 0.42, h * 0.52);
        ctx.lineTo(w, h * 0.86);
        ctx.lineTo(w, h);
        ctx.fill();
    });
    const frame = (map, w, h, at) => root.add(group(at,
        mesh(boxGeo(w + 0.08, h + 0.08, 0.04, 0.01), walnut, {}, soft),
        mesh(new THREE.PlaneGeometry(w, h), lit(new THREE.MeshStandardMaterial({ map, roughness: 0.9 })), { z: 0.025 }, soft)));
    frame(art(['#e8dcc0', '#c56f48', '#2b3a5c']), 0.6, 0.76, { x: -0.55, y: 1.85, z: -2.47 });
    frame(art(['#2b3a5c', '#d9a24e', '#8fa6a0']), 0.42, 0.54, { x: 0.35, y: 1.74, z: -2.47 });
    frame(art(['#d8c9a8', '#566b4e', '#a4533a']), 0.66, 0.84, { x: -2.97, y: 1.75, z: -0.35, ry: Math.PI / 2 });
    frame(art(['#3f6f8f', '#f1e6d2', '#1c2c49']), 0.7, 0.54, { x: 2.97, y: 1.8, z: -0.3, ry: -Math.PI / 2 });
    /* The front door */
    still.slab(1.55, 2.55, 0, 2.2, -2.5, -2.46, walnut, 0.01, soft);
    still.ball(0.035, trim, { x: 1.68, y: 1.05, z: -2.43 }, 10, soft);

    await breathe();
    still.build(root);
    await breathe();

    /* ---- Jordan ---- the same face and clothes as in the shop */
    const body = person({
        skin: '#c99274', shirt: '#3f6f63', style: 'short', hipY: 0.72, shoulderY: 1.3, headY: 1.63, loose: true,
        arms: [-1, 1].map((side) => [[side * 0.23, 1.25, 0], [side * 0.29, 0.99, 0.13], [side * 0.085, 1.1, 0.39]]),
        legs: [-1, 1].map((side) => [[side * 0.11, 0.73, 0], [side * 0.14, 0.72, 0.45], [side * 0.14, 0.14, 0.53]]),
    });
    await breathe();
    const screenDraw = (ctx, w, h) => {
        ctx.fillStyle = '#f7f3ea';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#101a30';
        ctx.fillRect(0, 0, w, 112);
        ctx.fillStyle = '#f6ecd8';
        fitText(ctx, state.name, w / 2, 62, w - 32, 36, 850, 'condensed');
        ['#e4dccb', '#e4dccb', '#e4dccb'].forEach((color, i) => {
            ctx.fillStyle = color;
            ctx.fillRect(22, 144 + i * 74, w - 44, 56);
            ctx.fillStyle = '#8a8271';
            ctx.fillRect(38, 164 + i * 74, 96 + i * 16, 14);
            ctx.fillRect(w - 80, 164 + i * 74, 40, 14);
        });
        ctx.fillStyle = state.accent;
        ctx.fillRect(22, h - 74, w - 44, 50);
        ctx.fillStyle = '#101a30';
        fitText(ctx, 'Book now', w / 2, h - 48, w - 80, 28, 800, 'condensed');
    };
    const screenMap = canvasTexture(256, 448, screenDraw);
    const screenMat = new THREE.MeshBasicMaterial({ map: screenMap, toneMapped: false, color: '#000000' });
    /* The phone rides with the arms, its screen turned up to Jordan's face. */
    body.shoulders.add(group({ y: 1.19 - body.shoulders.position.y, z: 0.42, rx: 0.55 },
        mesh(boxGeo(0.16, 0.28, 0.022, 0.012), dark, {}, soft),
        mesh(new THREE.PlaneGeometry(0.142, 0.256), screenMat, { z: -0.013, ry: Math.PI }, soft)));
    /* Their own copies of the shared materials, so this room's lamp can light them. */
    const own = new Map();
    const lamplit = (o) => {
        if (!o.isMesh || !o.material.isMeshStandardMaterial || o.material === dark) return;
        if (!own.has(o.material)) own.set(o.material, lit(o.material.clone()));
        o.material = own.get(o.material);
        o.castShadow = false;
    };
    body.root.traverse(lamplit);
    const jordan = group({ z: 0.86, ry: Math.PI }, body.root, contact(0.7, 0.5, 0, 0.45, 0.03));
    const twin = seated.twin();
    twin.root.traverse(lamplit);
    const marcus = group({ z: 0.86, ry: Math.PI }, twin.root, contact(0.7, 0.5, 0, 0.45, 0.03));
    root.add(jordan, marcus);

    const phoneGlow = glow('#a9c8ff', 0.75, { x: 0, y: 1.22, z: 0.46 }, 0);
    root.add(phoneGlow);

    return {
        setShop(name) { state.name = name; screenMap.redraw(); },
        setAccent(hex) { state.accent = hex; screenMap.redraw(); },
        /** What they are doing: lift raises the phone from the lap, screen lights it. marcus: it is Marcus who lives here.
            null leaves the room out. */
        direct(act, t) {
            root.visible = !!act;
            if (!act) return;
            const lift = act.lift ?? 1;
            const screen = act.screen ?? 1;
            const breath = Math.sin(t * 1.7);
            marcus.visible = Boolean(act.marcus);
            jordan.visible = !act.marcus;
            if (act.marcus) twin.update(t, lift);
            body.shoulders.rotation.x = (1 - lift) * 0.5 + breath * 0.008;
            body.head.rotation.set(0.04 + lift * 0.25 + Math.sin(t * 0.8) * 0.02, (1 - lift) * 0.45 + Math.sin(t * 0.33) * 0.04, 0);
            screenMat.color.setScalar(0.03 + screen * 0.97);
            lamp.phoneTint.value.setRGB(0.42, 0.6, 1.0).multiplyScalar(screen * 2.4);
            phoneGlow.material.opacity = screen * 0.16;
        },
    };
}
