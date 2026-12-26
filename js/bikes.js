// What makes one motorcycle differ from another. Physics, sound and the model all read this. The bikes carry the names of real ones, in plain lettering; the shapes and numbers are our own reading of them, tuned for this map.
// Lengths in metres, mass in kg, torque in Nm, angles in radians. z is measured forward from the centre of mass.
export const BIKES = {
  supermoto400: {
    id: 'supermoto400', name: 'Suzuki DR-Z400SM', mark: ['DR-Z', '400'], shape: 'sm', paint: 'sun', kind: 'Supermoto', about: 'Strong and quick to turn. Happy on tar, fair on earth.',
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
  xr250: {
    id: 'xr250', name: 'Honda XR250', mark: ['XR', '250'], shape: 'trail', paint: 'red', kind: 'Trail', about: 'Easy anywhere, soft springs, gentle engine, sips petrol.',
    mass: 124, lf: 0.79, lr: 0.72, hcg: 0.68, inertia: 64, rF: 0.350, rR: 0.335, section: 0.058, droop: 0.095, travel: 0.18, damp: 1080,
    torque: [[0, 0], [1000, 11], [2500, 18], [4000, 21.5], [6500, 24], [8000, 22.5], [9500, 18], [10500, 12]], idle: 1400, limit: 9900, redline: 9300,
    flywheel: 0.011, drag: 3, dragRise: 0.0007, clutch: 52, gears: [25.5, 18, 13.6, 10.9, 9.1, 7.9], eff: 0.92, cda: 0.62, maxLean: 0.84, flick: 6.4,
    tank: 9.5, reserve: 1.8, thirst: 1.9e-6, brakeF: 2050, brakeR: 1200,
    grip: { tar: 0.95, tarWet: 0.66, earth: 0.92, earthWet: 0.76, grass: 0.86, grassWet: 0.7, sand: 0.75, sandWet: 0.77, mud: 0.6, mudWet: 0.54, bush: 0.74, bushWet: 0.63 },
    fire: [0], tone: { bore: 0.8, pipe: 0.0106, rasp: 0.3, thump: 0.9 }, pop: { eager: 0.5, crackle: 0.5, loud: 0.7, pitch: 1.12, body: 0.7, size: 0.75 },
  },
  wr250f: {
    id: 'wr250f', name: 'Yamaha WR250F', mark: ['WR', '250F'], shape: 'enduro', paint: 'blue', kind: 'Enduro', about: 'Light and grippy off the road. Quick to answer.',
    mass: 114, lf: 0.79, lr: 0.70, hcg: 0.69, inertia: 53, rF: 0.350, rR: 0.335, section: 0.060, droop: 0.1, travel: 0.2, damp: 940,
    torque: [[0, 0], [1000, 12], [2500, 20], [4000, 24.5], [6500, 28], [8500, 28.5], [10000, 25], [11500, 17]], idle: 1600, limit: 11000, redline: 10300,
    flywheel: 0.0085, drag: 3.4, dragRise: 0.0008, clutch: 60, gears: [26, 19, 14.6, 11.7, 9.6, 8.1], eff: 0.92, cda: 0.60, maxLean: 0.84, flick: 7.6,
    tank: 7.5, reserve: 1.5, thirst: 2.2e-6, brakeF: 2050, brakeR: 1200,
    grip: { tar: 0.9, tarWet: 0.6, earth: 0.98, earthWet: 0.84, grass: 0.92, grassWet: 0.78, sand: 0.84, sandWet: 0.86, mud: 0.7, mudWet: 0.64, bush: 0.8, bushWet: 0.7 },
    fire: [0], tone: { bore: 0.8, pipe: 0.0078, rasp: 0.62, thump: 0.8 }, pop: { eager: 0.85, crackle: 0.9, loud: 0.9, pitch: 1.2, body: 0.6, size: 0.9 },
  },
  crf250r: {
    id: 'crf250r', name: 'Honda CRF250R', mark: ['CRF', '250R'], frame: '#a4a7a9', shape: 'mx', paint: 'red', kind: 'Motocross', about: 'The lightest, best on jumps and mud. Small tank, nervous on tar.',
    mass: 106, lf: 0.79, lr: 0.69, hcg: 0.70, inertia: 50, rF: 0.350, rR: 0.332, section: 0.062, droop: 0.1, travel: 0.215, damp: 950,
    torque: [[0, 0], [1000, 9], [2500, 16], [4500, 23], [7000, 28], [9500, 29.5], [11500, 26], [13000, 18]], idle: 1850, limit: 12500, redline: 11700,
    flywheel: 0.0068, drag: 3.6, dragRise: 0.00075, clutch: 62, gears: [27, 20.4, 16.2, 13.2, 11], eff: 0.92, cda: 0.60, maxLean: 0.82, flick: 8,
    tank: 6, reserve: 1.2, thirst: 2.5e-6, brakeF: 2000, brakeR: 1150,
    grip: { tar: 0.86, tarWet: 0.55, earth: 1.02, earthWet: 0.88, grass: 0.95, grassWet: 0.82, sand: 0.9, sandWet: 0.92, mud: 0.76, mudWet: 0.7, bush: 0.84, bushWet: 0.74 },
    fire: [0], tone: { bore: 0.8, pipe: 0.0066, rasp: 0.85, thump: 0.7 }, pop: { eager: 0.95, crackle: 1, loud: 1.05, pitch: 1.28, body: 0.55, size: 1.05 },
  },
  gixxersf: {
    id: 'gixxersf', name: 'Suzuki Gixxer SF', mark: ['GIXXER', 'SF'], shape: 'sport', paint: 'blue', kind: 'Sport', about: 'Small engine, slippery shape, sharp on tar. Sips petrol.',
    mass: 136, lf: 0.69, lr: 0.66, hcg: 0.58, inertia: 52, rF: 0.292, rR: 0.302, section: 0.062, droop: 0.06, travel: 0.11, damp: 1300,
    torque: [[0, 0], [1000, 6.5], [2500, 10.4], [4500, 13], [7000, 14.4], [9000, 14.3], [10500, 12.6], [12000, 8]], idle: 1500, limit: 11400, redline: 10700,
    flywheel: 0.0075, drag: 2.3, dragRise: 0.00055, clutch: 38, gears: [33, 22.5, 16.9, 13.6, 11.4, 9.9], eff: 0.93, cda: 0.36, maxLean: 0.98, flick: 7.4,
    tank: 9, reserve: 1.6, thirst: 2.0e-6, brakeF: 2250, brakeR: 1100,
    grip: { tar: 1.07, tarWet: 0.72, earth: 0.74, earthWet: 0.56, grass: 0.66, grassWet: 0.5, sand: 0.52, sandWet: 0.54, mud: 0.4, mudWet: 0.34, bush: 0.56, bushWet: 0.46 },
    fire: [0], tone: { bore: 0.7, pipe: 0.0061, rasp: 0.4, thump: 0.55 }, pop: { eager: 0.55, crackle: 0.7, loud: 0.65, pitch: 1.42, body: 0.45, size: 0.65 },
  },
  ns200: {
    id: 'ns200', name: 'Bajaj Pulsar NS200', mark: ['PULSAR', 'NS200'], shape: 'naked', paint: 'night', kind: 'Naked', about: 'Upright and nimble. Made for town and hill roads.',
    mass: 150, lf: 0.70, lr: 0.66, hcg: 0.60, inertia: 54, rF: 0.295, rR: 0.305, section: 0.064, droop: 0.065, travel: 0.125, damp: 1250,
    torque: [[0, 0], [1000, 10], [2500, 15.8], [4500, 19.4], [6500, 21.4], [8500, 21.4], [10000, 19], [11000, 13]], idle: 1450, limit: 10600, redline: 9900,
    flywheel: 0.009, drag: 2.7, dragRise: 0.0006, clutch: 45, gears: [28.5, 19.6, 14.9, 12, 10.1, 8.9], eff: 0.93, cda: 0.54, maxLean: 0.95, flick: 7.8,
    tank: 9, reserve: 1.6, thirst: 2.0e-6, brakeF: 2250, brakeR: 1150,
    grip: { tar: 1.05, tarWet: 0.7, earth: 0.78, earthWet: 0.6, grass: 0.7, grassWet: 0.54, sand: 0.56, sandWet: 0.58, mud: 0.43, mudWet: 0.37, bush: 0.59, bushWet: 0.49 },
    fire: [0], tone: { bore: 0.75, pipe: 0.0072, rasp: 0.5, thump: 0.75 }, pop: { eager: 0.65, crackle: 0.65, loud: 0.8, pitch: 1.22, body: 0.6, size: 0.75 },
  },
  sv650: {
    id: 'sv650', name: 'Suzuki SV650', mark: ['SV', '650'], frame: '#8f9396', shape: 'twin', paint: 'red', kind: 'V-twin sport naked', about: 'The fastest and the heaviest. Deep V-twin beat, thirsty.',
    mass: 196, lf: 0.72, lr: 0.72, hcg: 0.60, inertia: 78, rF: 0.298, rR: 0.312, section: 0.078, droop: 0.065, travel: 0.125, damp: 1650,
    torque: [[0, 0], [1000, 30], [2500, 47], [4000, 56], [6500, 63], [8000, 62], [9500, 54], [10500, 40]], idle: 1300, limit: 9900, redline: 9200,
    flywheel: 0.022, drag: 6, dragRise: 0.0012, clutch: 125, gears: [15.6, 11.3, 8.9, 7.4, 6.4, 5.7], eff: 0.93, cda: 0.56, maxLean: 0.94, flick: 6.3,
    tank: 12, reserve: 2.4, thirst: 2.2e-6, brakeF: 3000, brakeR: 1450,
    grip: { tar: 1.08, tarWet: 0.73, earth: 0.76, earthWet: 0.58, grass: 0.68, grassWet: 0.52, sand: 0.54, sandWet: 0.56, mud: 0.4, mudWet: 0.34, bush: 0.57, bushWet: 0.47 },
    fire: [0, 0.375], tone: { bore: 1.1, pipe: 0.0115, rasp: 0.5, thump: 1.35 }, pop: { eager: 0.8, crackle: 0.85, loud: 1.15, pitch: 0.8, body: 1, size: 1.2 }, // cylinders at 90 degrees: they fire 270 and 450 degrees apart
  },
};
// Close relatives share most of their numbers, as they do in life: o = what is different.
const like = (id, from, o) => { BIKES[id] = { ...BIKES[from], ...o, id }; };
const road = BIKES.supermoto400.grip, scale = (T, k, r = 1) => T.map(([n, t]) => [Math.round(n * r), +(t * k).toFixed(1)]);
like('dtracker', 'supermoto400', { name: 'Kawasaki D-Tracker', mark: ['D-TRACKER', '250'], paint: 'lime', about: 'A light, friendly supermoto. Smooth engine, easy in corners.', mass: 126, inertia: 57, torque: [[0, 0], [1000, 10], [2500, 17], [4000, 20.5], [7000, 23], [8500, 22.5], [10000, 18], [11000, 11]], idle: 1450, limit: 10400, redline: 9700, flywheel: 0.0098, drag: 2.9, dragRise: 0.0007, clutch: 52, gears: [25, 17.6, 13.3, 10.7, 9, 7.7], tank: 7.7, reserve: 1.5, thirst: 2e-6, brakeF: 2150, brakeR: 1150, flick: 7.4, tone: { bore: 0.8, pipe: 0.0094, rasp: 0.4, thump: 0.8 }, pop: { eager: 0.65, crackle: 0.6, loud: 0.8, pitch: 1.15, body: 0.65, size: 0.8 } });
like('wr250x', 'dtracker', { name: 'Yamaha WR250X', mark: ['WR', '250X'], paint: 'blue', about: 'Revs high and pulls hard at the top. Sharp brakes.', mass: 125, torque: [[0, 0], [1000, 9], [2500, 16.5], [4500, 21], [7500, 24.5], [9500, 24], [11000, 20], [12200, 12]], idle: 1550, limit: 11600, redline: 10900, flywheel: 0.0085, gears: [27, 19.4, 14.9, 12, 10, 8.6], brakeF: 2300, flick: 7.6, tone: { bore: 0.8, pipe: 0.0074, rasp: 0.55, thump: 0.75 }, pop: { eager: 0.8, crackle: 0.8, loud: 0.9, pitch: 1.22, body: 0.6, size: 0.9 } });
like('exc250', 'wr250f', { name: 'KTM 250 EXC-F', mark: ['EXC', '250'], frame: '#c94a0a', paint: 'orange', about: 'The lightest enduro here. Eager, and strong brakes.', mass: 108, inertia: 51, torque: scale(BIKES.wr250f.torque, 1.03, 1.02), limit: 11300, redline: 10600, flywheel: 0.0076, brakeF: 2200, flick: 7.9, tank: 7, reserve: 1.4, tone: { bore: 0.8, pipe: 0.0071, rasp: 0.72, thump: 0.75 }, pop: { eager: 0.9, crackle: 0.95, loud: 0.95, pitch: 1.25, body: 0.58, size: 0.95 } });
like('baja250', 'xr250', { name: 'Honda XR250 Baja', mark: ['BAJA', '250'], paint: 'snow', about: 'Two big headlights for the night and the largest tank of the 250s.', mass: 130, inertia: 60, tank: 13, reserve: 2.4, lamps: 1.55, twinLamp: true });
like('xlr250', 'xr250', { name: 'Honda XLR250', mark: ['XLR', '250'], paint: 'red', about: 'An old friend: air cooled, light, slow to hurry, hard to stop loving.', mass: 118, torque: scale(BIKES.xr250.torque, 0.93, 0.97), limit: 9400, redline: 8800, gears: [24.5, 17.4, 13.2, 10.6, 8.8, 7.7], brakeF: 1800, brakeR: 1100, thirst: 1.8e-6, tone: { bore: 0.8, pipe: 0.0118, rasp: 0.25, thump: 1.05 }, pop: { eager: 0.55, crackle: 0.45, loud: 0.75, pitch: 1.02, body: 0.8, size: 0.75 } });
like('ax1', 'xr250', { name: 'Honda AX-1', mark: ['AX-1', '250'], shape: 'tour', paint: 'snow', about: 'Half road bike, half trail bike. Small screen, smooth and quick on tar.', mass: 131, rF: 0.325, rR: 0.310, lf: 0.75, lr: 0.69, hcg: 0.65, travel: 0.155, droop: 0.085, torque: [[0, 0], [1000, 10], [2500, 17], [4500, 21.5], [7000, 24], [8500, 23.5], [10000, 19], [11000, 12]], limit: 10400, redline: 9700, gears: [25.5, 17.9, 13.4, 10.7, 8.9, 7.6], cda: 0.52, maxLean: 0.9, flick: 7, brakeF: 2150, tank: 10, reserve: 1.8, tone: { bore: 0.8, pipe: 0.0086, rasp: 0.35, thump: 0.7 }, pop: { eager: 0.5, crackle: 0.5, loud: 0.7, pitch: 1.18, body: 0.6, size: 0.7 },
  grip: Object.fromEntries(Object.keys(road).map(k => [k, +((road[k] + BIKES.xr250.grip[k]) / 2).toFixed(3)])) });
/** The order in the garage. */
export const ORDER = ['supermoto400', 'dtracker', 'wr250x', 'wr250f', 'exc250', 'crf250r', 'xr250', 'baja250', 'xlr250', 'ax1', 'ns200', 'gixxersf', 'sv650'];
export const RIDER_MASS = 76;
/** Drag of the surface itself, as a share of weight. */
export const ROLL = { tar: 0.014, earth: 0.028, grass: 0.045, sand: 0.085, mud: 0.09, bush: 0.17 };
/** Every bike's gearbox and clutch work at the same share of its own redline. 1 for the supermoto. */
export const revs = S => S.redline / 8800;
export function torqueAt(S, rpm) { const T = S.torque; for (let i = 1; i < T.length; i++) if (rpm <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i]; return x + (y - x) * (rpm - a) / (b - a); } return 0; }
