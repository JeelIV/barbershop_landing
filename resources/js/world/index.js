// The 3D shop behind the page. Loaded after the page itself, so words and buttons never wait for it.
import { THREE } from './kit.js';
import { buildSky } from './sky.js';
import { buildExterior } from './exterior.js';
import { buildInterior } from './interior.js';
import { createJourney } from './journey.js';

export function createWorld(canvas, { stops, animate = true, onReady, onFrame }) {
    const small = matchMedia('(max-width: 760px)').matches;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    let ratio = Math.min(window.devicePixelRatio || 1, small ? 1.4 : 1.6);
    renderer.setPixelRatio(ratio);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.2, 220);
    const sky = buildSky(scene, renderer, { shadowSize: small ? 1024 : 2048 });
    const outside = buildExterior(scene);
    const inside = buildInterior(scene);
    const journey = createJourney(stops);
    const probe = new THREE.Vector3();

    let width = 0;
    let height = 0;
    let at = 0;
    let goal = 0;
    let frame = 0;
    let last = performance.now();
    let pending = 0;
    let tick = 0;
    let every = 1;
    let clock = 0;
    let room = null;
    let ready = false;
    let queued = false;
    let paused = false;
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const sample = { count: 0, total: 0, level: 0 };

    function resize() {
        width = canvas.clientWidth || innerWidth;
        height = canvas.clientHeight || innerHeight;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
    }

    function draw(dt) {
        const pose = journey.sample(at);

        if (sky.setTime(pose.time)) renderer.shadowMap.needsUpdate = true;
        outside.setNight(sky.night);
        outside.setDoor(pose.door);
        inside.setNight(sky.night);
        if (pose.room !== room) {
            room = pose.room;
            inside.setRoom(room);
            outside.setClosed(room.closed);
            renderer.shadowMap.needsUpdate = true;
        }
        inside.setRing(pose.ring);
        inside.setReceipt(pose.receipt);
        inside.setBars(pose.bars);
        inside.setClock(pose.hour);
        if (animate) {
            clock += dt;
            sky.update(clock, dt);
            outside.update(clock, dt);
            inside.update(clock);
        } else {
            sky.update(2, 0);
            outside.update(2, 1);
            inside.update(2);
        }

        /* Frame the subject for this screen shape. */
        const narrow = camera.aspect < 0.9;
        const wantHorizontal = 39;
        const vertical = (2 * Math.atan(Math.tan((wantHorizontal * Math.PI) / 360) / camera.aspect) * 180) / Math.PI;
        camera.fov = Math.min(Math.max(vertical, 36), 72);
        const shift = narrow ? pose.narrow : pose.shift;
        camera.setViewOffset(width, height, -shift[0] * width, shift[1] * height, width, height);

        camera.position.copy(pose.pos);
        if (animate) {
            const reach = pose.inside ? 0.16 : 0.6;
            pointer.sx += (pointer.x - pointer.sx) * Math.min(dt * 3, 1);
            pointer.sy += (pointer.y - pointer.sy) * Math.min(dt * 3, 1);
            camera.position.x += pointer.sx * reach;
            camera.position.y += -pointer.sy * reach * 0.5 + Math.sin(clock * 0.5) * 0.012;
        }
        camera.lookAt(pose.target);
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);

        if (!ready) {
            ready = true;
            onReady?.();
        }
    }

    /* If this device struggles, give up sharpness first, then shadows. */
    function watch(ms) {
        if (sample.level > 1 || ms > 200) return;
        sample.total += ms;
        if (++sample.count < 90) return;
        const average = sample.total / sample.count;
        sample.count = sample.total = 0;
        if (average < 26) return;
        sample.level++;
        if (sample.level === 1) {
            ratio = 1;
            renderer.setPixelRatio(ratio);
            resize();
        } else {
            renderer.shadowMap.enabled = false;
            scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
        }
    }

    function loop(now) {
        frame = requestAnimationFrame(loop);
        const ms = now - last;
        last = now;
        pending += ms;
        const gap = goal - at;
        /* While a screen covers the shop and the camera is still, draw less often and save the battery. */
        if (every > 1 && Math.abs(gap) < 0.01 && ++tick % every) {
            onFrame?.();
            return;
        }
        const dt = Math.min(pending / 1000, 0.05);
        pending = 0;
        if (Math.abs(gap) > 2.5) at = goal - Math.sign(gap) * 1.6;
        at += (goal - at) * Math.min(dt * 6.5, 1);
        draw(dt);
        onFrame?.();
        if (every === 1) watch(ms);
    }

    const once = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; draw(0); onFrame?.(); });
    };
    const refreshStill = () => { if (!animate) once(); };

    const start = () => {
        if (!animate || frame || paused || document.hidden) return;
        last = performance.now();
        frame = requestAnimationFrame(loop);
    };
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };

    resize();
    new ResizeObserver(() => { resize(); renderer.shadowMap.needsUpdate = true; if (!animate || paused) once(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); canvas.classList.remove('ready'); });
    if (animate && matchMedia('(pointer: fine)').matches) {
        addEventListener('pointermove', (e) => {
            pointer.x = (e.clientX / innerWidth) * 2 - 1;
            pointer.y = (e.clientY / innerHeight) * 2 - 1;
        }, { passive: true });
    }
    if (animate) start();
    else once();

    return {
        /** Journey position: 0 is the first stop, 1 the second, and so on. */
        to(position, { jump = false } = {}) {
            const next = animate ? position : Math.round(position);
            if (next === goal && !jump) return;
            goal = next;
            if (jump || !animate) at = goal;
            refreshStill();
        },
        get at() { return at; },
        /** The point stop i talks about, and the size of the circle to light around it. */
        stop: (i) => journey.stop(i),
        /** Where a point in the shop is on screen, in CSS pixels. */
        project(point) {
            probe.set(...point).project(camera);
            return { x: ((probe.x + 1) / 2) * width, y: ((1 - probe.y) / 2) * height, behind: probe.z > 1 };
        },
        /** How many pixels a length of r covers at that point. */
        span(point, r) {
            const distance = camera.position.distanceTo(probe.set(...point));
            return (r / (distance * Math.tan((camera.fov * Math.PI) / 360))) * (height / 2);
        },
        setThrottle(n) { every = n; },
        pause() { paused = true; stop(); },
        resume() { if (!paused) return; paused = false; start(); refreshStill(); },
        setShop(name) { outside.setShop(name); inside.setShop(name); refreshStill(); },
        setAccent(hex) { outside.setAccent(hex); inside.setAccent(hex); refreshStill(); },
        setBooking(booking) { inside.setBooking(booking); refreshStill(); },
        refresh() { outside.refresh(); inside.refresh(); refreshStill(); },
    };
}
