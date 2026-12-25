// The town around the shop at night: where Jordan lives, and the way back from there to the shop.
// Built only when the film about Jordan needs it. The buildings are one box drawn a few hundred times with their
// windows painted by the graphics card, so the whole town costs a handful of draw calls.
import { THREE, Builder, mat, mesh, group, boxGeo, glow, softDot, canvasTexture } from './kit.js';

/* Jordan's building, and the warm window in it. The room behind that window is in home.js. */
export const HOME = { x: 24, z: -34, w: 7, h: 10, d: 5 };
export const WINDOW = { x: 25.3, y: 7.55, z: HOME.z + HOME.d / 2, w: 2.2, h: 1.6 };

/* The same town every visit. */
const seeded = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const VERTEX = `attribute float aSeed;
varying vec3 vLocal;
varying vec3 vSize;
varying vec3 vFace;
varying float vSeed;
#include <fog_pars_vertex>
void main() {
    vSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    vLocal = position * vSize;
    vFace = normal;
    vSeed = aSeed;
    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;

const FRAGMENT = `uniform float calm;
varying vec3 vLocal;
varying vec3 vSize;
varying vec3 vFace;
varying float vSeed;
#include <fog_pars_fragment>
float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
void main() {
    float tint = hash(vec3(vSeed, 1.7, 4.1));
    vec3 wall = mix(vec3(0.016, 0.024, 0.062), vec3(0.04, 0.03, 0.062), tint);
    vec3 color;
    if (vFace.y > 0.5) {
        /* Roofs catch the moon, with a paler edge all round. */
        vec2 edge = vSize.xz * 0.5 - abs(vLocal.xz);
        color = wall * 1.35 + step(min(edge.x, edge.y), 0.16) * vec3(0.03, 0.045, 0.085);
    } else {
        bool side = abs(vFace.x) > 0.5;
        float along = side ? vLocal.z : vLocal.x;
        float wide = side ? vSize.z : vSize.x;
        float count = floor(wide / 0.86);
        float pad = (wide - count * 0.86) * 0.5;
        vec2 cell = vec2((along + wide * 0.5 - pad) / 0.86, (vLocal.y - 0.25) / 0.98);
        vec2 id = floor(cell);
        vec2 f = fract(cell);
        vec2 soft = fwidth(cell);
        float pane = smoothstep(0.22 - soft.x, 0.22 + soft.x, f.x) * (1.0 - smoothstep(0.78 - soft.x, 0.78 + soft.x, f.x))
            * smoothstep(0.24 - soft.y, 0.24 + soft.y, f.y) * (1.0 - smoothstep(0.76 - soft.y, 0.76 + soft.y, f.y));
        float inside = step(0.0, id.x) * step(id.x + 0.5, count) * step(0.0, id.y) * step(cell.y, floor((vSize.y - 0.45) / 0.98));
        pane *= inside;
        float pick = hash(vec3(id, vSeed * 17.0 + vFace.x * 3.0 + vFace.z * 7.0));
        float lit = step(0.72, pick);
        vec3 lamp = pick > 0.95 ? vec3(0.3, 0.5, 0.95) : mix(vec3(0.95, 0.46, 0.14), vec3(1.0, 0.66, 0.3), hash(vec3(id, vSeed)));
        float power = 0.45 + 0.75 * hash(vec3(vSeed, id.x * 3.1, id.y * 5.3));
        /* Far away the windows melt into one soft light, so they never sparkle and crawl. */
        float far = clamp(max(soft.x, soft.y) * 2.2 - 0.55, 0.0, 1.0);
        color = wall * (side ? 0.82 : 1.15);
        color = mix(color, vec3(0.012, 0.02, 0.05), pane * (1.0 - lit) * (1.0 - far));
        vec3 light = mix(lamp * power * pane * lit, vec3(0.085, 0.05, 0.022) * inside, far);
        color += light * (1.0 - calm * 0.7);
        color *= 0.7 + 0.3 * smoothstep(0.0, 2.5, vLocal.y);
    }
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`;

const nearShop = (x, z) => Math.abs(x) < 32 && z > -18 && z < (Math.abs(x) < 18 ? 30 : 22); // an upright screen films from further back
const nearHome = (x, z, margin) => Math.abs(x - HOME.x) < HOME.w / 2 + margin && Math.abs(z - HOME.z) < HOME.d / 2 + margin;

export async function buildCity(scene, { small = false }, breathe) {
    const root = group({});
    root.visible = false;
    scene.add(root);
    const rand = seeded(11);

    /* ---- Buildings ---- */
    const facade = new THREE.ShaderMaterial({
        fog: true,
        uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { calm: { value: 0 } }]),
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
    });
    const towers = (list, parent) => {
        const geometry = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
        geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(list.map(() => rand())), 1));
        const town = new THREE.InstancedMesh(geometry, facade, list.length);
        const at = new THREE.Matrix4();
        list.forEach(([x, z, w, h, d], i) => town.setMatrixAt(i, at.makeScale(w, h, d).setPosition(x, 0, z)));
        town.computeBoundingSphere();
        parent.add(town);
        return town;
    };

    const blocks = [];
    for (let i = -11; i <= 11; i++) {
        for (let j = -11; j <= 11; j++) {
            if ((i + 22) % 4 === 2 || (j + 22) % 5 === 3) continue; // the wider streets
            if (small && (i * 7 + j * 3 + 99) % 4 === 0) continue;
            const x = i * 7 + rand() - 0.5;
            const z = j * 7 + rand() - 0.5;
            const w = 3.5 + rand() * 1.9;
            const d = 3.5 + rand() * 1.9;
            let h = 3 + rand() * 4.6;
            if (z < -30) h += rand() * rand() * 13; // downtown stands at the back
            if (z > 13 && z < 36) h = 2.6 + rand() * 2.6;
            if (Math.hypot(x, z) > 74 || nearShop(x, z) || nearHome(x, z, 3.2)) continue;
            if (z + d / 2 > 2.4 && z - d / 2 < 12) continue; // the main road
            if (x > 12 && x < 36 && z > -32 && z < -14) h = Math.min(h, 4.2); // keeps the view to Jordan's window open
            blocks.push([x, z, w, h, d]);
        }
    }
    /* Behind the neighbours' shop fronts: the rest of each of their buildings. */
    [[-11.6, -6.3, 4.9], [-17.2, -11.6, 6.1], [-22.4, -17.2, 4.6], [-27.6, -22.4, 5.8], [6.3, 11.4, 6], [11.4, 16.8, 4.7], [16.8, 22.2, 5.7], [22.2, 27.4, 4.9]]
        .forEach(([x0, x1, h]) => blocks.push([(x0 + x1) / 2, -8.55, x1 - x0 - 0.12, h - 0.12, 7.9]));
    towers(blocks, root);
    await breathe();

    const homeBlock = group({});
    towers([[HOME.x, HOME.z, HOME.w, HOME.h, HOME.d]], homeBlock);
    root.add(homeBlock);

    /* The one window that matters. */
    const paneMat = new THREE.MeshBasicMaterial({ color: '#ffcd80', toneMapped: false });
    const frameMat = new THREE.MeshBasicMaterial({ color: '#2a1d18' });
    const bar = (w, h, x, y, material = frameMat) => mesh(new THREE.PlaneGeometry(w, h), material, { x: WINDOW.x + x, y: WINDOW.y + y, z: WINDOW.z + 0.04 }, { cast: false, receive: false });
    homeBlock.add(
        mesh(new THREE.PlaneGeometry(WINDOW.w, WINDOW.h), paneMat, { x: WINDOW.x, y: WINDOW.y, z: WINDOW.z + 0.02 }, { cast: false, receive: false }),
        bar(0.07, WINDOW.h, 0, 0), bar(WINDOW.w, 0.07, 0, 0.14),
        bar(WINDOW.w + 0.2, 0.1, 0, -WINDOW.h / 2 - 0.02), bar(WINDOW.w + 0.14, 0.09, 0, WINDOW.h / 2 + 0.02),
        bar(0.09, WINDOW.h + 0.1, -WINDOW.w / 2, 0), bar(0.09, WINDOW.h + 0.1, WINDOW.w / 2, 0),
    );
    /* Someone is up: a shape of curtain either side. */
    const curtain = new THREE.MeshBasicMaterial({ color: '#c98a4e', toneMapped: false });
    homeBlock.add(bar(0.36, WINDOW.h - 0.12, -WINDOW.w / 2 + 0.24, 0, curtain), bar(0.36, WINDOW.h - 0.12, WINDOW.w / 2 - 0.24, 0, curtain));
    const flatGlow = (color, opacity) => new THREE.MeshBasicMaterial({ map: softDot(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const spill = flatGlow('#ff9d45', 0.2);
    const windowGlow = mesh(new THREE.PlaneGeometry(5.4, 4.2), spill, { x: WINDOW.x, y: WINDOW.y, z: WINDOW.z + 0.06 }, { cast: false, receive: false });
    homeBlock.add(windowGlow);

    /* ---- The ground the town stands on ---- */
    root.add(mesh(new THREE.PlaneGeometry(190, 190), new THREE.MeshBasicMaterial({ color: '#0a0f22' }), { y: -0.37, rx: -Math.PI / 2 }, { cast: false, receive: false }));

    /* ---- Street lamps, and the pools they leave on the ground ---- */
    const lampSpots = [];
    const clear = (x, z) => Math.hypot(x, z) < 73 && !(Math.abs(x) < 31.5 && z > -18 && z < 14) && !(Math.abs(x) < 18 && z >= 14 && z < 30) && !nearHome(x, z, 1.6);
    for (let i = -10; i <= 10; i += 2) {
        for (let s = -70; s <= 70; s += 6.4) {
            const line = i * 7 + 3.5;
            if (clear(line, s)) lampSpots.push([line, s]);
            if (clear(s, line)) lampSpots.push([s, line]);
        }
    }
    for (let x = -68; x <= 68; x += 5.5) {
        if (Math.abs(x) > 31.5) lampSpots.push([x, 3.7], [x, 11]);
    }
    const dots = (positions, options) => {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        const points = new THREE.Points(geometry, new THREE.PointsMaterial({
            map: softDot(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, ...options,
        }));
        points.frustumCulled = false;
        root.add(points);
        return points;
    };
    dots(lampSpots.flatMap(([x, z]) => [x, 1.3, z]), { color: '#ffbd6b', size: 1.05, opacity: 0.95 });
    const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(4.6, 4.6).rotateX(-Math.PI / 2), flatGlow('#ff9c45', 0.14), lampSpots.length);
    const spot = new THREE.Matrix4();
    lampSpots.forEach(([x, z], i) => pools.setMatrixAt(i, spot.makeTranslation(x, 0.06, z)));
    pools.computeBoundingSphere();
    root.add(pools);

    await breathe();
    /* ---- Traffic: from up here a car is two lights in front and two behind ---- */
    const lanes = [
        [0, 5.6, 1], [0, 8.6, -1], [0, 5.6, 1], [0, 8.6, -1], // along the main road
        [1, -17.5, 1], [1, 38.5, -1], [1, -45.5, 1], [1, 17.5, 1],
        [0, -24.5, -1], [0, -45.5, 1], [0, 24.5, 1], [0, 45.5, -1], [1, -38.5, -1], [1, 52.5, 1],
    ].map(([alongZ, line, way], i) => ({ alongZ, line, way, speed: 3.2 + rand() * 2.6, offset: rand() * 140 + i * 9 }));
    const tint = [];
    lanes.forEach(() => tint.push(1, 0.93, 0.74, 1, 0.93, 0.74, 1, 0.17, 0.1, 1, 0.17, 0.1));
    const cars = dots(new Float32Array(lanes.length * 12), { size: 0.62, vertexColors: true });
    cars.geometry.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
    const drive = (t) => {
        const place = cars.geometry.attributes.position;
        lanes.forEach(({ alongZ, line, way, speed, offset }, i) => {
            const p = way * ((((offset + speed * t) % 140) + 140) % 140 - 70);
            [[1, -0.3], [1, 0.3], [-1, -0.3], [-1, 0.3]].forEach(([end, side], n) => {
                const a = p + end * way * 0.9;
                /* The shop's own stretch of road has its own cars. */
                const y = !alongZ && Math.abs(line - 7) < 2 && Math.abs(a) < 34 ? -20 : alongZ && Math.abs(line) < 32 && a > -18 && a < 22 ? -20 : 0.45;
                if (alongZ) place.setXYZ(i * 4 + n, line + side, y, a);
                else place.setXYZ(i * 4 + n, a, y, line + side);
            });
        });
        place.needsUpdate = true;
    };

    /* The moon itself, inside the soft light the sky already draws there. */
    root.add(mesh(new THREE.CircleGeometry(1.05, 32), new THREE.MeshBasicMaterial({ color: '#e6ecff', fog: false, toneMapped: false }), { x: 13.4, y: 21.6, z: -52.2 }, { cast: false, receive: false }));

    /* ---- Past the last street: a skyline drawn once ---- */
    const skyline = canvasTexture(2048, 192, (ctx, w, h) => {
        const pick = seeded(5);
        for (let x = 0; x < w;) {
            const wide = 30 + pick() * 70;
            const tall = 34 + pick() * pick() * 130;
            ctx.fillStyle = '#10183a';
            ctx.fillRect(x, h - tall, wide, tall);
            ctx.fillStyle = 'rgba(255,190,110,0.75)';
            for (let wx = x + 5; wx < x + wide - 5; wx += 9) {
                for (let wy = h - tall + 8; wy < h - 6; wy += 11) if (pick() > 0.84) ctx.fillRect(wx, wy, 3, 4);
            }
            x += wide + 2;
        }
    }, { repeat: [3, 1] });
    const ring = mesh(new THREE.CylinderGeometry(80, 80, 17, 72, 1, true), new THREE.MeshBasicMaterial({ map: skyline, transparent: true, side: THREE.BackSide, depthWrite: false, fog: false }), { y: 8 }, { cast: false, receive: false });
    ring.renderOrder = -1;
    root.add(ring);
    await breathe();

    /* ---- The shop's own roof and outer walls, which only a camera up here can see ---- */
    const shell = new Builder();
    const outer = mat('#2b3558', { roughness: 0.9 });
    const roof = mat('#39446a', { roughness: 0.9 });
    const trim = mat('#8d93a8', { roughness: 0.7 });
    const plain = { cast: false, receive: false };
    shell.slab(-6.32, 6.32, 5.42, 5.58, -16.4, -0.28, roof, 0, plain);
    shell.slab(-6.4, -6.31, 0, 5.75, -16.4, -0.25, outer, 0, plain);
    shell.slab(6.31, 6.4, 0, 5.75, -16.4, -0.25, outer, 0, plain);
    shell.slab(-6.4, 6.4, 0, 5.75, -16.42, -16.32, outer, 0, plain);
    shell.slab(-6.4, -6.2, 5.58, 5.76, -16.4, -0.25, trim, 0, plain);
    shell.slab(6.2, 6.4, 5.58, 5.76, -16.4, -0.25, trim, 0, plain);
    shell.slab(-6.4, 6.4, 5.58, 5.76, -16.4, -16.2, trim, 0, plain);
    shell.slab(-4.6, -2.8, 5.58, 6.15, -12.4, -10.9, trim, 0.08, plain);
    shell.slab(-2.2, -1.2, 5.58, 5.95, -12.2, -11.2, outer, 0.06, plain);
    shell.cyl(0.55, 0.55, 1.1, outer, { x: 3.9, y: 6.14, z: -13.4 }, 18, plain);
    shell.slab(1.4, 3.4, 5.58, 5.72, -7.6, -5.2, trim, 0.03, plain);
    shell.slab(1.52, 3.28, 5.7, 5.74, -7.48, -5.32, new THREE.MeshBasicMaterial({ color: '#3f4f7c' }), 0, plain);
    const roofRoot = group({});
    shell.build(roofRoot);
    root.add(roofRoot);
    await breathe();

    /* ---- The golden thread: the booking on its way back to the shop ---- */
    const path = new THREE.CatmullRomCurve3([
        [WINDOW.x, WINDOW.y - 0.1, WINDOW.z + 0.1], [24, 10.6, -27], [16, 13.2, -18], [8, 11.4, -8], [2.6, 8.4, -0.6], [0.7, 6.4, 1.5], [0, 5.18, 0.42],
    ].map((p) => new THREE.Vector3(...p)));
    const STEPS = 220;
    const thread = [
        [0.065, { color: '#ffd885' }],
        [0.24, { color: '#ffb443', transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending }],
    ].map(([radius, options]) => {
        const line = mesh(new THREE.TubeGeometry(path, STEPS, radius, 6), new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, ...options }), {}, { cast: false, receive: false });
        line.geometry.setDrawRange(0, 0);
        line.frustumCulled = false;
        root.add(line);
        return line;
    });
    const spark = glow('#ffd27a', 1.6, {}, 0);
    spark.material.fog = false;
    root.add(spark);

    return {
        /** What of the town a film scene wants: null for none of it. indoors leaves out Jordan's own building. */
        direct(act, indoors, t) {
            root.visible = !!act;
            if (!act) return;
            const focus = act.focus ?? 0;
            facade.uniforms.calm.value = focus;
            homeBlock.visible = !indoors;
            paneMat.color.set('#ffcd80').multiplyScalar(0.8 + focus * 0.35);
            spill.opacity = 0.14 + focus * 0.3;
            const drawn = Math.min(Math.max(act.thread ?? 0, 0), 1);
            thread.forEach((line) => line.geometry.setDrawRange(0, Math.floor(drawn * STEPS) * 36));
            spark.visible = drawn > 0 && drawn < 0.999;
            if (spark.visible) {
                path.getPointAt(Math.floor(drawn * STEPS) / STEPS, spark.position);
                spark.material.opacity = 0.95;
            }
            drive(t);
        },
    };
}
