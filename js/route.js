// The road: built from segments of [length m, turn degrees (+ = right), grade %], sampled once per metre.
// World axes: the ride heads towards +z, y is up, and the rider's right-hand side is -x.
import { clamp, lerp, smooth } from './math.js';

export const SECTIONS = [
  { id: 'tea', name: 'Tea estates', from: 0 },
  { id: 'factory', name: 'Tea factory', from: 385 },
  { id: 'village', name: 'Village', from: 600 },
  { id: 'falls', name: 'Waterfall', from: 835 },
  { id: 'bridge', name: 'Stone bridge', from: 985 },
  { id: 'forest', name: 'Misty forest', from: 1040 },
  { id: 'summit', name: 'Summit climb', from: 1400 },
];

const SEGMENTS = [
  // tea estates
  [55, 0, 0], [60, 32, 3], [60, -50, 5], [50, 0, 3], [70, 58, -4], [60, -58, -6], [35, 0, -3],
  // factory straight
  [160, 10, 0.4], [50, 28, 2],
  // village street
  [60, -22, 1], [170, -14, -0.5],
  // down into the gorge
  [55, 46, -6], [55, -58, -8], [45, 22, -3], [55, 0, 0],
  // misty forest
  [60, 50, 5], [60, -60, 6], [60, 45, 2], [50, -20, -5], [60, 50, 6], [70, -62, 6],
  // summit climb
  [60, 50, 7], [60, -72, 8], [60, 72, 8], [50, -58, 7], [60, 36, 5], [50, 0, 0.5],
];

export const ROAD_HALF = 2.5;       // half width of the tar
export const VERGE = 1.9;           // rideable grass beyond the tar
export const LENGTH = SEGMENTS.reduce((a, s) => a + s[0], 0);
export const FINISH = LENGTH - 24;  // finish line
export const PAD = 60;              // straight run-on before the start and after the end
export const START_Y = 120;

const N = LENGTH + PAD * 2 + 1;
const X = new Float64Array(N), Z = new Float64Array(N), Y = new Float64Array(N), HD = new Float64Array(N), K = new Float64Array(N), GR = new Float64Array(N);

function blur(a, r, passes) {
  for (let p = 0; p < passes; p++) {
    const src = a.slice(); let sum = 0;
    const g = i => src[clamp(i, 0, N - 1)];
    for (let i = -r; i <= r; i++) sum += g(i);
    for (let i = 0; i < N; i++) { a[i] = sum / (2 * r + 1); sum += g(i + r + 1) - g(i - r); }
  }
}

(function build() {
  let i = PAD;
  for (const [len, turn, grade] of SEGMENTS) for (let k = 0; k < len; k++, i++) { K[i] = -turn * Math.PI / 180 / len; GR[i] = grade / 100; }
  blur(K, 9, 2); blur(GR, 14, 2);
  let h = 0, x = 0, z = -PAD, y = START_Y;
  for (let j = 0; j < N; j++) {
    X[j] = x; Z[j] = z; Y[j] = y; HD[j] = h;
    h += K[j]; x += Math.sin(h - K[j] / 2); z += Math.cos(h - K[j] / 2); y += GR[j];
  }
})();

const sampleArr = (a, s) => { const f = clamp(s + PAD, 0, N - 1.001), i = f | 0; return lerp(a[i], a[i + 1], f - i); };

/** Centre line at distance s. h = heading (forward is sin h, cos h), k = curvature (+ turns left), grade = rise per metre. */
export function at(s, out = {}) {
  out.s = s; out.x = sampleArr(X, s); out.z = sampleArr(Z, s); out.y = sampleArr(Y, s);
  out.h = sampleArr(HD, s); out.k = sampleArr(K, s); out.grade = sampleArr(GR, s);
  return out;
}
/** World position at distance s and lateral offset lat (+ = right of centre). */
export function place(s, lat, out = {}) {
  at(s, out); out.x -= Math.cos(out.h) * lat; out.z += Math.sin(out.h) * lat; return out;
}

const near = { s: 0, lat: 0, d: 0 };
/** Nearest road point. Pass a hint (the previous s) for a fast local search; the result object is reused. */
export function project(x, z, hint = NaN) {
  let best = 1e18, bi = 0;
  if (hint === hint) {
    const c = Math.round(hint + PAD);
    for (let i = Math.max(0, c - 14); i <= Math.min(N - 1, c + 14); i++) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < best) { best = d; bi = i; } }
  } else {
    // z grows steadily along the road, so bisect on z first and then scan around it
    let lo = 0, hi = N - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (Z[m] < z) lo = m; else hi = m; }
    const w = 30 + Math.min(160, Math.abs(X[lo] - x) * 1.6) | 0;
    for (let i = Math.max(0, lo - w); i <= Math.min(N - 1, lo + w); i += 4) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < best) { best = d; bi = i; } }
    const c = bi; for (let i = Math.max(0, c - 4); i <= Math.min(N - 1, c + 4); i++) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < best) { best = d; bi = i; } }
  }
  const dx = x - X[bi], dz = z - Z[bi], sh = Math.sin(HD[bi]), ch = Math.cos(HD[bi]);
  near.s = bi - PAD + clamp(dx * sh + dz * ch, -1, 1);
  near.lat = -dx * ch + dz * sh;
  near.d = Math.sqrt(best);
  return near;
}

/** The road as a function of z, softened: terrain uses it as its spine. */
const ZN = Math.ceil(Z[N - 1] + PAD) + 2, XS = new Float64Array(N), YS = new Float64Array(N);
export const Z_MIN = Z[0], Z_MAX = Z[N - 1];
const byZ = new Float64Array(ZN);
(function spine() {
  XS.set(X); YS.set(Y); blur(XS, 40, 3); blur(YS, 24, 2);
  let i = 0; for (let k = 0; k < ZN; k++) { const z = k - PAD; while (i < N - 2 && Z[i + 1] < z) i++; byZ[k] = clamp(i + clamp((z - Z[i]) / (Z[i + 1] - Z[i])), 0, N - 1.001); }
})();
export function spine(z, out = {}) {
  const f = clamp(z + PAD, 0, ZN - 1.001), k = f | 0, q = lerp(byZ[k], byZ[k + 1], f - k), i = q | 0, t = q - i;
  out.x = lerp(XS[i], XS[i + 1], t); out.y = lerp(YS[i], YS[i + 1], t); out.s = q - PAD; return out;
}

export function sectionAt(s) { let r = SECTIONS[0]; for (const q of SECTIONS) if (s >= q.from) r = q; return r; }
/** Soft membership 0..1 of a stretch of road. */
export const within = (s, a, b, f = 25) => smooth(a - f, a + f, s) * (1 - smooth(b - f, b + f, s));

/** Tar in the estates and village, broken tar and earth in the forest, gravel near the top. 1 = tar, 0 = earth. */
export const tarAt = s => 1 - 0.85 * within(s, 1075, 1395, 20) - 0.35 * smooth(1400, 1480, s);

/** True when the next `len` metres are free of sharp bends and steep drops. Used before any dog chase. */
export function gentleAhead(s, len = 150) {
  if (s < 0 || s + len > FINISH) return false;
  for (let d = 0; d <= len; d += 2) { const i = Math.round(s + d) + PAD; if (Math.abs(K[i]) > 1 / 45 || GR[i] < -0.05) return false; }
  return true;
}
export const bounds = (() => { let a = 1e9, b = -1e9; for (const x of X) { a = Math.min(a, x); b = Math.max(b, x); } return { x0: a, x1: b }; })();
