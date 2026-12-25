// The 3D shop behind the page. Loaded after the page itself, so words and buttons never wait for it.
import { THREE } from './kit.js';
import { buildSky } from './sky.js';
import { buildExterior } from './exterior.js';
import { buildInterior } from './interior.js';
import { buildRival } from './rival.js';
import { seated } from './marcus.js';
import { createJourney } from './journey.js';
import { buildLook, lighten } from './look.js';

/* Lets the browser answer a tap or move the loader between two heavy steps. */
const breathe = () => new Promise((done) => { setTimeout(done); });

/* Milliseconds one frame may take. The first is a full 60 a second with room to spare, because the views inside the
   shop and over the town cost more than the front of it; the second is a calm 30; past the last one the still page
   is the better visit. */
const SMOOTH = 13;
const HALF = 24;
const HOPELESS = 70;
/* A phone's screen has two or three times as many dots as a computer's, so a coarse picture shows there at once.
   It stays sharp, and a phone that cannot do that 60 times a second does it 30 times, evenly, like any film. */
const SHARP = [2, 1.7, 1.4, 1.15];
const SHARP_AT_60 = 2; // the last of them that is still worth 60 a second

export async function createWorld(canvas, { stops, animate = true, onStep, onFrame }) {
    const small = matchMedia('(max-width: 760px)').matches;
    // Phones and small machines draw straight to the screen; the others draw a picture first, which has its own smooth edges.
    const finish = !small && (navigator.deviceMemory || 8) >= 4;
    if (small) lighten();
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !finish, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    renderer.debug.checkShaderErrors = false; // asking for errors makes the browser wait for every shader
    let ratio = Math.min(window.devicePixelRatio || 1, small ? SHARP[0] : 1.6);
    renderer.setPixelRatio(ratio);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.2, 220);
    const sky = buildSky(scene, renderer, { shadowSize: small ? 1024 : 2048 });
    await breathe();
    const outside = buildExterior(scene);
    onStep?.('outside');
    await breathe();
    const inside = buildInterior(scene);
    onStep?.('inside');
    await breathe();
    const rival = buildRival(scene, inside.seat); // the barber over the road, and Marcus
    await breathe();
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
    let entered = false; // nothing moves until the page lets the visitor in
    let steady = false;  // every second frame is left out, evenly: a calm 30 a second looks better than a restless 45
    let drawn = last;    // when the picture was last drawn
    let queued = false;
    let paused = false;
    let look = null;
    let widest = 9;
    let director = null; // a film scene that has taken over the camera
    let hushed = false;  // with a film, the phone only rings when the film says so
    let town = null;     // the streets beyond the shop and Jordan's home, built the first time a film needs them
    let building = null;
    let built = false;
    let fetching = false; // a still picture that needs the town has asked for it
    let windowAt = null; // on an upright phone: how far down the picture the middle of the first screen's window is, 0 to 1
    let shopName = null;
    let shopAccent = null;
    let indoors = false; // whether the shop's own room is being left out of the picture
    let held = 0;        // how far the camera is from the journey's path towards the film's
    const film = { pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: 36, shift: [0, 0] };
    const aim = new THREE.Vector3();
    let entrance = 0; // the camera flies in once, when the shop first appears
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const sample = { count: 0, total: 0, late: 0, restless: 0, level: 0, looks: 0, climbs: 0, held: false };

    function resize() {
        width = canvas.clientWidth || innerWidth;
        height = canvas.clientHeight || innerHeight;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        look?.size(width, height);
    }

    /* One place at a time: a home, a bus or somebody's work leaves the shop out, and from high above the town the shop's
       roof covers its room. */
    function elsewhere(act, eye, away) {
        const atHome = !!(town && (act?.home || act?.place));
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

    /* Puts everything where it belongs for this moment, without drawing it. */
    function arrange(dt) {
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
        if ((act?.home || act?.place || act?.team) && !town && !fetching) {
            fetching = true;
            api.prepare().then(once, () => {});
        }
        inside.direct(act);
        outside.direct(act);
        rival.direct(act);
        elsewhere(act, ...(cue ? [cue.pos[1], cue.pos[2]] : [pose.pos.y, pose.pos.z]));
        inside.setRing(hushed ? 0 : view.ring);
        inside.setReceipt(act?.receipt ?? view.receipt);
        inside.setClock(act?.hour ?? view.hour);
        if (animate) {
            clock += dt;
            sky.update(clock, dt);
            outside.update(clock, dt);
            inside.update(clock);
            rival.update(clock);
        } else {
            sky.update(2, 0);
            outside.update(2, 1);
            inside.update(2);
            rival.update(2);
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
        if (narrow && windowAt !== null) shift = [shift[0], shift[1] + (0.5 - windowAt) * Math.max(1 - at, 0)];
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
        widest = act?.home || act?.place ? 0.05 : 9;
    }

    function paint() {
        if (look) look.render(sky.night, widest);
        else renderer.render(scene, camera);
    }

    function draw(dt) {
        arrange(dt);
        paint();
    }

    /* What a weak graphics chip gives up, one step at a time. None of the steps needs a new shader, so none of them
       makes the picture stop. A phone gives up a little sharpness and then every second frame; a computer gives up
       sharpness, then the shade in the corners, then sharpness again. Steps that change nothing here are left out. */
    const best = ratio;
    const LEVELS = (small ? SHARP.map((r) => [r, true]) : [[best, true], [1.3, true], [1, true], [1, false], [0.75, false]])
        .map(([r, corners]) => [Math.min(best, r), corners])
        .filter(([r, corners], i, all) => !i || r !== all[i - 1][0] || corners !== all[i - 1][1]);
    const LOWEST = LEVELS.length - 1;
    const FULL = small ? Math.min(SHARP_AT_60, LOWEST) : LOWEST; // the last level that is drawn at full speed
    function quality(level) {
        sample.level = level;
        ratio = LEVELS[level][0];
        look?.corners(LEVELS[level][1]);
        renderer.setPixelRatio(ratio);
        resize();
        canvas.dataset.quality = level;
    }

    /* How long one frame really takes, start to finish: reading a dot back makes the chip complete its work first. */
    const dot = new Uint8Array(4);
    function cost(tries = 3) {
        const gl = renderer.getContext();
        let least = Infinity;
        for (let i = 0; i < tries && (i < 1 || least < 80); i++) {
            const from = performance.now();
            paint();
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot);
            least = Math.min(least, performance.now() - from);
        }
        return least;
    }

    /* What another level would take, judged from what the present one takes. About a third of the work is the same at any size. */
    const guess = (ms, level) => ms * (0.35 + 0.65 * (LEVELS[level][0] / LEVELS[sample.level][0]) ** 2);

    /* 30 pictures a second, as sharp as this chip can draw them. */
    function calmly(ms) {
        const fits = LEVELS.findIndex((_, level) => guess(ms, level) < HALF);
        steady = true;
        quality(small && fits >= 0 ? fits : LOWEST);
    }

    /* While the visitor looks around: if frames come late, and it is the chip that is late, ease its work.
       And a computer that was only busy while the page opened gets its sharpness back. ms: since the last picture. */
    function watch(ms) {
        sample.total += Math.min(ms, 250);
        if (ms > (steady ? 45 : 26)) sample.late++;
        if (++sample.count < 60 && sample.total < 1500) return;
        const average = sample.total / sample.count;
        /* Most frames in time but every fourth one late is what the eye calls lag, whatever the average says. */
        sample.restless = sample.late > sample.count / 4 ? sample.restless + 1 : 0;
        const slow = average > (steady ? 45 : 22);
        sample.count = sample.total = sample.late = 0;
        const { level } = sample;
        if ((slow || sample.restless > 1) && !sample.held) {
            sample.restless = 0;
            const ms = cost(2);
            /* It is not the chip: a battery saver holds the screen at 30, or the page itself is busy. */
            if (ms < (slow ? SMOOTH : 9)) sample.held = !steady && average > 30;
            else if (!steady && level >= FULL) calmly(ms);
            else if (level < LOWEST) quality(level + 1);
            sample.looks = Math.max(sample.looks, 9); // one more look later, and then it stays as it is
        } else if ((level || steady) && sample.climbs < 4 && sample.looks < 12 && ++sample.looks % 4 === 0) {
            /* Tried out within this one frame, so nobody sees it if it turns out to be too much. */
            const ms = cost(2);
            if (steady && guess(ms, Math.max(level, FULL)) < SMOOTH * 0.95) {
                quality(Math.max(level, FULL));
                if (cost(2) < SMOOTH) { steady = false; sample.climbs++; } else quality(level);
            } else if (level && ms < (steady ? HALF : SMOOTH)) {
                quality(level - 1);
                if (cost(2) < (steady ? HALF : SMOOTH)) { sample.climbs++; sample.looks -= 3; } else quality(level);
            }
        }
        if (sample.level !== level) paint(); // a new size starts out empty
    }

    function loop(now) {
        frame = requestAnimationFrame(loop);
        const ms = now - last;
        last = now;
        pending += ms;
        const gap = goal - at;
        /* A phone's screen may refresh 120 times a second. 60 pictures are plenty, and keep it cool. */
        const since = now - drawn;
        if (since < (steady ? 27 : small ? 10.5 : 0)) {
            onFrame?.();
            return;
        }
        /* While a screen covers the shop and the camera is still, draw less often and save the battery. */
        if (every > 1 && Math.abs(gap) < 0.01 && ++tick % every) {
            onFrame?.();
            return;
        }
        const dt = Math.min(pending / 1000, 0.1);
        pending = 0;
        drawn = now;
        if (Math.abs(gap) > 2.5) at = goal - Math.sign(gap) * 1.6;
        at += (goal - at) * Math.min(dt * 6.5, 1);
        draw(dt);
        onFrame?.();
        if (every === 1) watch(since);
    }

    const once = () => {
        if (queued || !entered) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; draw(0); onFrame?.(); });
    };
    const refreshStill = () => { if (!animate) once(); };

    const start = () => {
        if (!entered || !animate || frame || paused || document.hidden) return;
        last = drawn = performance.now();
        frame = requestAnimationFrame(loop);
    };
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };

    resize();
    if (finish) look = buildLook(renderer, scene, camera, width, height);
    canvas.dataset.quality = 0;
    new ResizeObserver(() => { resize(); renderer.shadowMap.needsUpdate = true; if (!animate || paused) once(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); canvas.classList.remove('ready'); document.body.classList.add('late'); });
    if (animate && matchMedia('(pointer: fine)').matches) {
        addEventListener('pointermove', (e) => {
            pointer.x = (e.clientX / innerWidth) * 2 - 1;
            pointer.y = (e.clientY / innerHeight) * 2 - 1;
        }, { passive: true });
    }
    const api = {
        /** Everything slow that a first frame needs, done before anybody looks: shaders, uploads, and finding out how much
            this device can draw. Answers false when it cannot keep the shop moving at all. */
        async warm() {
            arrange(0);
            await (look ? look.compile() : renderer.compileAsync(scene, camera));
            await breathe();
            paint();
            if (!animate) return true;
            if (small) cost(6); // a phone's chip dozes until it is asked for something
            let ms = cost();
            while (ms > SMOOTH && sample.level < FULL) {
                await breathe();
                quality(sample.level + 1);
                ms = cost();
            }
            if (ms > (small ? SMOOTH : HALF)) calmly(ms);
            canvas.dataset.cost = ms.toFixed(1);
            if (ms < HOPELESS) return true;
            renderer.dispose();
            renderer.forceContextLoss(); // give the memory back
            return false;
        },
        /** The visitor is let in: the shop starts to move, and the camera flies in to it. */
        enter({ fly = true } = {}) {
            entered = true;
            entrance = animate && fly ? 1 : 0;
            if (animate) start();
            else once();
        },
        /** Journey position: 0 is the first stop, 1 the second, and so on. */
        to(position, { jump = false } = {}) {
            const next = animate ? position : Math.round(position);
            if (next === goal && !jump) return;
            goal = next;
            if (jump || !animate) at = goal;
            refreshStill();
        },
        get at() { return at; },
        /** What the shop is drawn on. It can be copied only in the frame it was drawn in. */
        canvas,
        /** Are the streets, the homes and the people of the story there? They are built while the page is already open. */
        get whole() { return Boolean(town); },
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
        /** The first screen leaves only a part of a phone free for the shop: y is the middle of it, in CSS pixels. */
        setWindow(y) { windowAt = y === null ? null : y / height; refreshStill(); },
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
            return (building ||= Promise.all([import('./city.js'), import('./home.js'), import('./places.js'), import('./team.js')]).then(async ([{ buildCity }, { buildHome }, { buildPlaces }, { buildTeam }]) => {
                await breathe();
                const city = await buildCity(scene, { small }, breathe);
                await breathe();
                const marcus = seated();
                await breathe();
                const home = await buildHome(scene, marcus, breathe);
                await breathe();
                const places = await buildPlaces(scene, marcus, breathe);
                await breathe();
                const team = await buildTeam(inside.root, breathe);
                if (shopName !== null) home.setShop(shopName);
                if (shopAccent !== null) home.setAccent(shopAccent);
                town = {
                    setShop: home.setShop,
                    setAccent: home.setAccent,
                    direct(act, t) {
                        city.direct(act?.city ?? null, !!act?.home, t);
                        home.direct(act?.home ?? null, t);
                        places.direct(act?.place ?? null, t);
                        team.direct(act?.team ?? null);
                        team.update(t);
                    },
                };
                await breathe();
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
