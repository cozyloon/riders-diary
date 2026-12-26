// Height of the land. One smooth cross-section per stretch of road, detail noise, a stream gorge and the road bed.
import { clamp, lerp, smooth, fbm, ridge, noise } from './math.js';
import { at, place, project, spine, bounds, Z_MIN, Z_MAX, ROAD_HALF, VERGE, within, tarAt } from './route.js';

export const STEP = 2.5;
export const X0 = Math.floor(bounds.x0 - 190), Z0 = Math.floor(Z_MIN - 60);
export const NX = Math.ceil((bounds.x1 + 190 - X0) / STEP) + 1, NZ = Math.ceil((Z_MAX + 170 - Z0) / STEP) + 1;
const H = new Float32Array(NX * NZ);
/** Per vertex: road distance, used for shading and planting. */
export const roadD = new Float32Array(NX * NZ), roadS = new Float32Array(NX * NZ);

// ---- stream: crosses under the bridge. u runs along it, upstream is +x (the rider's left).
export const BRIDGE_S = 1012, BRIDGE_LEN = 30;
const bp = at(BRIDGE_S, {});
export const FALL_U = 47, FALL_H = 27, WATER_Y = bp.y - 6.2;
export const stream = {
  /** Centre line of the stream at x. */
  z(x) { const d = x - bp.x; return bp.z + Math.sin(d * 0.045) * 5 * smooth(8, 40, Math.abs(d)) + 0.05 * d; },
  half: 4.2,
  y(x) { const d = x - bp.x; return WATER_Y - clamp(d, -400, 0) * -0.05 + (d > FALL_U ? FALL_H + (d - FALL_U) * 0.12 : clamp(d, 0, FALL_U) * 0.018); },
};
export const fall = { x: bp.x + FALL_U, z: stream.z(bp.x + FALL_U), top: WATER_Y + FALL_H, bottom: WATER_Y + 0.85 };

const sp = {};
function land(x, z) {
  spine(z, sp); const s = sp.s, u = -(x - sp.x), a = Math.abs(u); // u > 0 on the rider's right
  const n1 = fbm(x * 0.0085 + 3, z * 0.0085, 4, 0, 1), n2 = fbm(x * 0.045, z * 0.045, 3, 0, 2);
  let h = sp.y;
  const tea = 1 - smooth(350, 430, s), fac = within(s, 390, 600, 30), vil = within(s, 600, 835, 30), gor = within(s, 860, 1055, 35), forr = within(s, 1055, 1400, 40), top = smooth(1385, 1470, s);
  // rounded tea hills: up on the right, falling away on the left
  const up = smooth(5, 105, u), dn = smooth(6, 125, -u);
  h += tea * (up * (30 + 30 * n1) + smooth(70, 190, u) * 26 - dn * (34 + 26 * n1) + (n1 - 0.5) * 16 * smooth(8, 50, a));
  h += fac * (smooth(38, 150, u) * 40 * (0.5 + n1) - smooth(34, 150, -u) * 46 * (0.4 + n1) + (n1 - 0.5) * 8 * smooth(20, 60, a));
  h += vil * (smooth(34, 150, a) * 34 * (n1 + 0.25) + (n1 - 0.5) * 7 * smooth(16, 50, a));
  h += gor * (smooth(9, 60, a) * 24 * (0.5 + n1) + (n2 - 0.5) * 5 * smooth(6, 20, a));
  h += forr * (-smooth(5, 120, u) * 56 * (0.4 + n1) + smooth(5, 90, -u) * 52 * (0.45 + n1) + (n2 - 0.5) * 6 * smooth(5, 18, a));
  h += top * (-smooth(6, 150, a) * (92 + 44 * n1) - smooth(5, 40, a) * 6 + (ridge(x * 0.012, z * 0.012, 4, 5) - 0.4) * 24 * smooth(10, 60, a));
  // the summit knoll drops off on every side
  const e = smooth(1735, 1900, s + Math.max(0, z - Z_MAX) * 1.4); h -= e * 110;
  h += (n2 - 0.5) * 2.4 * smooth(4, 14, a);
  return h;
}
function carve(x, z, h) {
  const d = x - bp.x; if (Math.abs(z - bp.z) > 75) return h;
  const dz = Math.abs(z - stream.z(x)), wy = stream.y(x), wob = (noise(x * 0.23, z * 0.23, 0, 8) - 0.5) * 2.2;
  // cliff around the waterfall
  const cl = smooth(FALL_U - 3, FALL_U + 3.5, d + wob + smooth(4, 46, dz) * -15) * smooth(64, 34, dz);
  h = lerp(h, Math.max(h, wy + 1.5 + dz * 0.25), cl);
  const wall = lerp(1.05, 2.6, smooth(4, 14, Math.abs(d)) * smooth(FALL_U + 25, FALL_U - 20, d));
  const w = stream.half + wob * 0.4, bed = wy - 1.1 + smooth(0, w, dz) * 0.95;
  const bank = wy + 0.05 + Math.max(0, dz - w) / wall * 1.35;
  return dz < w ? bed : Math.min(h, bank);
}

/** Ground under and beside the road, as the rider feels it. */
const pq = {};
export function roadY(s, lat) {
  at(s, pq); const a = Math.abs(lat);
  const camber = -0.022 * Math.min(a, ROAD_HALF) - pq.k * lat * -1.6 * smooth(3.2, 2, a); // banked into bends
  return pq.y + camber - smooth(ROAD_HALF - 0.1, ROAD_HALF + 0.9, a) * 0.1;
}

export function build() {
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = X0 + i * STEP, z = Z0 + j * STEP, k = j * NX + i, q = project(x, z), d = q.d;
    let h = land(x, z);
    if (d < 26) h = lerp(h, roadY(q.s, clamp(q.lat, -4, 4)), smooth(17, ROAD_HALF + VERGE + 0.6, d));
    h = carve(x, z, h);
    // keep the coarse mesh just below the fine road ribbon
    if (d < ROAD_HALF + VERGE + STEP) h -= 0.16 * smooth(ROAD_HALF + VERGE + STEP, ROAD_HALF + VERGE - 0.4, d);
    H[k] = h; roadD[k] = d; roadS[k] = q.s;
  }
}
/** Height of the terrain mesh (without the road ribbon). */
export function height(x, z) {
  const fx = clamp((x - X0) / STEP, 0, NX - 1.001), fz = clamp((z - Z0) / STEP, 0, NZ - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * NX + i;
  const a = H[k], b = H[k + 1], c = H[k + NX], d = H[k + NX + 1];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
export const hAt = (i, j) => H[clamp(j, 0, NZ - 1) * NX + clamp(i, 0, NX - 1)];
export function normal(x, z, o, e = 1.5) {
  const dx = height(x - e, z) - height(x + e, z), dz = height(x, z - e) - height(x, z + e), l = Math.hypot(dx, 2 * e, dz);
  o.x = dx / l; o.y = 2 * e / l; o.z = dz / l; return o;
}

/** Surface under a wheel. */
export function surface(s, lat, mud) {
  const a = Math.abs(lat);
  if (mud) return 'mud';
  if (a > ROAD_HALF + 0.05) return 'grass';
  return tarAt(s) > 0.55 ? 'tar' : 'earth';
}
/** Fine bumps the suspension feels, in metres. Rough earth and grass shake more than tar. */
export function bump(s, lat, surf) {
  const amp = surf === 'tar' ? 0.006 : surf === 'earth' ? 0.02 : surf === 'mud' ? 0.016 : 0.034;
  return (noise(s * 1.7, lat * 2.1, 0, 12) - 0.5) * amp + (noise(s * 4.3, lat * 4, 0, 13) - 0.5) * amp * 0.5;
}
export { place };
