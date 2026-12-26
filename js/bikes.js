// What makes one motorcycle differ from another. Physics, sound and the model all read this. Names and designs are our own.
// Lengths in metres, mass in kg, torque in Nm, angles in radians. z is measured forward from the centre of mass.
export const BIKES = {
  supermoto400: {
    id: 'supermoto400', name: 'Kotiya 400 SM', kind: 'Supermoto',
    mass: 138, lf: 0.76, lr: 0.70, hcg: 0.64, inertia: 62,      // wheelbase 1.46, centre of mass height, pitch inertia
    rF: 0.300, rR: 0.306, section: 0.066,                       // tyre radii and half width
    droop: 0.085, travel: 0.155, damp: 1050,                    // suspension: sag from full extension, bump travel, damping
    torque: [[0, 0], [1000, 15], [2500, 27], [4000, 33], [6500, 38], [7800, 36.5], [9000, 32], [10000, 24]], idle: 1450, limit: 9400, redline: 8800,
    flywheel: 0.013, drag: 4.2, dragRise: 0.00085, clutch: 78,  // crank inertia, engine braking, clutch capacity
    gears: [19.5, 13.7, 10.5, 8.5, 7.1], eff: 0.93,
    cda: 0.60, maxLean: 0.93, flick: 7.2,                       // drag area, lean limit, how quickly it tips in
    tank: 8, reserve: 1.6, thirst: 2.1e-6,                      // litres, litres, litres per joule: about 15 km to a tank, because this is a small map
    brakeF: 2300, brakeR: 1250,                                 // most braking force each brake can ask for, N
    grip: { tar: 1.03, tarWet: 0.68, earth: 0.84, earthWet: 0.68, grass: 0.78, grassWet: 0.62, sand: 0.66, sandWet: 0.68, mud: 0.5, mudWet: 0.44, bush: 0.66, bushWet: 0.56 },
    fire: [0], tone: { bore: 1, pipe: 0.0088, rasp: 0.55, thump: 1 }, // firing angles in turns of the cam, exhaust character
    pop: { eager: 0.85, crackle: 0.8, loud: 1, pitch: 1, body: 0.75, size: 1 }, // backfire: how readily, how much crackle, loudness, tone, low end, flame size
  },
};
export const RIDER_MASS = 76;
/** Drag of the surface itself, as a share of weight. */
export const ROLL = { tar: 0.014, earth: 0.028, grass: 0.045, sand: 0.085, mud: 0.09, bush: 0.17 };
export function torqueAt(S, rpm) { const T = S.torque; for (let i = 1; i < T.length; i++) if (rpm <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i]; return x + (y - x) * (rpm - a) / (b - a); } return 0; }
