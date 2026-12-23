// The 3D shop behind the page. Loaded after the page itself, so words and buttons never wait for it.
import { THREE } from './kit.js';
import { buildSky } from './sky.js';
import { buildExterior } from './exterior.js';
import { buildInterior } from './interior.js';
import { createJourney } from './journey.js';
import { buildLook } from './look.js';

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
    let journey = createJourney(stops);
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
    let look = null;
    let director = null; // a film scene that has taken over the camera
    let hushed = false;  // with a film, the phone only rings when the film says so
    let town = null;     // the streets beyond the shop and Jordan's home, built the first time a film needs them
    let building = null;
    let built = false;
    let fetching = false; // a still picture that needs the town has asked for it
    let shopName = null;
    let shopAccent = null;
    let indoors = false; // whether the shop's own room is being left out of the picture
    let held = 0;        // how far the camera is from the journey's path towards the film's
    const film = { pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: 36, shift: [0, 0] };
    const aim = new THREE.Vector3();
    // Phones and small machines draw straight to the screen.
    const finish = !small && (navigator.deviceMemory || 8) >= 4;
    let entrance = animate ? 1 : 0; // the camera flies in once, when the shop first appears
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const sample = { count: 0, total: 0, level: 0 };

    function resize() {
        width = canvas.clientWidth || innerWidth;
        height = canvas.clientHeight || innerHeight;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        look?.size(width, height);
    }

    /* One place at a time: Jordan's home leaves the shop out, and from high above the town the shop's roof covers its room. */
    function elsewhere(act, eye, away) {
        const atHome = !!(town && act?.home);
        const roofed = !!(town && act?.city && eye > 9);
        town?.direct(act, animate ? clock : 2);
        outside.root.visible = !atHome;
        if (indoors && !(atHome || roofed)) renderer.shadowMap.needsUpdate = true;
        indoors = atHome || roofed;
        inside.root.visible = !indoors;
        sky.clear(!!(town && act?.city));
        outside.lookOut(away < 8 && !act?.city);
        /* Haze is set per shot: across a town it has to reach much further than along one pavement. */
        [scene.fog.near, scene.fog.far] = act?.fog ?? [34, 88];
    }

    function draw(dt) {
        const pose = journey.sample(at);
        const cue = director ? director(camera.aspect) : null;
        if (cue) {
            film.pos.set(...cue.pos);
            film.target.set(...cue.target);
            film.fov = cue.fov;
            film.shift = cue.shift;
        }
        /* A film may take the shop to another hour of the day, with its own people in it. */
        const view = cue?.station ? journey.station(cue.station) : pose;
        /* Eases over to the film and back again; cuts inside the film stay sharp. */
        held += ((cue ? 1 : 0) - held) * Math.min(dt * 6, 1);
        held = held > 0.998 ? 1 : held < 0.002 ? 0 : held;

        const act = cue ? cue.act ?? null : pose.act;
        /* A film may run the clock itself: a sunrise, figures counting up, a receipt printing. */
        if (sky.setTime(act?.time ?? view.time)) renderer.shadowMap.needsUpdate = true;
        outside.setNight(sky.night);
        outside.setDoor(cue ? cue.door ?? 0 : pose.door);
        inside.setNight(sky.night);
        if (view.room !== room) {
            room = view.room;
            inside.setRoom(room);
            outside.setClosed(room.closed);
            renderer.shadowMap.needsUpdate = true;
        }
        if (act?.home && !town && !fetching) {
            fetching = true;
            api.prepare().then(once, () => {});
        }
        inside.direct(act);
        outside.direct(act);
        elsewhere(act, ...(cue ? [cue.pos[1], cue.pos[2]] : [pose.pos.y, pose.pos.z]));
        inside.setRing(hushed ? 0 : view.ring);
        inside.setReceipt(act?.receipt ?? view.receipt);
        inside.setClock(act?.hour ?? view.hour);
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
        let shift = narrow ? pose.narrow : pose.shift;
        if (held) {
            camera.fov += (film.fov - camera.fov) * held;
            shift = [0, 1].map((n) => shift[n] + (film.shift[n] - shift[n]) * held);
        }
        camera.setViewOffset(width, height, -shift[0] * width, shift[1] * height, width, height);

        camera.position.copy(pose.pos);
        if (animate) {
            const reach = pose.inside ? 0.16 : 0.6;
            pointer.sx += (pointer.x - pointer.sx) * Math.min(dt * 3, 1);
            pointer.sy += (pointer.y - pointer.sy) * Math.min(dt * 3, 1);
            camera.position.x += pointer.sx * reach;
            camera.position.y += -pointer.sy * reach * 0.5 + Math.sin(clock * 0.5) * 0.012;
            /* A slow drift while you read, so the picture stays alive. */
            camera.position.x += Math.sin(clock * 0.19) * reach * 0.55;
            camera.position.z += Math.cos(clock * 0.15) * reach * 0.45;
        }
        if (entrance > 0) {
            entrance = Math.max(entrance - dt / 2.6, 0);
            if (entrance === 0) outside.flicker(); // the sign stutters into life as you arrive
            const far = entrance ** 3;
            camera.position.x += far * 9;
            camera.position.y += far * 6.5;
            camera.position.z += far * 7;
        }
        if (held) camera.position.lerp(film.pos, held);
        camera.lookAt(held ? aim.copy(pose.target).lerp(film.target, held) : pose.target);
        camera.updateProjectionMatrix();
        if (look) look.render(sky.night, act?.home ? 0.05 : 9);
        else renderer.render(scene, camera);

        if (!ready) {
            ready = true;
            onReady?.();
        }
    }

    /* If this device struggles, give up sharpness first, then shadows. */
    function watch(ms) {
        if (sample.level > 2 || ms > 200) return;
        if (entrance > 0) return;
        sample.total += ms;
        if (++sample.count < 90) return;
        const average = sample.total / sample.count;
        sample.count = sample.total = 0;
        if (average < 24) return;
        /* Cheapest step first: fewer pixels, then no finishing pass, then no shadows. */
        sample.level++;
        if (sample.level === 1) {
            ratio = 1;
            renderer.setPixelRatio(ratio);
            resize();
        } else if (sample.level === 2 && look) {
            look.dispose();
            look = null;
        } else {
            sample.level = 3;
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
    if (finish) look = buildLook(renderer, scene, camera, width, height);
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

    const api = {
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
        /** A film scene takes the camera: fn(aspect) says where it is before each frame. null hands it back,
            gently, or at once when the screen is dark for a cut. */
        film(fn, { cut = false } = {}) {
            director = fn;
            if (cut) held = fn ? 1 : 0;
        },
        /** The page has joined some stops into one film. */
        setStops(keys, as) { journey = createJourney(keys, as); refreshStill(); },
        /** The town and the home are built, so a film can go there. */
        get prepared() { return built; },
        hush() { hushed = true; },
        pause() { paused = true; stop(); },
        resume() { if (!paused) return; paused = false; start(); refreshStill(); },
        /** Builds the town and the home ahead of the film that visits them, so the cut to them never stalls. */
        prepare() {
            return (building ||= Promise.all([import('./city.js'), import('./home.js')]).then(([{ buildCity }, { buildHome }]) => {
                const city = buildCity(scene, { small });
                const home = buildHome(scene);
                if (shopName !== null) home.setShop(shopName);
                if (shopAccent !== null) home.setAccent(shopAccent);
                town = {
                    setShop: home.setShop,
                    setAccent: home.setAccent,
                    direct(act, t) {
                        city.direct(act?.city ?? null, !!act?.home, t);
                        home.direct(act?.home ?? null, t);
                    },
                };
                return look ? look.compile() : renderer.compileAsync(scene, camera);
            }).then(() => { built = true; }));
        },
        setShop(name) { shopName = name; outside.setShop(name); inside.setShop(name); town?.setShop(name); refreshStill(); },
        setAccent(hex) { shopAccent = hex; outside.setAccent(hex); inside.setAccent(hex); town?.setAccent(hex); refreshStill(); },
        setBooking(booking) { inside.setBooking(booking); refreshStill(); },
        refresh() { outside.refresh(); inside.refresh(); refreshStill(); },
    };
    return api;
}
