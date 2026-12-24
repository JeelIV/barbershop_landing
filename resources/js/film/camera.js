// Where the camera is at a moment of a beat. Each shot runs until the next one starts, from one point to
// another, bending by way of a middle one if it has three. tall: replaces any of it on upright screens.
import { clamp, smooth } from './timing.js';

const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const along = (points, k) => (points.length === 3
    ? mix(mix(points[0], points[1], k), mix(points[1], points[2], k), k)
    : mix(points[0], points[1], k));

export function cameraAt(beat, local, aspect) {
    let i = beat.shots.length - 1;
    while (i > 0 && local < beat.shots[i].at) i--;
    const shot = beat.shots[i];
    const until = beat.shots[i + 1]?.at ?? beat.own ?? beat.length;
    const k = smooth(clamp((local - shot.at) / (until - shot.at)));
    const own = aspect < 0.9 ? { ...shot, ...shot.tall } : shot;
    return {
        pos: along(own.pos, k),
        target: along(own.target, k),
        fov: own.fov[0] + (own.fov[1] - own.fov[0]) * k,
        shift: own.shift ?? [0, 0],
    };
}
