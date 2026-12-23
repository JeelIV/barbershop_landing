// Cuts a short bed out of a downloaded track and fades its ends.
//   node music.mjs <source file> <name> [start seconds] [length seconds]
import { join } from 'node:path';
import { OUT, PUBLIC, readWav, writeWav, toWav, toM4a, level, fade } from './lib.mjs';

const [source, name, from, long] = process.argv.slice(2);
if (!source || !name) throw new Error('Give a source file and a name.');

const full = join(OUT, `${name}-full.wav`);
toWav(source, full);
const { channels, rate } = readWav(full);

/* Without a start time, skip any silent opening. */
const loud = channels[0].findIndex((v) => Math.abs(v) > 0.03);
const start = !from ? Math.max(loud - rate * 0.1, 0) : Number(from) * rate;
const cut = channels.map((c) => c.slice(Math.round(start), Math.round(start + Number(long || 12) * rate)));

const wav = join(OUT, `${name}.wav`);
writeWav(wav, fade(level(cut, 0.8), rate, 0.4, 1.6), rate);
toM4a(wav, join(OUT, `${name}.m4a`), 96000);
// The beds the page plays.
if (['problems', 'money', 'turn', 'home', 'day'].includes(name)) toM4a(wav, join(PUBLIC, `${name}-music.m4a`), 80000);
console.log(name, 'from', (start / rate).toFixed(2), 's,', (cut[0].length / rate).toFixed(2), 's long');
