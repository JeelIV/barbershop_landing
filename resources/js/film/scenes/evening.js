// What the four parts of Jordan's evening share: the shop after closing, the streets, and the room.

/* A point in Jordan's room, measured from its floor (see world/home.js). */
export const room = (x, y, z) => [24 + x, 6 + y, -34.1 + z];

/* A sign that stutters on, holds, and goes out again. */
export const blink = (s) => (s < 0 ? 0 : s < 0.14 ? 1 : s < 0.28 ? 0.08 : s < 1.5 ? 1 : Math.max(1 - (s - 1.5) / 0.6, 0));

/* The shop is shut and its street is quiet, whatever else is going on. */
export const shut = { late: 0, still: true, power: 0.06, shut: 0.55, sign: 0 };

/* In the room: its lamp, Jordan, and the town through the window. */
export const indoors = (lift = 1, screen = 1) => ({ ...shut, deep: 1, fog: [24, 96], city: { focus: 1 }, home: { lift, screen } });

/* Over Jordan's shoulder, at the phone, with the room beyond. It drifts there while the real screen is up. */
export const SHOULDER = { pos: [room(1.5, 2.2, 2.25), room(1.2, 2.05, 1.85)], target: [room(-0.45, 0.95, -0.2), room(-0.3, 1.05, 0.05)], fov: [47, 41] };
export const BEHIND = { pos: [room(1.2, 2.05, 1.85), room(1.45, 2.16, 2.15)], target: [room(-0.3, 1.05, 0.05), room(-0.35, 1.02, -0.05)], fov: [41, 44] };
