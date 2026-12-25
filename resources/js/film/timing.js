// Small helpers every scene uses. Times are seconds from the start of the scene.
import voice from './voice.json';

export const clamp = (v, lo = 0, hi = 1) => Math.min(Math.max(v, lo), Math.max(lo, hi));
export const smooth = (k) => k * k * (3 - 2 * k);
/* 0 before `from`, 1 after `to`, eased between. */
export const ramp = (t, from, to) => smooth(clamp((t - from) / (to - from)));
/* A problem's own video has two halves, and each opens with a card that says which one it is. This long until the scene begins. */
export const LEAD = 1.25;
export const file = (name) => `/audio/film/${name}.m4a`;

/* A recording. Made again, it gets another address, so an old one kept by the browser is never played to new words. */
export const spokenFile = (clip) => (voice[clip].v ? `${file(`${clip}-voice`)}?v=${voice[clip].v}` : file(`${clip}-voice`));

/* The narrator's line in a scene: each sentence, and when it starts and ends. inside: when each piece of a sentence starts;
   words: when each word of it is said. */
export function line(clip, at) {
    const { phrases, length } = voice[clip];
    return {
        clip, at, end: at + length, text: phrases.map((p) => p.text), from: phrases.map((p) => at + p.from), to: phrases.map((p) => at + p.to),
        inside: phrases.map((p) => (p.inside ?? [p.from]).map((s) => at + s)), words: phrases.map((p) => p.words?.map((s) => at + s)),
    };
}

/* A line of the page as separate sentences: the first is shown large, so it goes without its full stop. */
export const sentences = (text) => text.split(/(?<=\.)\s+/).map((part, i) => (i ? part : part.replace(/\.$/, '')));
