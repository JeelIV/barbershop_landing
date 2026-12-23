// The street side: our shop front, the neighbours, and everything that keeps the pavement alive.
import { THREE, Builder, PALETTE as P, mat, mesh, group, glow, contact, canvasTexture, fitText, font, boxGeo, cylGeo, ballGeo, softDot, bubble, detail } from './kit.js';
import { person, standingLegs } from './people.js';

export function buildExterior(scene) {
    const root = group({});
    scene.add(root);
    const state = { name: 'Your Barbershop', accent: '#c69a45', night: 0, flicker: 0, door: 0, closed: false, act: null };
    const accentMat = mat(state.accent, { roughness: 0.6 });
    const still = new Builder();

    /* Ground. The three pale surfaces are kept, so they can sink into the night when the camera leaves the street. */
    const pale = ['#b9ad98', '#d8cdb9', '#c9bda8'].map((color) => detail(mat(color), 'speckle'));
    const paleTint = pale.map((m) => m.color.clone());
    still.slab(-60, 60, -0.3, -0.02, -40, 0.15, pale[0], 0, { cast: false });
    still.slab(-60, 60, -0.25, 0.0, 0.15, 4.2, pale[1], 0, { cast: false });
    still.slab(-60, 60, -0.25, 0.04, 4.2, 4.4, P.stone, 0, { cast: false });
    still.slab(-60, 60, -0.35, -0.08, 4.4, 10.2, P.asphalt, 0, { cast: false });
    still.slab(-60, 60, -0.25, 0.04, 10.2, 10.4, P.stone, 0, { cast: false });
    still.slab(-60, 60, -0.3, -0.01, 10.4, 40, pale[2], 0, { cast: false });
    for (let x = -58; x < 60; x += 2.6) still.box(1.2, 0.02, 0.12, P.cream, { x, y: -0.07, z: 7.3 }, 0, { cast: false });
    for (let x = -12; x <= 12; x += 1.5) still.box(0.025, 0.01, 4, P.stone, { x, y: 0.005, z: 2.15 }, 0, { cast: false });

    /* Our front: walls around the window, the door and the side window */
    const wall = (x0, x1, y0, y1) => still.slab(x0, x1, y0, y1, -0.15, 0.15, P.navy, 0, { cast: false });
    wall(-6, -5.2, 0, 3.4);
    wall(-5.2, -0.4, 0, 0.6);
    wall(-0.4, 0.4, 0, 3.4);
    wall(2.4, 3.1, 0, 3.4);
    wall(3.1, 5.2, 0, 0.9);
    wall(5.2, 6, 0, 3.4);
    wall(-6, 6, 3.4, 5.4);
    still.slab(-6.25, 6.25, 5.4, 5.62, -0.25, 0.35, P.cream, 0.04, { cast: false });
    still.slab(-6.15, 6.15, 5.62, 5.74, -0.2, 0.28, P.brass, 0.03, { cast: false });
    still.slab(-6, 6, 3.4, 3.52, 0.1, 0.24, P.brass, 0.02);

    const frame = (x0, x1, y0, y1) => {
        still.slab(x0 - 0.1, x0 + 0.02, y0, y1, 0.08, 0.22, P.cream, 0.02);
        still.slab(x1 - 0.02, x1 + 0.1, y0, y1, 0.08, 0.22, P.cream, 0.02);
        still.slab(x0 - 0.1, x1 + 0.1, y1 - 0.02, y1 + 0.08, 0.08, 0.24, P.cream, 0.02);
    };
    frame(-5.2, -0.4, 0.6, 3.3);
    frame(0.4, 2.4, 0, 3.3);
    frame(3.1, 5.2, 0.9, 3.3);
    still.slab(-5.32, -0.28, 0.54, 0.66, 0.05, 0.34, P.walnut, 0.03);
    still.slab(2.98, 5.32, 0.84, 0.96, 0.05, 0.34, P.walnut, 0.03);
    [-3.6, -2].forEach((x) => still.box(0.06, 2.7, 0.08, P.cream, { x, y: 1.95, z: 0.04 }));
    still.box(0.06, 2.4, 0.08, P.cream, { x: 4.15, y: 2.1, z: 0.04 });
    still.slab(-5.2, -0.4, 0.66, 3.3, -0.01, 0.01, P.glass, 0, { cast: false, receive: false });
    still.slab(3.1, 5.2, 0.96, 3.3, -0.01, 0.01, P.glass, 0, { cast: false, receive: false });
    [-5.6, 5.6].forEach((x) => {
        still.box(0.34, 3.0, 0.06, P.navyDeep, { x, y: 1.75, z: 0.17 }, 0.03);
    });

    /* Darkness behind the glass, for a film that wants the shop plainly shut. */
    const blindMat = new THREE.MeshBasicMaterial({ color: '#050814', transparent: true, opacity: 0, depthWrite: false });
    const blinds = [[-5.2, -0.4, 0.6, 3.3], [0.45, 2.38, 0.05, 3.2], [3.1, 5.2, 0.9, 3.3]].map(([x0, x1, y0, y1]) => {
        const pane = mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), blindMat, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: -0.06 }, { cast: false, receive: false });
        pane.visible = false;
        root.add(pane);
        return pane;
    });

    /* Sign: the visitor's own name. The second texture is what glows after dark. */
    const signDraw = (glowing) => (ctx, w, h) => {
        ctx.fillStyle = glowing ? '#000' : '#101a30';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = state.accent;
        ctx.lineWidth = 12;
        ctx.shadowColor = state.accent;
        ctx.shadowBlur = glowing ? 34 : 0;
        ctx.strokeRect(20, 20, w - 40, h - 40);
        ctx.fillStyle = glowing ? '#ffe9bd' : '#f6ecd8';
        ctx.shadowBlur = glowing ? 40 : 0;
        ctx.shadowColor = glowing ? '#ffc861' : 'transparent';
        fitText(ctx, state.name.toUpperCase(), w / 2, h / 2 + 8, w - 220, 190, 850, 'condensed');
        ctx.shadowBlur = 0;
        ctx.fillStyle = state.accent;
        [70, w - 70].forEach((x) => { ctx.beginPath(); ctx.arc(x, h / 2, 14, 0, Math.PI * 2); ctx.fill(); });
    };
    const signMap = canvasTexture(1600, 256, signDraw(false));
    const signGlow = canvasTexture(1600, 256, signDraw(true));
    const signMat = new THREE.MeshStandardMaterial({ map: signMap, emissiveMap: signGlow, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.6 });
    const sign = mesh(new THREE.PlaneGeometry(8.4, 1.34), signMat, { y: 4.46, z: 0.18 }, { cast: false });
    root.add(sign);
    const signHalo = glow('#ffc870', 1, { y: 4.46, z: 0.5 }, 0);
    signHalo.scale.set(11, 3.2, 1);
    root.add(signHalo);

    /* Gooseneck lamps over the sign */
    const bulbMat = mat('#fff3d4', { emissive: '#ffd27a', emissiveIntensity: 0.2 });
    const signHalos = [-3, 0, 3].map((x) => {
        still.box(0.04, 0.04, 0.55, P.brass, { x, y: 5.3, z: 0.4 });
        still.cyl(0.08, 0.17, 0.14, P.brass, { x, y: 5.24, z: 0.68, rx: -0.5 });
        root.add(mesh(ballGeo(0.055), bulbMat, { x, y: 5.17, z: 0.7 }, { cast: false }));
        const halo = glow('#ffd89a', 1.1, { x, y: 5.1, z: 0.72 }, 0);
        root.add(halo);
        return halo;
    });

    /* Window lettering */
    const lettering = canvasTexture(1024, 128, (ctx, w, h) => {
        ctx.fillStyle = 'rgba(246,236,216,0.92)';
        fitText(ctx, 'CUTS  ·  SHAVES  ·  BEARDS', w / 2, h / 2, w - 40, 72, 800, 'condensed');
    });
    root.add(mesh(new THREE.PlaneGeometry(3.9, 0.49), new THREE.MeshBasicMaterial({ map: lettering, transparent: true, depthWrite: false }), { x: -2.8, y: 1.55, z: 0.03 }, { cast: false }));

    /* Striped awning with a scalloped edge that stirs in the breeze */
    const stripeDraw = (ctx, w, h) => {
        for (let i = 0; i < 16; i++) {
            ctx.fillStyle = i % 2 ? '#f6ecd8' : state.accent;
            ctx.fillRect((i * w) / 16, 0, w / 16 + 1, h);
        }
    };
    const awningMap = canvasTexture(512, 64, stripeDraw);
    const valanceMap = canvasTexture(1024, 64, (ctx, w, h) => {
        for (let i = 0; i < 16; i++) {
            const x = (i * w) / 16;
            ctx.fillStyle = i % 2 ? '#f6ecd8' : state.accent;
            ctx.beginPath();
            ctx.rect(x, 0, w / 16, h / 2);
            ctx.arc(x + w / 32, h / 2, w / 32, 0, Math.PI);
            ctx.fill();
        }
    });
    const cloth = (map) => new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.9, alphaTest: 0.5 });
    const slope = new THREE.PlaneGeometry(5.3, 1, 1, 1);
    {
        const pos = slope.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const front = pos.getY(i) < 0;
            pos.setXYZ(i, pos.getX(i), front ? 3.36 : 3.86, front ? 1.05 : 0.17);
        }
        slope.computeVertexNormals();
    }
    root.add(mesh(slope, cloth(awningMap), { x: -2.8 }));
    const valance = new THREE.PlaneGeometry(5.3, 0.26, 48, 1);
    const valanceRest = valance.attributes.position.array.slice();
    root.add(mesh(valance, cloth(valanceMap), { x: -2.8, y: 3.23, z: 1.05 }));

    /* The barber pole */
    const poleMap = canvasTexture(128, 128, (ctx, w, h) => {
        ctx.fillStyle = '#f7f5ef';
        ctx.fillRect(0, 0, w, h);
        const band = (offset, color) => {
            ctx.fillStyle = color;
            for (let k = -2; k <= 2; k++) {
                ctx.beginPath();
                ctx.moveTo(0, k * h + offset);
                ctx.lineTo(w, k * h + offset - h);
                ctx.lineTo(w, k * h + offset - h + h * 0.22);
                ctx.lineTo(0, k * h + offset + h * 0.22);
                ctx.fill();
            }
        };
        band(0, '#c63d32');
        band(h * 0.5, '#2456a6');
    }, { repeat: [1, 2] });
    const poleX = 2.75;
    root.add(mesh(cylGeo(0.17, 0.17, 1.2, 24), new THREE.MeshStandardMaterial({ map: poleMap, emissiveMap: poleMap, emissive: '#ffffff', emissiveIntensity: 0.12, roughness: 0.35 }), { x: poleX, y: 2.1, z: 0.45 }));
    root.add(mesh(cylGeo(0.2, 0.2, 1.22, 24), P.glass, { x: poleX, y: 2.1, z: 0.45 }, { cast: false, receive: false }));
    [1.42, 2.78].forEach((y) => still.cyl(0.22, 0.22, 0.14, P.brass, { x: poleX, y, z: 0.45 }));
    still.ball(0.14, P.brass, { x: poleX, y: 2.95, z: 0.45 });
    still.ball(0.08, P.brass, { x: poleX, y: 1.28, z: 0.45 });
    [1.42, 2.78].forEach((y) => still.box(0.08, 0.07, 0.34, P.brass, { x: poleX, y, z: 0.24 }));
    const poleHalo = glow('#ffd9b0', 1.6, { x: poleX, y: 2.1, z: 0.7 }, 0);
    root.add(poleHalo);

    /* Door on its hinge, with the OPEN card */
    const door = group({ x: 0.42 });
    [[0.06, 1.63, 0.12, 3.26], [1.9, 1.63, 0.12, 3.26], [0.98, 3.2, 1.96, 0.12], [0.98, 0.16, 1.96, 0.32], [0.98, 1.1, 1.96, 0.08]]
        .forEach(([x, y, w, h]) => door.add(mesh(boxGeo(w, h, 0.09, 0.015), P.walnut, { x, y }, { cast: false })));
    door.add(mesh(boxGeo(1.8, 2.95, 0.02), P.glass, { x: 0.98, y: 1.72 }, { cast: false, receive: false }));
    door.add(mesh(cylGeo(0.035, 0.035, 0.7), P.brass, { x: 1.7, y: 1.55, z: 0.11 }, { cast: false }));
    let shut = false;
    const openMap = canvasTexture(256, 128, (ctx, w, h) => {
        ctx.fillStyle = shut ? '#101a30' : '#c63d32';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#f6ecd8';
        ctx.lineWidth = 8;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = '#fff';
        fitText(ctx, shut ? 'CLOSED' : 'OPEN', w / 2, h / 2 + 4, w - 40, 82, 900, 'condensed');
    });
    const openCard = group({ x: 0.98, y: 2.5, z: 0.08 }, mesh(new THREE.PlaneGeometry(0.66, 0.33), new THREE.MeshStandardMaterial({ map: openMap, emissiveMap: openMap, emissive: '#ffffff', emissiveIntensity: 0.25 }), { y: -0.28 }, { cast: false }));
    openCard.add(mesh(boxGeo(0.01, 0.16, 0.01), P.brass, { x: -0.2, y: -0.06, rz: -0.35 }), mesh(boxGeo(0.01, 0.16, 0.01), P.brass, { x: 0.2, y: -0.06, rz: 0.35 }));
    door.add(openCard);
    root.add(door);

    /* Pavement furniture */
    const planter = (x, z) => {
        still.cyl(0.22, 0.16, 0.42, P.pot, { x, y: 0.21, z });
        [[0, 0.62, 0, 0.27], [0.12, 0.8, 0.04, 0.17], [-0.12, 0.76, -0.05, 0.18]].forEach(([dx, y, dz, r]) => still.ball(r, P.leaf, { x: x + dx, y, z: z + dz }, 10));
        root.add(contact(0.9, 0.9, x, z, 0.015));
    };
    planter(-0.02, 0.45);
    planter(5.65, 0.5);
    for (const z of [0.62, 0.92]) still.box(1.9, 0.07, 0.24, P.oak, { x: -3.4, y: 0.5, z }, 0.02);
    still.box(1.9, 0.3, 0.06, P.oak, { x: -3.4, y: 0.82, z: 0.46, rx: -0.15 }, 0.02);
    [-4.2, -2.6].forEach((x) => still.box(0.08, 0.5, 0.5, P.black, { x, y: 0.25, z: 0.74 }, 0.02));
    root.add(contact(2.4, 0.9, -3.4, 0.76, 0.015));

    /* Flowers under the side window */
    still.box(2.1, 0.22, 0.26, P.walnut, { x: 4.15, y: 0.72, z: 0.34 }, 0.04);
    const bloom = [mat('#e0573f'), mat('#f2b134'), mat('#f4ead8')];
    for (let i = 0; i < 26; i++) {
        const x = 3.2 + (i % 13) * 0.158;
        still.ball(0.075, i % 2 ? P.leaf : P.leafDark, { x, y: 0.86 + (i % 3) * 0.025, z: 0.3 + (i % 2) * 0.1 }, 8);
        still.ball(0.038, bloom[i % 3], { x: x + 0.04, y: 0.93 + (i % 4) * 0.022, z: 0.34 + (i % 2) * 0.09 }, 8);
    }

    /* A string of small bulbs under the roof line: faint by day, warm after dark */
    const fairyMat = mat('#fff1cf', { emissive: '#ffc766', emissiveIntensity: 0.25 });
    const fairyHalos = [];
    for (let i = 0; i <= 36; i++) {
        const x = -5.9 + i * 0.328;
        const y = 3.34 - Math.abs(Math.sin((i / 6) * Math.PI)) * 0.13;
        if (x > -5.5 && x < -0.1) continue; // the awning hangs here
        root.add(mesh(ballGeo(0.032, 8), fairyMat, { x, y, z: 0.3 }, { cast: false }));
        if (i % 2) continue;
        const halo = glow('#ffcf80', 0.36, { x, y, z: 0.34 }, 0);
        fairyHalos.push(halo);
        root.add(halo);
    }

    const boardMap = canvasTexture(256, 320, (ctx, w, h) => {
        ctx.fillStyle = '#182238';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#f6ecd8';
        fitText(ctx, 'WALK-INS', w / 2, h * 0.34, w - 30, 74, 850, 'condensed');
        fitText(ctx, 'WELCOME', w / 2, h * 0.56, w - 30, 74, 850, 'condensed');
        ctx.fillStyle = '#d0a54e';
        ctx.fillRect(40, h * 0.73, w - 80, 8);
    });
    root.add(group({ x: 3.95, y: 0.55, z: 1.5, ry: -0.3 },
        mesh(boxGeo(0.72, 0.96, 0.05, 0.02), P.walnut, { rx: -0.16 }),
        mesh(new THREE.PlaneGeometry(0.62, 0.82), new THREE.MeshStandardMaterial({ map: boardMap }), { z: 0.035, rx: -0.16 }, { cast: false })));
    root.add(contact(1.1, 0.8, 3.95, 1.5, 0.015));

    /* Lamp posts */
    const lampMat = mat('#fff1c9', { emissive: '#ffcf73', emissiveIntensity: 0.1 });
    const lampHalos = [-7.4, 7.4].map((x) => {
        still.cyl(0.07, 0.11, 3.6, P.black, { x, y: 1.8, z: 3.7 });
        still.cyl(0.26, 0.14, 0.14, P.black, { x, y: 4.02, z: 3.7 });
        root.add(mesh(cylGeo(0.14, 0.11, 0.3), lampMat, { x, y: 3.8, z: 3.7 }, { cast: false }));
        root.add(contact(0.9, 0.9, x, 3.7, 0.015));
        const halo = glow('#ffcf80', 2.4, { x, y: 3.8, z: 3.75 }, 0);
        root.add(halo);
        return halo;
    });

    /* A tree that drops the odd leaf */
    still.cyl(0.14, 0.22, 2.4, P.walnut, { x: -8.9, y: 1.2, z: 2.1 });
    const crown = new THREE.IcosahedronGeometry(1, 1);
    [[-8.9, 3.3, 2.1, 1.15], [-9.6, 2.9, 2.0, 0.75], [-8.2, 2.8, 2.3, 0.8], [-8.8, 4.1, 1.9, 0.75]]
        .forEach(([x, y, z, s], i) => {
            const clump = mesh(crown, i % 2 ? P.leafDark : P.leaf, { x, y, z });
            clump.scale.setScalar(s);
            root.add(clump);
        });
    root.add(contact(3, 2.2, -8.9, 2.2, 0.015));
    still.cyl(0.12, 0.19, 2.2, P.walnut, { x: 9.4, y: 1.1, z: 2.0 });
    [[9.4, 3.05, 2.0, 1.0], [10.0, 2.7, 2.1, 0.7], [8.85, 2.65, 2.2, 0.66], [9.45, 3.75, 1.9, 0.66]]
        .forEach(([x, y, z, s], i) => {
            const clump = mesh(crown, i % 2 ? P.leaf : P.leafDark, { x, y, z });
            clump.scale.setScalar(s);
            root.add(clump);
        });
    root.add(contact(2.6, 2, 9.4, 2.1, 0.015));
    const leafCount = 26;
    const leafGeo = new THREE.BufferGeometry();
    const leafPos = new Float32Array(leafCount * 3);
    const leafSeed = Array.from({ length: leafCount }, () => [Math.random(), Math.random(), Math.random()]);
    leafGeo.setAttribute('position', new THREE.BufferAttribute(leafPos, 3));
    const leaves = new THREE.Points(leafGeo, new THREE.PointsMaterial({ color: '#d99a3d', size: 0.09 }));
    leaves.frustumCulled = false;
    root.add(leaves);

    /* Neighbours: ordinary shops on both sides. */
    const litMat = mat('#8fa9bd', { emissive: '#ffd590', emissiveIntensity: 0, roughness: 0.2, metalness: 0.3 });
    const block = (x0, x1, height, wallColor, trimColor) => {
        const b = new Builder();
        const wallMat = detail(mat(wallColor), 'brick');
        const trimMat = mat(trimColor, { roughness: 0.6 });
        const centre = (x0 + x1) / 2;
        b.slab(x0 + 0.04, x1 - 0.04, 0, height, -4.5, 0, wallMat, 0, { cast: false });
        b.slab(x0 - 0.02, x1 + 0.02, height, height + 0.2, -4.55, 0.2, trimMat, 0.03, { cast: false });
        const width = x1 - x0;
        b.slab(x0 + 0.5, x0 + width * 0.62, 0.55, 2.65, 0, 0.05, litMat, 0, { cast: false });
        b.slab(x1 - width * 0.3, x1 - 0.45, 0, 2.65, 0, 0.06, P.walnut, 0, { cast: false });
        b.box(width - 0.7, 0.14, 0.75, trimMat, { x: centre, y: 2.95, z: 0.3, rx: 0.3 }, 0.03);
        b.box(width - 1.4, 0.55, 0.08, trimMat, { x: centre, y: 3.6, z: 0.03 }, 0.04);
        for (let x = x0 + 0.9; x < x1 - 1; x += 1.6) b.slab(x, x + 0.85, 4.25, Math.min(height - 0.45, 5.3), 0, 0.05, litMat, 0, { cast: false });
        b.build(root);
    };
    block(-11.6, -6.3, 4.9, '#c98a6b', '#7d4a37');
    block(-17.2, -11.6, 6.1, '#8fa6a0', '#4e6861');
    block(-22.4, -17.2, 4.6, '#d9c38f', '#8d7a4d');
    block(-27.6, -22.4, 5.8, '#a8919f', '#62505c');
    block(6.3, 11.4, 6.0, '#9fb0c4', '#54688a');
    block(11.4, 16.8, 4.7, '#d6a27f', '#8a5b3c');
    block(16.8, 22.2, 5.7, '#b6bd93', '#69714a');
    block(22.2, 27.4, 4.9, '#c8b7a3', '#776551');

    still.build(root);

    /* Traffic and passers-by. Their shadows are soft patches, so the shadow map never needs redrawing. */
    const headMat = mat('#fff7dc', { emissive: '#ffe6a6', emissiveIntensity: 0.15 });
    const car = (color, lane, direction, speed, start) => {
        const paint = mat(color, { roughness: 0.3, metalness: 0.2 });
        const g = group({ x: start, z: lane, ry: direction > 0 ? 0 : Math.PI });
        g.add(
            mesh(boxGeo(2.2, 0.55, 1.05, 0.22), paint, { y: 0.46 }, { cast: false }),
            mesh(boxGeo(1.2, 0.48, 0.98, 0.22), paint, { x: -0.15, y: 0.9 }, { cast: false }),
            mesh(boxGeo(1.02, 0.3, 1.0, 0.1), P.black, { x: -0.15, y: 0.94 }, { cast: false }),
            contact(3, 1.7, 0, 0, -0.06),
        );
        [-0.7, 0.7].forEach((x) => [-0.52, 0.52].forEach((z) => g.add(mesh(cylGeo(0.23, 0.23, 0.16, 16), P.black, { x, y: 0.2, z, rx: Math.PI / 2 }, { cast: false }))));
        [-0.33, 0.33].forEach((z) => g.add(mesh(ballGeo(0.07, 8), headMat, { x: 1.09, y: 0.5, z }, { cast: false })));
        root.add(g);
        return { g, direction, speed };
    };
    const cars = [car('#d0a54e', 5.6, 1, 3.4, -18), car('#2456a6', 8.6, -1, 4.2, 6), car('#c63d32', 5.6, 1, 3.4, 9)];

    const walker = (shirt, trousers, skin, style, z, direction, speed, start) => {
        const g = group({ x: start, z, ry: direction > 0 ? Math.PI / 2 : -Math.PI / 2 });
        const body = person({
            skin, shirt, trousers, style, walking: true, legs: standingLegs(0.1),
            arms: [-1, 1].map((side) => [[side * 0.25, 1.52, 0], [side * 0.32, 1.22, -0.02], [side * 0.33, 0.93, 0.05]]),
        });
        g.add(body.root, contact(0.8, 0.8, 0, 0, 0.02));
        g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
        root.add(g);
        return { g, legs: body.legs, direction, speed };
    };
    const walkers = [
        walker('#b4553f', '#2b3550', '#c99274', 'long', 2.5, 1, 0.75, -9),
        walker('#3f6f63', '#3b3b44', '#8d5f46', 'fade', 3.3, -1, 0.62, 8),
    ];

    /* After hours: someone at the locked door, looking to book */
    const lateBody = walker('#7a5aa6', '#2b3550', '#c99274', 'bun', 2.3, 1, 0, 3.1);
    const late = lateBody.g;
    late.rotation.y = -0.35;
    late.add(mesh(boxGeo(0.2, 0.34, 0.03, 0.012), mat('#cfe4ff', { emissive: '#cfe4ff', emissiveIntensity: 1.4 }), { x: 0.16, y: 1.38, z: 0.3, rx: -0.5 }, { cast: false }));
    const lateSays = bubble('“Can I get in Friday?”', { x: 3.66, y: 2.65, z: 2.3 }, 1.9, 0.2);
    root.add(lateSays);
    late.visible = lateSays.visible = false;
    const lateLegs = lateBody.legs;

    /* For the film: the word across the locked door, and the clients who drift away. */
    const wordMap = canvasTexture(1024, 320, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.lineJoin = 'round';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = font(262, 900);
        ctx.lineWidth = 34;
        ctx.strokeStyle = '#101a30';
        ctx.strokeText('CLOSED', w / 2, h / 2 + 8, w - 40);
        ctx.fillStyle = '#ff6a55';
        ctx.fillText('CLOSED', w / 2, h / 2 + 8, w - 40);
    });
    const word = mesh(new THREE.PlaneGeometry(2.5, 0.78), new THREE.MeshBasicMaterial({ map: wordMap, transparent: true, depthWrite: false, toneMapped: false }), { x: 1.4, y: 1.75, z: 0.34 }, { cast: false, receive: false });
    word.visible = false;
    root.add(word);
    const souls = [[-4.4, 4.6, 5], [-1.6, 6.2, 3], [3.4, 5.8, 4], [6, 4, 6]].map((to) => {
        const soul = glow('#ffe2a8', 0.9, { x: 1.4, y: 1.8, z: 0.6 }, 0);
        soul.visible = false;
        root.add(soul);
        return { soul, to };
    });
    const showClosed = () => {
        const next = state.act?.closed ?? state.closed;
        if (next === shut) return;
        shut = next;
        openMap.redraw();
    };

    const wrap = (value, limit) => ((((value + limit) % (limit * 2)) + limit * 2) % (limit * 2)) - limit;

    function redrawSign() {
        signMap.redraw();
        signGlow.redraw();
    }

    return {
        root,
        setShop(name) { state.name = name; state.flicker = 1; redrawSign(); },
        setAccent(hex) {
            state.accent = hex;
            accentMat.color.set(hex);
            redrawSign();
            awningMap.redraw();
            valanceMap.redraw();
        },
        /** Redraw lettering once the web font is in. */
        refresh() { redrawSign(); lettering.redraw(); boardMap.redraw(); openMap.redraw(); lateSays.material.map.redraw(); },
        setDoor(open) { door.rotation.y = open * 1.75; },
        setClosed(closed) {
            state.closed = closed;
            showClosed();
        },
        flicker() { state.flicker = 1; },
        /** What a film scene has happening on the pavement, or null to leave it to the time of day. */
        direct(act) {
            state.act = act;
            showClosed();
            cars.forEach((c) => { c.g.visible = !act?.still; }); // nothing drives across a quiet moment
            pale.forEach((m, i) => m.color.copy(paleTint[i]).multiplyScalar(1 - (act?.deep ?? 0) * 0.82));
            blindMat.opacity = act?.shut ?? 0;
            blinds.forEach((pane) => { pane.visible = blindMat.opacity > 0; });
            /* A shop that has shut for the night: its own lamps and sign are out, or lit as far as the film says. */
            if (act?.sign !== undefined) {
                bulbMat.emissiveIntensity = 0.1 + act.sign * 2.2;
                fairyMat.emissiveIntensity = 0.15 + act.sign * 2.4;
                signHalos.forEach((h) => { h.material.opacity = act.sign * 0.55; });
                fairyHalos.forEach((h) => { h.material.opacity = act.sign * 0.6; });
                signHalo.material.opacity = act.sign * 0.45;
            }
            const arrive = act?.late ?? (state.closed ? 1 : 0);
            late.visible = arrive > 0;
            late.position.x = 6 - 2.9 * arrive;
            late.rotation.y = act?.leaving ? Math.PI / 2 : arrive < 1 ? -Math.PI / 2 : -0.35;
            const stride = arrive > 0 && arrive < 1 ? Math.sin(arrive * 17) * 0.45 : 0;
            lateLegs[0].rotation.x = stride;
            lateLegs[1].rotation.x = -stride;
            lateSays.visible = state.closed && !act?.quiet;
            openCard.rotation.y = (act?.flip ?? 0) * Math.PI * 2;
            word.visible = (act?.word ?? 0) > 0.01;
            word.material.opacity = act?.word ?? 0;
            word.scale.setScalar(1 + (1 - (act?.word ?? 0)) * 0.5);
            const gone = act?.souls ?? 0;
            souls.forEach(({ soul, to }, i) => {
                const k = Math.min(Math.max(gone * 1.6 - i * 0.2, 0), 1);
                soul.visible = k > 0 && k < 1;
                soul.position.set(1.4 + (to[0] - 1.4) * k, 1.8 + (to[1] - 1.8) * k * k, 0.6 + (to[2] - 0.6) * k);
                soul.material.opacity = Math.sin(Math.PI * Math.min(k * 1.15, 1)) * 0.95;
                soul.scale.setScalar(0.9 + k * 0.7);
            });
        },
        setNight(n) {
            state.night = n;
            bulbMat.emissiveIntensity = 0.15 + n * 2.2;
            lampMat.emissiveIntensity = 0.1 + n * 2.4;
            headMat.emissiveIntensity = 0.15 + n * 2;
            litMat.emissiveIntensity = n * 0.75;
            signHalos.forEach((h) => { h.material.opacity = n * 0.55; });
            lampHalos.forEach((h) => { h.material.opacity = n * 0.42; });
            poleHalo.material.opacity = n * 0.35;
            signHalo.material.opacity = n * 0.3;
            fairyMat.emissiveIntensity = 0.25 + n * 2.4;
            fairyHalos.forEach((h) => { h.material.opacity = n * 0.6; });
        },
        update(t, dt) {
            poleMap.offset.y = -t * 0.35;
            const lit = state.night * 1.15;
            state.flicker = Math.max(state.flicker - dt * 1.6, 0);
            const blink = state.flicker > 0 ? (Math.sin(state.flicker * 34) > -0.3 ? 0.9 : 0.05) * Math.min(state.flicker * 2, 1) : 0;
            const told = state.act?.sign;
            signMat.emissiveIntensity = told === undefined ? Math.max(lit, blink) : told * 1.15;
            openCard.rotation.z = Math.sin(t * 1.3) * 0.05 + state.door * 0.1;

            const pos = valance.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const x = valanceRest[i * 3];
                const hang = valanceRest[i * 3 + 1] < 0 ? 1 : 0;
                pos.setZ(i, valanceRest[i * 3 + 2] + hang * Math.sin(t * 2.2 + x * 2.6) * 0.035);
            }
            pos.needsUpdate = true;

            cars.forEach((c) => { c.g.position.x = wrap(c.g.position.x + c.direction * c.speed * dt, 34); });
            walkers.forEach((w, i) => {
                w.g.position.x = wrap(w.g.position.x + w.direction * w.speed * dt, 19);
                const swing = Math.sin(t * w.speed * 6.5 + i);
                w.legs[0].rotation.x = swing * 0.5;
                w.legs[1].rotation.x = -swing * 0.5;
                w.g.position.y = Math.abs(swing) * 0.03;
            });
            leafSeed.forEach(([a, b, c], i) => {
                const fall = (t * (0.09 + c * 0.06) + b) % 1;
                leafPos[i * 3] = -8.9 + (a - 0.5) * 2.6 + Math.sin(t + i) * 0.3 + fall * 1.2;
                leafPos[i * 3 + 1] = 3.4 * (1 - fall) + 0.05;
                leafPos[i * 3 + 2] = 2.2 + (c - 0.5) * 1.8;
            });
            leafGeo.attributes.position.needsUpdate = true;
        },
        halo: softDot(),
    };
}
