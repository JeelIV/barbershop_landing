// The narrator, music and effects. Nothing sounds until the visitor asks for it.

/* The volume at `t` along a list of [time, volume] points. */
export function volumeAt(points, t) {
    if (t <= points[0][0]) return points[0][1];
    for (let i = 1; i < points.length; i++) {
        const [t1, v1] = points[i];
        if (t > t1) continue;
        const [t0, v0] = points[i - 1];
        return v0 + (v1 - v0) * ((t - t0) / (t1 - t0 || 1));
    }
    return points[points.length - 1][1];
}

const STUCK = 1200; // ms

export function createSound() {
    let ctx = null;
    let out = null;
    let live = [];
    let zero = null; // the audio clock's time at which the scene began
    let late = 0; // how long the sound takes to reach the ear: next to nothing from a loudspeaker, up to a third of a second in wireless headphones
    let looked = 0;
    let moved = 0; // when the audio clock was last seen to move
    const decoded = new Map();

    const sound = {
        on: false,
        muted: false, // switched off by hand: nothing switches it on again by itself
        /* Told when somebody switches the sound, so that every button for it can say the same. */
        onChange: () => {},

        /* Call inside a click or a key press: a browser only allows sound then. */
        enable() {
            if (!ctx) {
                ctx = new AudioContext();
                // Without this an iPhone with its silent switch on plays nothing.
                if (navigator.audioSession) navigator.audioSession.type = 'playback';
            }
            ctx.resume();
            sound.on = true;
            sound.muted = false;
            sound.onChange();
        },
        disable() {
            sound.on = false;
            sound.muted = true;
            sound.stop();
            sound.onChange();
        },

        /* Files are fetched only once somebody wants to hear them. */
        async load(urls) {
            await Promise.all([...new Set(urls)].map(async (url) => { // the same click is used many times
                if (decoded.has(url)) return;
                const data = await (await fetch(url)).arrayBuffer();
                decoded.set(url, await ctx.decodeAudioData(data));
            }));
        },

        /* Plays the cues as though the scene had begun `from` seconds ago. */
        play(cues, from = 0) {
            sound.stop();
            if (!sound.on || !ctx) return;
            zero = ctx.currentTime + 0.05 - from;
            moved = performance.now();
            out = ctx.createGain();
            out.gain.value = 0.85; // headroom: voice, bell and music can peak together
            out.connect(ctx.destination);
            for (const cue of cues) {
                const buffer = decoded.get(cue.url);
                if (!buffer) continue;
                const end = cue.end ?? (cue.loop ? null : cue.at + buffer.duration);
                if (end !== null && end <= from) continue;
                const points = Array.isArray(cue.volume) ? cue.volume : [[cue.at, cue.volume ?? 1]];
                const gain = ctx.createGain();
                gain.gain.setValueAtTime(volumeAt(points, from), ctx.currentTime);
                points.filter(([t]) => t > from).forEach(([t, v]) => gain.gain.linearRampToValueAtTime(v, zero + t));

                const source = ctx.createBufferSource();
                source.buffer = buffer;
                source.loop = Boolean(cue.loop);
                source.connect(gain).connect(out);
                const skip = Math.max(from - cue.at, 0);
                source.start(Math.max(zero + cue.at, ctx.currentTime), cue.loop ? skip % buffer.duration : skip);
                if (cue.end !== undefined) source.stop(zero + cue.end);
                live.push(source);
            }
        },

        /* Seconds into the scene as it is heard, or null when there is no sound to follow. The browser learns how late the
           sound is only while it plays, so the picture gives way a little at a time and never stands still for it.
           A clock that says it runs but stands still (a loudspeaker that fell asleep with the computer) is no clock. */
        time() {
            if (zero === null || ctx.state !== 'running') return null;
            const now = ctx.currentTime;
            if (now !== looked) moved = performance.now();
            else if (performance.now() - moved > STUCK) return null;
            const give = Math.min(Math.max(now - looked, 0), 0.1) * 0.1;
            looked = now;
            late += Math.min(Math.max(Math.min(ctx.outputLatency || 0, 0.4) - late, -give), give);
            return now - zero - late;
        },

        stop() {
            zero = null;
            const gone = live;
            const bus = out;
            live = [];
            out = null;
            if (!bus) return;
            bus.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
            gone.forEach((source) => { try { source.stop(ctx.currentTime + 0.25); } catch { /* already over */ } });
        },
    };
    return sound;
}
