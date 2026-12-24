// Small building blocks for the shop: materials, merged static geometry, canvas textures.
import * as THREE from 'three';

export { THREE };

export const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...opts });

/* Soft random values in a small block that repeats: worked out once, and then only looked up. */
const GRAIN = 32;
const grain = (() => {
    const data = new Uint8Array(GRAIN ** 3);
    let seed = 7;
    for (let i = 0; i < data.length; i++) {
        seed = (seed * 16807) % 2147483647;
        data[i] = (seed >> 8) & 255;
    }
    const texture = new THREE.Data3DTexture(data, GRAIN, GRAIN, GRAIN);
    texture.format = THREE.RedFormat;
    texture.wrapS = texture.wrapT = texture.wrapR = THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter; // far away it fades to an even tone instead of glittering
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    return texture;
})();

/* Surface detail drawn in world space, so merged pieces of any size get the same fine texture. */
const DETAIL = {
    plaster: 'float k = 0.9 + noise(vSpot * 2.3) * 0.13 + noise(vSpot * 17.0) * 0.07;',
    wood: 'float k = 0.74 + noise(vSpot * vec3(14.0, 1.6, 14.0)) * 0.3 + noise(vSpot * vec3(2.0, 38.0, 2.0)) * 0.22;',
    speckle: 'float k = 0.88 + noise(vSpot * 34.0) * 0.16 + noise(vSpot * 1.7) * 0.1;',
    brick: `vec2 q = vec2((vSpot.x + vSpot.z) / 0.42, vSpot.y / 0.17);
vec2 dots = max(fwidth(q), 0.0001);
q.x += mod(floor(q.y), 2.0) * 0.5;
float joint = max(part(q.x, 0.05, dots.x), part(q.y, 0.12, dots.y));
float tone = fract(sin(dot(floor(q), vec2(41.3, 289.1))) * 4375.5);
float k = mix(0.82 + tone * 0.32 + noise(vSpot * 30.0) * 0.1, 1.45, joint);`,
};

export function detail(material, kind) {
    material.onBeforeCompile = (shader) => {
        shader.uniforms.grain = { value: grain };
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vSpot;')
            .replace('#include <project_vertex>', '#include <project_vertex>\nvSpot = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', `#include <common>
varying vec3 vSpot;
uniform highp sampler3D grain;
float noise(vec3 p) {
    vec3 f = fract(p);
    return texture(grain, (floor(p) + f * f * (3.0 - 2.0 * f) + 0.5) / ${GRAIN}.0).r;
}
/* How much of one dot of the picture, w wide, falls on a line that takes up the first a of every unit. */
float part(float x, float a, float w) {
    vec2 e = vec2(x + w * 0.5, x - w * 0.5);
    vec2 sum = floor(e) * a + min(fract(e), a);
    return (sum.x - sum.y) / w;
}`)
            .replace('#include <color_fragment>', `#include <color_fragment>\n{ ${DETAIL[kind]} diffuseColor.rgb *= k; }`);
    };
    material.customProgramCacheKey = () => kind;
    return material;
}

export const PALETTE = {
    navy: mat('#1c2c49'), navyDeep: mat('#111b30'), cream: mat('#f1e6d2'), plaster: mat('#eaddc6'),
    walnut: mat('#5b3a29', { roughness: 0.55 }), oak: mat('#b8835a', { roughness: 0.6 }),
    brass: mat('#d0a54e', { metalness: 0.85, roughness: 0.28 }), chrome: mat('#dfe5ea', { metalness: 1, roughness: 0.18 }),
    leather: mat('#8a2f28', { roughness: 0.45 }), black: mat('#14171d', { roughness: 0.5 }),
    white: mat('#f7f5ef', { roughness: 0.6 }), red: mat('#c63d32'), blue: mat('#2456a6'),
    leaf: mat('#3f7d52', { roughness: 0.7 }), leafDark: mat('#2c5e3f'), pot: mat('#c56f48'),
    skin: mat('#c99274'), skin2: mat('#8d5f46'), hair: mat('#2b1d16'), denim: mat('#35496e'),
    stone: mat('#b9b6ae'), asphalt: mat('#4a5061', { roughness: 0.95 }), marble: mat('#efece6', { roughness: 0.25 }),
    brickWall: detail(mat('#8e4433', { roughness: 0.9 }), 'brick'),
    glass: new THREE.MeshStandardMaterial({ color: '#bfe0f2', transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0.4, depthWrite: false }),
    mirror: mat('#cfdbe2', { metalness: 1, roughness: 0.04 }),
};

['plaster', 'cream'].forEach((n) => detail(PALETTE[n], 'plaster'));
['walnut', 'oak'].forEach((n) => detail(PALETTE[n], 'wood'));
['leather', 'asphalt', 'stone', 'pot'].forEach((n) => detail(PALETTE[n], 'speckle'));

/* Plain matt colours are painted onto the pieces themselves and share one material, so more things in the shop
   do not mean more draw calls. Only for colours that never change. */
export const painted = (material) => { material.userData.paint = true; return material; };
['navy', 'navyDeep', 'black', 'white', 'red', 'blue', 'leaf', 'leafDark', 'skin', 'skin2', 'hair', 'denim'].forEach((n) => painted(PALETTE[n]));
const paints = new Map();
const paintFor = (roughness) => {
    const level = [0.35, 0.6, 0.85].reduce((a, b) => (Math.abs(b - roughness) < Math.abs(a - roughness) ? b : a));
    return paints.get(level) || paints.set(level, mat('#ffffff', { roughness: level, vertexColors: true })).get(level);
};

const cache = new Map();
const cached = (key, make) => cache.get(key) || cache.set(key, make()).get(key);

/* A box with soft edges. Its smooth normals make one slanted step per edge look round; only big soft pieces get two. */
function softBox(w, h, d, r) {
    const steps = r > 0.055 ? 5 : 3;
    const g = new THREE.BoxGeometry(1, 1, 1, steps, steps, steps);
    const { position: p, normal, uv } = g.attributes;
    const size = [w, h, d];
    const at = [0, 0, 0];
    for (let i = 0; i < p.count; i++) {
        const from = [p.getX(i), p.getY(i), p.getZ(i)];
        const n = from.map((v) => v - Math.sign(v) * (0.5 / steps));
        const long = Math.hypot(...n);
        n.forEach((v, k) => { n[k] = v / long; at[k] = Math.sign(from[k]) * (size[k] / 2 - r) + n[k] * r; });
        const face = Math.floor(i / (steps + 1) ** 2); // +x -x +y -y +z -z
        const [u, v] = [[-at[2] / d, at[1] / h], [at[2] / d, at[1] / h], [at[0] / w, -at[2] / d], [at[0] / w, at[2] / d], [at[0] / w, at[1] / h], [-at[0] / w, at[1] / h]][face];
        p.setXYZ(i, ...at);
        normal.setXYZ(i, ...n);
        uv.setXY(i, u + 0.5, v + 0.5);
    }
    return g;
}
export const boxGeo = (w, h, d, r = 0) => cached(`b${w},${h},${d},${r}`, () => (r
    ? softBox(w, h, d, Math.min(r, w / 2, h / 2, d / 2))
    : new THREE.BoxGeometry(w, h, d)));
export const cylGeo = (top, bottom, h, seg = 20) => cached(`c${top},${bottom},${h},${seg}`, () => new THREE.CylinderGeometry(top, bottom, h, seg));
export const ballGeo = (r, seg = 16) => cached(`s${r},${seg}`, () => new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)));

/** A ball pulled out of shape. */
export const squash = (r, sx, sy, sz, seg = 16) => {
    const g = new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.75));
    g.scale(sx, sy, sz);
    return g;
};
/** A round piece from its outline: [[radius, height], ...] from the bottom up. */
export const lathe = (points, seg = 20) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg);
/** Narrows a piece towards its top. */
export function taper(geometry, kx, kz = kx) {
    geometry = geometry.clone();
    geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox;
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const f = (p.getY(i) - min.y) / (max.y - min.y);
        p.setX(i, p.getX(i) * (1 + (kx - 1) * f));
        p.setZ(i, p.getZ(i) * (1 + (kz - 1) * f));
    }
    return geometry;
}
/** An uneven surface: hair, leaves, foam. */
export function rough(geometry, amount, scale = 30, seed = 0) {
    const p = geometry.attributes.position;
    const n = geometry.attributes.normal;
    for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        const k = amount * (Math.sin(x * scale + seed) * Math.sin(y * scale * 1.3 + seed * 2) + Math.sin(z * scale * 1.1 + x * scale * 0.6 + seed) * 0.8);
        p.setXYZ(i, x + n.getX(i) * k, y + n.getY(i) * k, z + n.getZ(i) * k);
    }
    geometry.computeVertexNormals();
    return geometry;
}
/** A flat shape with thickness: outline [[x, y], ...], depth along z, centred. */
export function plate(points, depth, bevel = 0) {
    const shape = points instanceof THREE.Shape ? points : new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 8 });
    g.translate(0, 0, -depth / 2 + bevel);
    return g;
}
/** A round bar through points: a cord, a tap, a handle. */
export const wire = (points, radius, steps = 24, seg = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), steps, radius, seg);

const place = (object, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0 } = {}) => {
    object.position.set(x, y, z);
    object.rotation.set(rx, ry, rz);
    return object;
};

/** A single moving (or glowing) mesh. */
export function mesh(geometry, material, at, { cast = true, receive = true } = {}) {
    const m = new THREE.Mesh(geometry, material);
    m.castShadow = cast;
    m.receiveShadow = receive;
    return place(m, at);
}

export function group(at, ...children) {
    const g = new THREE.Group();
    if (children.length) g.add(...children);
    return place(g, at);
}

/* All pieces of one material as a single geometry. Corners shared by triangles stay shared: far less work for a phone. */
function joined(list) {
    const g = new THREE.BufferGeometry();
    const total = list.reduce((n, piece) => n + piece.count, 0);
    [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]].forEach(([name, size]) => {
        if (!list[0][name]) return;
        const all = new Float32Array(total * size);
        let at = 0;
        list.forEach((piece) => { all.set(piece[name], at); at += piece[name].length; });
        g.setAttribute(name, new THREE.BufferAttribute(all, size));
    });
    const corners = new (total > 65535 ? Uint32Array : Uint16Array)(list.reduce((n, piece) => n + (piece.index ?? { length: piece.count }).length, 0));
    let [to, first] = [0, 0];
    list.forEach(({ index, count }) => {
        const n = index ? index.length : count;
        for (let i = 0; i < n; i++) corners[to++] = first + (index ? index[i] : i);
        first += count;
    });
    g.setIndex(new THREE.BufferAttribute(corners, 1));
    return g;
}

/** Collects static pieces and merges them per material, so the whole shop is only a few draw calls. */
export class Builder {
    constructor() { this.bins = new Map(); this.dummy = new THREE.Object3D(); this.base = null; }

    /** Everything fn adds is measured from `at`: a thing is built around its own foot, then set down. s: its size. */
    within(at, fn) {
        const before = this.base;
        place(this.dummy, at);
        this.dummy.scale.setScalar(at.s ?? 1);
        this.dummy.updateMatrix();
        this.dummy.scale.setScalar(1);
        this.base = before ? before.clone().multiply(this.dummy.matrix) : this.dummy.matrix.clone();
        fn(this);
        this.base = before;
    }

    add(geometry, material, at = {}, { cast = true, receive = true } = {}) {
        place(this.dummy, at);
        this.dummy.updateMatrix();
        const e = (this.base ? this.dummy.matrix.premultiply(this.base) : this.dummy.matrix).elements;
        const { position, normal, uv, color } = geometry.attributes;
        const count = position.count;
        const piece = { count, position: new Float32Array(count * 3), normal: new Float32Array(count * 3), uv: uv.array.slice(), index: geometry.index?.array.slice() };
        const size = Math.hypot(e[0], e[1], e[2]);
        for (let i = 0; i < count * 3; i += 3) {
            const [x, y, z] = [position.array[i], position.array[i + 1], position.array[i + 2]];
            const [a, b, c] = [normal.array[i] / size, normal.array[i + 1] / size, normal.array[i + 2] / size];
            for (let k = 0; k < 3; k++) {
                piece.position[i + k] = e[k] * x + e[4 + k] * y + e[8 + k] * z + e[12 + k];
                piece.normal[i + k] = e[k] * a + e[4 + k] * b + e[8 + k] * c;
            }
        }
        if (material.userData.paint) {
            if (color) piece.color = color.array.slice(); // a piece may bring colours of its own
            else {
                const { r, g, b } = material.color;
                piece.color = new Float32Array(count * 3);
                for (let i = 0; i < count * 3; i += 3) { piece.color[i] = r; piece.color[i + 1] = g; piece.color[i + 2] = b; }
            }
            material = paintFor(material.roughness);
        }
        const key = `${material.uuid}${+cast}${+receive}`;
        if (!this.bins.has(key)) this.bins.set(key, { material, cast, receive, list: [] });
        this.bins.get(key).list.push(piece);
    }

    box(w, h, d, material, at, r = 0, opts) { this.add(boxGeo(w, h, d, r), material, at, opts); }

    /** Box given by its edges: easier for walls with openings. */
    slab(x0, x1, y0, y1, z0, z1, material, r = 0, opts) {
        this.box(x1 - x0, y1 - y0, z1 - z0, material, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2 }, r, opts);
    }

    cyl(top, bottom, h, material, at, seg, opts) { this.add(cylGeo(top, bottom, h, seg), material, at, opts); }

    ball(r, material, at, seg, opts) { this.add(ballGeo(r, seg), material, at, opts); }

    build(parent) {
        this.bins.forEach(({ material, cast, receive, list }) => {
            const m = new THREE.Mesh(joined(list), material);
            m.castShadow = cast;
            m.receiveShadow = receive;
            parent.add(m);
        });
        this.bins.clear();
    }
}

export function canvasTexture(width, height, draw, { repeat } = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    if (repeat) {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(...repeat);
    }
    texture.redraw = (fn = draw) => { ctx.clearRect(0, 0, width, height); fn(ctx, width, height); texture.needsUpdate = true; };
    texture.redraw();
    return texture;
}

export const font = (size, weight = 850, stretch = 'condensed') => `${weight} ${stretch} ${size}px Archivo, system-ui, sans-serif`;

/** Draws text as large as fits inside maxWidth. */
export function fitText(ctx, text, x, y, maxWidth, size, weight, stretch) {
    ctx.font = font(size, weight, stretch);
    const width = ctx.measureText(text).width;
    if (width > maxWidth) ctx.font = font(Math.floor((size * maxWidth) / width), weight, stretch);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
}

/** A short thing someone says, floating over their head. */
export function bubble(text, at, width = 1.2, tail = 0.5) {
    const map = canvasTexture(512, 168, (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(4, 4, w - 8, h - 40, 36);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(w * tail - 22, h - 38);
        ctx.lineTo(w * tail, h - 4);
        ctx.lineTo(w * tail + 22, h - 38);
        ctx.fill();
        ctx.fillStyle = '#101a30';
        fitText(ctx, text, w / 2, h / 2 - 12, w - 56, 62, 850, 'condensed');
    });
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
    sprite.scale.set(width, width * (168 / 512), 1);
    sprite.renderOrder = 10;
    return place(sprite, at);
}

const radial = (inner, outer) => (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
};
export const softDot = () => cached('dot', () => canvasTexture(128, 128, radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)')));
const shadowDot = () => cached('shadow', () => canvasTexture(128, 128, radial('rgba(10,14,24,0.55)', 'rgba(10,14,24,0)')));

/** Soft patch under furniture, so things sit on the floor instead of floating. */
export function contact(width, depth, x, z, y = 0.03) {
    const material = cached('contact', () => new THREE.MeshBasicMaterial({ map: shadowDot(), transparent: true, depthWrite: false }));
    return mesh(new THREE.PlaneGeometry(width, depth), material, { x, y, z, rx: -Math.PI / 2 }, { cast: false, receive: false });
}

export function glow(color, size, at, opacity = 1) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: softDot(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    sprite.scale.set(size, size, 1);
    return place(sprite, at);
}
