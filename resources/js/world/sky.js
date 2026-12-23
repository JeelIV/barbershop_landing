// One day passing over the shop: sky, sun, stars, clouds and birds.
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { THREE, group, mesh, glow, softDot } from './kit.js';

// t runs from opening time (0) to closing time (1).
const HOURS = [
    { t: 0.0, top: '#6fa8e6', horizon: '#ffe0bd', sun: '#ffd2a0', sunI: 2.5, dir: [-0.55, 0.55, 0.62], sky: '#d6e8ff', ground: '#b49374', hemi: 1.15, night: 0, exposure: 1.02 },
    { t: 0.3, top: '#468fdc', horizon: '#d3ebf8', sun: '#fff3df', sunI: 2.8, dir: [-0.15, 0.92, 0.45], sky: '#e3f0ff', ground: '#a9957c', hemi: 1.2, night: 0, exposure: 1.0 },
    { t: 0.62, top: '#5c8fd0', horizon: '#f8d5a4', sun: '#ffc27e', sunI: 2.5, dir: [0.55, 0.55, 0.55], sky: '#dbe4f8', ground: '#a98763', hemi: 1.05, night: 0.08, exposure: 1.0 },
    { t: 0.83, top: '#34386f', horizon: '#f28b60', sun: '#ff8f52', sunI: 1.7, dir: [0.85, 0.24, 0.5], sky: '#a99ad0', ground: '#6e4f49', hemi: 0.8, night: 0.6, exposure: 1.04 },
    { t: 1.0, top: '#060b1b', horizon: '#1d2c55', sun: '#9db4ff', sunI: 0.55, dir: [0.3, 0.8, 0.55], sky: '#6f86c8', ground: '#1b1a28', hemi: 0.55, night: 1, exposure: 1.12 },
];

export function buildSky(scene, renderer, { shadowSize }) {
    const uniforms = { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() } };
    const dome = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 16), new THREE.ShaderMaterial({
        uniforms,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `uniform vec3 top;
uniform vec3 horizon;
varying vec3 vDir;
void main() {
    float h = pow(clamp(vDir.y * 2.4, 0.0, 1.0), 0.75);
    gl_FragColor = vec4(mix(horizon, top, h), 1.0);
    #include <colorspace_fragment>
}`,
    }));
    dome.renderOrder = -2;
    scene.add(dome);
    scene.fog = new THREE.Fog('#ffe0bd', 34, 88);

    const sun = new THREE.DirectionalLight('#ffd2a0', 2.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.035;
    sun.shadow.radius = 4;
    sun.target.position.set(0, 0, -5);
    scene.add(sun, sun.target);
    const hemi = new THREE.HemisphereLight('#d6e8ff', '#b49374', 1.15);
    scene.add(hemi);

    const starPos = [];
    for (let i = 0; i < 420; i++) {
        const a = Math.random() * Math.PI * 2;
        const y = 0.05 + Math.random() * 0.75;
        const r = Math.sqrt(1 - y * y);
        starPos.push(Math.cos(a) * r * 84, y * 84, Math.sin(a) * r * 84);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    scene.add(stars);

    const sunSprite = glow('#ffdca8', 6, {}, 0.55);
    sunSprite.material.fog = false;
    scene.add(sunSprite);

    const cloudMat = new THREE.SpriteMaterial({ map: softDot(), color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false, fog: false });
    const clouds = [[-26, 13, -34, 1.3], [-9, 17.5, -42, 1], [8, 12, -36, 0.8], [23, 16, -38, 1.45], [38, 11, -30, 1], [-42, 18, -24, 1.2]].map(([x, y, z, s]) => {
        const cloud = group({ x, y, z });
        [[0, 0, 7, 3.6], [2.6, 0.5, 5, 3.2], [-2.8, -0.2, 5.2, 2.6], [1, 1.1, 4, 3], [-1.2, 0.8, 4.4, 3]].forEach(([dx, dy, w, h]) => {
            const puff = new THREE.Sprite(cloudMat);
            puff.position.set(dx * s, dy * s, 0);
            puff.scale.set(w * s, h * s, 1);
            cloud.add(puff);
        });
        scene.add(cloud);
        return { cloud, speed: 0.35 + s * 0.2 };
    });

    const birdMat = new THREE.MeshBasicMaterial({ color: '#2a3550', side: THREE.DoubleSide, transparent: true });
    const wing = (side) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.07, side * 0.42, 0, -0.02, 0, 0, -0.09], 3));
        return g;
    };
    const birds = [0, 1, 2, 3, 4].map((i) => {
        const left = mesh(wing(-1), birdMat, {}, { cast: false, receive: false });
        const right = mesh(wing(1), birdMat, {}, { cast: false, receive: false });
        const bird = group({}, left, right);
        scene.add(bird);
        return { bird, left, right, phase: i * 1.7, offset: i };
    });

    // Soft studio reflections for brass, chrome and glass.
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const colour = new THREE.Color();
    const direction = new THREE.Vector3();
    const mixColour = (target, a, b, k) => target.set(a).lerp(colour.set(b), k);
    let night = 0;
    let off = 0;
    let last = -1;

    function apply(time) {
        const i = Math.max(HOURS.findIndex((h) => h.t >= time), 1);
        const a = HOURS[i - 1];
        const b = HOURS[i] || HOURS[HOURS.length - 1];
        const k = Math.min(Math.max((time - a.t) / (b.t - a.t || 1), 0), 1);
        const lerp = (x, y) => x + (y - x) * k;
        const dim = 1 - off * 0.8;

        mixColour(uniforms.top.value, a.top, b.top, k).multiplyScalar(1 - off * 0.75);
        mixColour(uniforms.horizon.value, a.horizon, b.horizon, k).multiplyScalar(1 - off * 0.75);
        scene.fog.color.copy(uniforms.horizon.value);
        mixColour(sun.color, a.sun, b.sun, k);
        sun.intensity = lerp(a.sunI, b.sunI) * dim * (1 - off * 0.5);
        mixColour(hemi.color, a.sky, b.sky, k);
        mixColour(hemi.groundColor, a.ground, b.ground, k);
        hemi.intensity = lerp(a.hemi, b.hemi) * dim;
        direction.set(lerp(a.dir[0], b.dir[0]), lerp(a.dir[1], b.dir[1]), lerp(a.dir[2], b.dir[2])).normalize();
        sun.position.copy(direction).multiplyScalar(28).add(sun.target.position);
        night = lerp(a.night, b.night);
        renderer.toneMappingExposure = lerp(a.exposure, b.exposure);
        scene.environmentIntensity = (0.42 - night * 0.26) * (1 - off * 0.85);
        stars.material.opacity = Math.max(night - 0.4, 0) * 1.6;
        sunSprite.material.color.copy(sun.color);
        sunSprite.position.set(direction.x * 46, 6 + direction.y * 20, -52);
        sunSprite.scale.setScalar(time > 0.9 ? 5 : 6.5);
        cloudMat.color.set('#ffffff').lerp(uniforms.horizon.value, 0.45);
        cloudMat.opacity = 0.8 - night * 0.62;
        birdMat.opacity = 1 - night;
    }

    return {
        /** Returns true when the sun moved far enough that shadows should be redrawn. */
        setTime(time, lightsOff = 0) {
            off = lightsOff;
            apply(time);
            const moved = Math.abs(time - last) > 0.015;
            if (moved) last = time;
            return moved;
        },
        get night() { return night; },
        /** Among the town's buildings the low clouds and the birds would be in the way. */
        clear(on) {
            clouds.forEach(({ cloud }) => { cloud.visible = !on; });
            birds.forEach(({ bird }) => { bird.visible = !on; });
        },
        update(t, dt) {
            clouds.forEach(({ cloud, speed }) => {
                cloud.position.x += speed * dt;
                if (cloud.position.x > 48) cloud.position.x = -48;
            });
            birds.forEach(({ bird, left, right, phase, offset }) => {
                const a = t * 0.22 + offset * 0.32;
                bird.position.set(Math.cos(a) * (9 + offset * 0.5), 7.6 + Math.sin(a * 2.3 + offset) * 0.6 + offset * 0.18, -5 + Math.sin(a) * 4);
                bird.rotation.y = -a;
                const flap = Math.sin(t * 7 + phase) * 0.55;
                left.rotation.z = -flap;
                right.rotation.z = flap;
            });
            stars.rotation.y = t * 0.004;
        },
    };
}
