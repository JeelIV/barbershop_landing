// Where the places away from the shop stand in the world, for the scenes that send the camera there: [x, floor, z].
// In each of them Marcus sits on the very same spot, so a cut changes everything but the person and the phone.
export const WORK = [60, 0, 40];
export const BUS = [60, 0, -40];
export const SOFA = [24, 6, -33.24]; // in the living room of home.js, facing the other way

/* Part 3: everybody comes to you with a question while you cut. */
export const EVERYBODY = { mine: true, still: true, alone: true, quiet: true, snip: 0, look: 0.5, first: 'seated', third: 'seated', swivel: 1.08, team: {
    riley: { at: [-3.7, -8.2], ry: -2.3, look: [0.05, 0] },
    alex: { at: [-3.55, -11.05], ry: -0.62, pose: 'ask', apron: true, look: [0.05, 0] },
    guest: { at: [-2.5, -11.35], ry: -0.95, look: [0.05, 0] },
} };
