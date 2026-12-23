// Sound effects made from nothing but maths, so there is no licence to keep track of.
import { join } from 'node:path';
import { OUT, PUBLIC, writeWav, level, fade, toM4a } from './lib.mjs';

const RATE = 44100;
const seconds = (s) => new Float32Array(Math.round(s * RATE));
let seed = 7;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

/* `node sfx.mjs chime room` writes only those. */
const only = process.argv.slice(2);
function save(name, samples, peak, bitrate = 96000) {
    if (only.length && !only.includes(name)) return;
    const wav = join(OUT, `${name}.wav`);
    writeWav(wav, level([samples], peak), RATE);
    toM4a(wav, join(PUBLIC, `${name}.m4a`), bitrate);
    console.log(name, (samples.length / RATE).toFixed(2), 's');
}

/* An old desk telephone: a clapper hits two metal bells in turn, 22 times a second. */
function bell() {
    const out = seconds(2.9);
    const bells = [[1180, 2630, 3920], [1420, 3010, 4470]];
    const hit = (start, tones, force) => {
        const first = Math.round(start * RATE);
        for (let i = 0; i < RATE * 0.35 && first + i < out.length; i++) {
            const t = i / RATE;
            tones.forEach((f, n) => { out[first + i] += Math.sin(2 * Math.PI * f * t) * Math.exp(-t * (16 + n * 9)) * force / (n + 1.3); });
            if (t < 0.003) out[first + i] += noise() * force * 0.25;
        }
    };
    [0, 1.55].forEach((ring) => {
        for (let k = 0; k < 24; k++) hit(ring + k / 22, bells[k % 2], k < 2 ? 0.6 : 1);
    });
    return out;
}

/* Hair clippers: a mains buzz with a little rasp of hair on top. */
function clippers() {
    const out = seconds(2.4);
    let low = 0;
    for (let i = 0; i < out.length; i++) {
        const t = i / RATE;
        let buzz = 0;
        for (let h = 1; h <= 14; h++) buzz += Math.sin(2 * Math.PI * 117 * h * t + h) / h ** 1.15;
        low += (noise() - low) * 0.35;
        out[i] = buzz * (0.85 + 0.15 * Math.sin(2 * Math.PI * 7.3 * t)) + low * 0.5 * Math.max(Math.sin(2 * Math.PI * 2.1 * t), 0);
    }
    return fade([out], RATE, 0.25, 0.3)[0];
}

/* The rush of air under a cut from one shot to the next. */
function whoosh() {
    const out = seconds(0.55);
    let low = 0;
    let lower = 0;
    for (let i = 0; i < out.length; i++) {
        const k = i / out.length;
        const open = 0.02 + 0.3 * Math.sin(Math.PI * k) ** 2;
        low += (noise() - low) * open;
        lower += (low - lower) * 0.02;
        out[i] = (low - lower) * Math.sin(Math.PI * k) ** 2;
    }
    return out;
}

/* A tone that dies away: the building block of most small knocks and pings. */
function ping(out, start, freq, decay, force, length = 0.6) {
    const first = Math.round(start * RATE);
    for (let i = 0; i < RATE * length && first + i < out.length; i++) {
        const t = i / RATE;
        out[first + i] += Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * decay) * force * Math.min(t * 900, 1);
    }
}
/* A short burst of muffled noise: taps, clicks and paper. */
function tap(out, start, length, soft, force) {
    const first = Math.round(start * RATE);
    let low = 0;
    for (let i = 0; i < RATE * length && first + i < out.length; i++) {
        low += (noise() - low) * soft;
        out[first + i] += low * Math.exp((-i / (RATE * length)) * 5) * force;
    }
}

/* A pencil moving on paper in quick little strokes. */
function scribble() {
    const out = seconds(1.2);
    let low = 0;
    let lower = 0;
    for (let i = 0; i < out.length; i++) {
        const t = i / RATE;
        low += (noise() - low) * 0.5;
        lower += (low - lower) * 0.12;
        const stroke = Math.abs(Math.sin(t * 19 + Math.sin(t * 7) * 2)) ** 3;
        out[i] = (low - lower) * stroke;
    }
    return fade([out], RATE, 0.05, 0.15)[0];
}

/* Two words running into each other. */
function thud() {
    const out = seconds(0.7);
    ping(out, 0, 74, 11, 1);
    ping(out, 0, 112, 18, 0.5);
    tap(out, 0, 0.08, 0.2, 1.4);
    return out;
}

/* The little bell over a shop door. */
function door() {
    const out = seconds(1.6);
    [[0, 2093], [0.13, 2637]].forEach(([at, f]) => {
        ping(out, at, f, 4.5, 0.7, 1.4);
        ping(out, at, f * 2.76, 9, 0.25, 0.8);
    });
    return out;
}

/* A wall switch. */
function click() {
    const out = seconds(0.3);
    tap(out, 0, 0.012, 0.7, 1);
    ping(out, 0.004, 190, 45, 0.6, 0.15);
    tap(out, 0.055, 0.01, 0.5, 0.5);
    return out;
}

/* Crickets and a far road: the shop after dark. */
function night() {
    const out = seconds(6);
    let low = 0;
    for (let i = 0; i < out.length; i++) {
        const t = i / RATE;
        low += (noise() - low) * 0.008;
        const chirp = Math.sin(2 * Math.PI * 4300 * t) * Math.max(Math.sin(2 * Math.PI * 17 * t), 0) * (Math.sin(2 * Math.PI * 1.1 * t) > 0.55 ? 1 : 0);
        out[i] = low * 2.4 + chirp * 0.09;
    }
    return fade([out], RATE, 0.4, 0.5)[0];
}

/* A desk calculator, one key after another. */
function keys() {
    const out = seconds(1.8);
    [0, 0.17, 0.31, 0.52, 0.66, 0.9, 1.02, 1.28, 1.55].forEach((at, i) => {
        tap(out, at, 0.014, 0.55, 0.9);
        ping(out, at, 1500 + (i % 3) * 140, 60, 0.35, 0.1);
    });
    return out;
}

/* Slips of paper sliding onto one another. */
function paper() {
    const out = seconds(1.7);
    for (let i = 0; i < 16; i++) tap(out, i * 0.09 + ((i * 37) % 7) * 0.012, 0.07 + (i % 3) * 0.02, 0.32 + (i % 4) * 0.08, 0.6);
    return out;
}

/* A number landing on screen. */
function pop() {
    const out = seconds(0.25);
    for (let i = 0; i < out.length; i++) {
        const t = i / RATE;
        out[i] = Math.sin(2 * Math.PI * (340 * t + 2600 * t * t)) * Math.exp(-t * 28) * Math.min(t * 800, 1);
    }
    return out;
}

/* Something good arriving: a small rising chord. */
function shimmer() {
    const out = seconds(2.2);
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        ping(out, i * 0.09, f, 2.6, 0.5, 1.8);
        ping(out, i * 0.09, f * 2.001, 4, 0.14, 1.4);
    });
    return out;
}

/* A booking has landed: two soft bells, the second higher. */
function chime() {
    const out = seconds(1.6);
    [[0, 880], [0.16, 1318.5]].forEach(([at, f]) => {
        ping(out, at, f, 4, 0.6, 1.3);
        ping(out, at, f * 2.76, 9, 0.12, 0.6);
    });
    return out;
}

/* A quiet living room at night: the faintest air, and nothing else. */
function room() {
    const out = seconds(6);
    let low = 0;
    let lower = 0;
    for (let i = 0; i < out.length; i++) {
        low += (noise() - low) * 0.02;
        lower += (low - lower) * 0.004;
        out[i] = (low - lower) + Math.sin(2 * Math.PI * 60 * (i / RATE)) * 0.004;
    }
    return fade([out], RATE, 0.4, 0.5)[0];
}

save('phone', bell(), 0.7);
save('scribble', scribble(), 0.45, 64000);
save('thud', thud(), 0.75, 64000);
save('door', door(), 0.5, 64000);
save('click', click(), 0.7, 64000);
save('night', night(), 0.35, 64000);
save('keys', keys(), 0.5, 64000);
save('paper', paper(), 0.5, 64000);
save('pop', pop(), 0.6, 64000);
save('shimmer', shimmer(), 0.5, 64000);
save('clippers', clippers(), 0.5);
save('whoosh', whoosh(), 0.6);
save('chime', chime(), 0.55, 64000);
save('room', room(), 0.3, 64000);
