// Small WAV helpers for the voice, effects and music scripts. macOS `afconvert` does the AAC encoding.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const OUT = join(HERE, 'out');
export const PUBLIC = join(HERE, '../../public/audio/film');
mkdirSync(OUT, { recursive: true });
mkdirSync(PUBLIC, { recursive: true });

/** channels: an array of Float32Array, all the same length. */
export function writeWav(path, channels, rate) {
    const n = channels.length;
    const frames = channels[0].length;
    const buf = Buffer.alloc(44 + frames * n * 2);
    buf.write('RIFF', 0);
    buf.writeUInt32LE(36 + frames * n * 2, 4);
    buf.write('WAVEfmt ', 8);
    buf.writeUInt32LE(16, 16);
    buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(n, 22);
    buf.writeUInt32LE(rate, 24);
    buf.writeUInt32LE(rate * n * 2, 28);
    buf.writeUInt16LE(n * 2, 32);
    buf.writeUInt16LE(16, 34);
    buf.write('data', 36);
    buf.writeUInt32LE(frames * n * 2, 40);
    for (let i = 0; i < frames; i++) {
        for (let c = 0; c < n; c++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, channels[c][i])) * 32767), 44 + (i * n + c) * 2);
    }
    writeFileSync(path, buf);
}

export function readWav(path) {
    const buf = readFileSync(path);
    let at = 12;
    let n = 1;
    let rate = 44100;
    while (at + 8 <= buf.length) {
        const id = buf.toString('ascii', at, at + 4);
        const size = buf.readUInt32LE(at + 4);
        if (id === 'fmt ') {
            n = buf.readUInt16LE(at + 10);
            rate = buf.readUInt32LE(at + 12);
        }
        if (id === 'data') {
            const frames = Math.floor(size / (n * 2));
            const channels = Array.from({ length: n }, () => new Float32Array(frames));
            for (let i = 0; i < frames; i++) {
                for (let c = 0; c < n; c++) channels[c][i] = buf.readInt16LE(at + 8 + (i * n + c) * 2) / 32768;
            }
            return { channels, rate };
        }
        at += 8 + size + (size % 2);
    }
    throw new Error(`No sound data in ${path}`);
}

export const peakOf = (channels) => channels.reduce((top, c) => c.reduce((a, v) => Math.max(a, Math.abs(v)), top), 0);

/** Scales every channel so the loudest sample sits at `to`. */
export function level(channels, to) {
    const k = to / (peakOf(channels) || 1);
    channels.forEach((c) => c.forEach((v, i) => { c[i] = v * k; }));
    return channels;
}

export function fade(channels, rate, inS, outS) {
    channels.forEach((c) => {
        const a = Math.round(inS * rate);
        const b = Math.round(outS * rate);
        for (let i = 0; i < a; i++) c[i] *= i / a;
        for (let i = 0; i < b; i++) c[c.length - 1 - i] *= i / b;
    });
    return channels;
}

export const toM4a = (wav, m4a, bitrate = 64000) => execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', String(bitrate), wav, m4a]);
export const toWav = (from, wav, rate = 44100) => execFileSync('afconvert', ['-f', 'WAVE', '-d', `LEI16@${rate}`, from, wav]);
