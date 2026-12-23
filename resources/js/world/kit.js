// Small building blocks for the shop: materials, merged static geometry, canvas textures.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export { THREE };

export const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...opts });

/* Surface detail drawn in world space, so merged pieces of any size get the same fine texture. */
const DETAIL = {
    plaster: 'float k = 0.9 + noise(vSpot * 2.3) * 0.13 + noise(vSpot * 17.0) * 0.07;',
    wood: 'float k = 0.74 + noise(vSpot * vec3(14.0, 1.6, 14.0)) * 0.3 + noise(vSpot * vec3(2.0, 38.0, 2.0)) * 0.22;',
    speckle: 'float k = 0.88 + noise(vSpot * 34.0) * 0.16 + noise(vSpot * 1.7) * 0.1;',
    brick: `vec2 q = vec2((vSpot.x + vSpot.z) / 0.42, vSpot.y / 0.17);
q.x += mod(floor(q.y), 2.0) * 0.5;
vec2 f = fract(q);
float joint = step(f.x, 0.05) + step(f.y, 0.12);
float tone = fract(sin(dot(floor(q), vec2(41.3, 289.1))) * 4375.5);
float k = joint > 0.0 ? 1.45 : 0.82 + tone * 0.32 + noise(vSpot * 30.0) * 0.1;`,
};

export function detail(material, kind) {
    material.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vSpot;')
            .replace('#include <project_vertex>', '#include <project_vertex>\nvSpot = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', `#include <common>
varying vec3 vSpot;
float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
        mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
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

const cache = new Map();
const cached = (key, make) => cache.get(key) || cache.set(key, make()).get(key);

export const boxGeo = (w, h, d, r = 0) => cached(`b${w},${h},${d},${r}`, () => (r
    ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2))
    : new THREE.BoxGeometry(w, h, d)));
export const cylGeo = (top, bottom, h, seg = 20) => cached(`c${top},${bottom},${h},${seg}`, () => new THREE.CylinderGeometry(top, bottom, h, seg));
export const ballGeo = (r, seg = 16) => cached(`s${r},${seg}`, () => new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)));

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

/** Collects static pieces and merges them per material, so the whole shop is only a few draw calls. */
export class Builder {
    constructor() { this.bins = new Map(); this.dummy = new THREE.Object3D(); }

    add(geometry, material, at = {}, { cast = true, receive = true } = {}) {
        const copy = geometry.index ? geometry.toNonIndexed() : geometry.clone();
        place(this.dummy, at);
        this.dummy.updateMatrix();
        copy.applyMatrix4(this.dummy.matrix);
        const key = `${material.uuid}${+cast}${+receive}`;
        if (!this.bins.has(key)) this.bins.set(key, { material, cast, receive, list: [] });
        this.bins.get(key).list.push(copy);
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
            const m = new THREE.Mesh(mergeGeometries(list), material);
            m.castShadow = cast;
            m.receiveShadow = receive;
            parent.add(m);
            list.forEach((g) => g.dispose());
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
