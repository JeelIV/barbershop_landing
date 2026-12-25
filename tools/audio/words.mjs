// When each word of a recording is said. wav2vec2 (Apache 2.0) runs on this computer: it hears letters, 50 times a second, and
// because the words are known, all that is left is to find where they lie. The page shows each word at that moment.
import { createRequire } from 'node:module';

const packages = createRequire(createRequire(import.meta.url).resolve('kokoro-js')); // it comes with the narrator
const { AutoModelForCTC, Tensor } = packages('@huggingface/transformers');
const model = await AutoModelForCTC.from_pretrained('Xenova/wav2vec2-base-960h', { dtype: 'q8', device: 'cpu' });

const LETTERS = { '|': 4, E: 5, T: 6, A: 7, O: 8, N: 9, I: 10, H: 11, S: 12, R: 13, D: 14, L: 15, U: 16, M: 17, W: 18, C: 19, F: 20, G: 21, Y: 22, P: 23, B: 24, V: 25, K: 26, "'": 27, X: 28, J: 29, Q: 30, Z: 31 };
const EAR = 16000; // what it was taught with
const FRAME = 0.02;
const ONSET = 0.03; // it is sure of a letter a little after it has begun
const spelled = (word) => word.toUpperCase().replace(/’/g, "'").replace(/[^A-Z']/g, '');

function resample(samples, rate) {
    const out = new Float32Array(Math.floor((samples.length * EAR) / rate));
    for (let i = 0; i < out.length; i++) {
        const x = (i * rate) / EAR;
        const a = Math.floor(x);
        out[i] = samples[a] + ((samples[a + 1] ?? 0) - samples[a]) * (x - a);
    }
    const mean = out.reduce((sum, v) => sum + v, 0) / out.length;
    const spread = Math.sqrt(out.reduce((sum, v) => sum + (v - mean) ** 2, 0) / out.length) || 1;
    return out.map((v) => (v - mean) / spread);
}

/** The seconds at which each of these words starts in this sound. */
export async function hear(samples, rate, said) {
    const words = said.split(/\s+/).filter((word) => spelled(word));
    const sound = resample(samples, rate);
    const { logits } = await model({ input_values: new Tensor('float32', sound, [1, sound.length]) });
    const [, frames, size] = logits.dims;
    const chance = (f, letter) => logits.data[f * size + letter] - Math.log(total[f]);
    const total = Array.from({ length: frames }, (_, f) => logits.data.slice(f * size, (f + 1) * size).reduce((sum, v) => sum + Math.exp(v), 0));

    /* The way through: a silence, a letter, a silence, a letter ... staying in one as long as it lasts. */
    const path = [0];
    const starts = [];
    words.forEach((word, n) => {
        if (n) path.push(LETTERS['|'], 0);
        starts.push(path.length);
        [...spelled(word)].forEach((letter) => path.push(LETTERS[letter], 0));
    });
    const came = [];
    let best = path.map((_, s) => (s < 2 ? chance(0, path[s]) : -Infinity));
    for (let f = 1; f < frames; f++) {
        const from = [];
        best = path.map((letter, s) => {
            const ways = [[best[s], s], [best[s - 1] ?? -Infinity, s - 1]];
            if (letter && s > 1 && path[s - 2] !== letter) ways.push([best[s - 2], s - 2]); // no silence between two different letters
            const [score, way] = ways.reduce((a, b) => (b[0] > a[0] ? b : a));
            from.push(way);
            return score + chance(f, letter);
        });
        came.push(from);
    }
    const first = new Map(); // state → the first frame spent in it
    let s = best.at(-1) > best.at(-2) ? path.length - 1 : path.length - 2;
    for (let f = frames - 1; f >= 0; f--) {
        first.set(s, f);
        if (f) s = came[f - 1][s];
    }
    return words.map((word, n) => ({ word: spelled(word), at: Math.max((first.get(starts[n]) ?? 0) * FRAME - ONSET, 0) }));
}

/** The same for the words as they are written: "$35" is said as three words, "ChairThread" as two. */
export function written(text, heard) {
    const page = text.split(/\s+/).filter(Boolean);
    const a = page.flatMap((word, n) => [...spelled(word)].map((letter) => ({ letter, n })));
    const b = heard.flatMap(({ word, at }) => [...word].map((letter, i) => ({ letter, at: i ? null : at })));
    /* The longest run of letters both have in common, in order. */
    const same = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) same[i][j] = a[i].letter === b[j].letter ? same[i + 1][j + 1] + 1 : Math.max(same[i + 1][j], same[i][j + 1]);
    const starts = page.map(() => null);
    for (let i = 0, j = 0; i < a.length && j < b.length;) {
        if (a[i].letter === b[j].letter && same[i][j] === same[i + 1][j + 1] + 1) {
            if (a[i].n !== a[i - 1]?.n && b[j].at !== null) starts[a[i].n] = b[j].at;
            i++;
            j++;
        } else if (same[i + 1][j] >= same[i][j + 1]) i++;
        else j++;
    }
    /* A word that is said quite differently, a figure, comes evenly between its neighbours. */
    starts[0] ??= heard[0].at;
    const end = heard.at(-1).at;
    for (let i = 1; i < starts.length; i++) {
        if (starts[i] !== null) continue;
        let next = i;
        while (next < starts.length && starts[next] === null) next++;
        const to = next < starts.length ? starts[next] : end + 0.2;
        starts[i] = starts[i - 1] + (to - starts[i - 1]) / (next - i + 1);
    }
    return starts.map((at) => +at.toFixed(3));
}
