// Everything placed along the road: potholes, branches, mud, earth ramps, cattle, tuk-tuks, weather. Pure data plus a little motion.
import { clamp, smooth, damp, hash, lerp } from './math.js';
import { at, within, LENGTH } from './route.js';

const hole = (s, lat, r = 0.42) => ({ s, lat, r });
export const POTHOLES = [
  hole(118, -0.9), hole(196, 0.6, 0.5), hole(243, -1.5), hole(300, 0.2, 0.46), hole(352, 1.3), hole(520, -0.4), hole(583, 1.2, 0.5), hole(688, -1.4), hole(812, 0.7, 0.5), hole(868, -0.6), hole(930, 1.1),
  hole(1068, 0.4, 0.5), hole(1130, -1.2), hole(1176, 0.9, 0.55), hole(1262, -0.3, 0.5), hole(1330, 1.2), hole(1368, -0.8, 0.5), hole(1452, 0.5), hole(1524, -1.0, 0.5), hole(1602, 0.8),
];
/** Fallen branches across part of the road: ride over slowly and upright, or go round. */
export const LOGS = [{ s: 270, lat: 0.9, half: 1.2 }, { s: 1105, lat: -0.7, half: 1.5 }, { s: 1238, lat: 0.6, half: 1.5 }, { s: 1488, lat: -0.4, half: 1.4 }];
export const MUD = [{ s: 1088, lat: 1.0, len: 4.2, wid: 1.2 }, { s: 1150, lat: -0.8, len: 5.5, wid: 1.4 }, { s: 1214, lat: 0.5, len: 5, wid: 1.5 }, { s: 1290, lat: -0.3, len: 6.5, wid: 1.6 }, { s: 1346, lat: 0.9, len: 4.5, wid: 1.3 }];
/** Heaps of earth left by the road crew: they work as jumps from either side. up/down = ramp lengths. */
export const MOUNDS = [{ s: 446, lat: -1.45, wid: 1.0, h: 0.6, up: 4.6, down: 5.4 }, { s: 1540, lat: -1.4, wid: 1.0, h: 0.7, up: 5, down: 5.6 }];
export const DOG_GATES = [{ id: 'factory', s: 408, side: 1 }, { id: 'village', s: 632, side: -1 }];

const share = (m, lat) => 1 - smooth(m.wid, m.wid + 0.55, Math.abs(lat - m.lat));
/** Height of the earth ramps above the road. */
export function moundAt(s, lat) {
  let h = 0; for (const m of MOUNDS) { const d = s - m.s; if (d < -m.up || d > m.down) continue; h = Math.max(h, m.h * share(m, lat) * (d < 0 ? (1 + d / m.up) ** 1.35 : (1 - d / m.down) ** 1.25)); } return h;
}
/** Holes and branches: things the wheels feel that are not part of the road mesh. */
export function reliefAt(s, lat) {
  let h = 0;
  for (const p of POTHOLES) { const d = Math.hypot(s - p.s, lat - p.lat) / p.r; if (d < 1) h -= 0.075 * p.r / 0.42 * (1 - d ** 4); }
  for (const l of LOGS) { const d = Math.abs(s - l.s); if (d < 0.42 && Math.abs(lat - l.lat) < l.half) h = Math.max(h, 0.17 * Math.cos(d / 0.42 * Math.PI / 2)); }
  return h;
}
export const onMud = (s, lat) => MUD.some(m => ((s - m.s) / m.len) ** 2 + ((lat - m.lat) / m.wid) ** 2 < 1);
/** Rain 0..1 and mist 0..1 along the road. */
export const rainAt = s => within(s, 1085, 1375, 35);
export const mistAt = s => 0.18 + 0.72 * within(s, 1040, 1400, 45) + 0.2 * within(s, 930, 1040, 30);

/** Road tunnels: half = half the length, wide = half the width inside, high = crown of the arch. */
export const TUNNELS = [{ s: 200, half: 15, wide: 3.55, high: 4.9 }];
/** 0 in the open, 1 deep inside. Sound echoes and daylight fades by this. */
export const enclosed = (s, lat) => { let k = 0; for (const t of TUNNELS) if (Math.abs(lat) < t.wide + 0.4) k = Math.max(k, smooth(t.half + 2, t.half - 5, Math.abs(s - t.s))); return k; };

const CATTLE = [{ s: 156, lat: -1.9, range: 0, dir: 1 }, { s: 498, lat: 2.6, range: 2.2, dir: -1 }, { s: 806, lat: -2.4, range: 2.6, dir: 1 }, { s: 916, lat: 3.1, range: 0, dir: -1 }, { s: 1590, lat: 2.4, range: 2.4, dir: -1 }];
// People drive on the left in Sri Lanka: up the hill that is lat -, coming back down it is lat +.
const TUKTUKS = [{ s: 300, dir: -1, hue: 0 }, { s: 470, dir: 1, hue: 1 }, { s: 830, dir: -1, hue: 2 }, { s: 700, dir: 1, hue: 3 }];
/** Live copies of the moving things. Stepped with the physics, so replays match. */
export function makeTraffic() {
  const cows = CATTLE.map((c, i) => ({ ...c, home: c.lat, v: 0, t: hash(i, 3) * 6, goal: c.lat, spook: 0, face: c.dir }));
  const tuks = TUKTUKS.map((t, i) => ({ ...t, lat: t.dir > 0 ? -1.35 : 1.4, cur: 0, id: i, horn: 0, honk: false, pace: 8.5 + hash(i, 9) * 3, n: 0 })), p = {};
  return {
    cows, tuks,
    /** scare: the rider's horn sounded this step. */
    step(dt, b, scare) {
      for (const c of cows) {
        const d = Math.abs(c.s - b.s); if (d > 110) continue; c.t += dt; if (scare && d < 34) c.spook = 3.5; c.spook = Math.max(0, c.spook - dt);
        if (c.range) c.goal = c.spook ? Math.sign(c.home) * 3.6 : c.home - Math.sign(c.home) * c.range * (0.5 - 0.5 * Math.cos(c.t * 0.42)); else if (c.spook) c.goal = Math.sign(c.home) * 3.6; else c.goal = c.home;
        const want = clamp((c.goal - c.lat) * 2, -1, 1) * (c.spook ? 1.8 : 0.75); c.v = damp(c.v, Math.abs(c.goal - c.lat) < 0.05 ? 0 : want, 4, dt); c.lat += c.v * dt; if (Math.abs(c.v) > 0.1) c.face = Math.sign(c.v);
      }
      for (const t of tuks) {
        const gap = (b.s - t.s) * t.dir, near = Math.abs(b.lat - t.lat) < 1.4, block = gap > 0 && gap < 6 + Math.abs(t.cur) * 1.3 && near;
        let slow = 1 - 0.5 * smooth(1 / 70, 1 / 20, Math.abs(at(t.s + t.dir * 8, p).k)); for (const c of cows) { const g = (c.s - t.s) * t.dir; if (g > 0 && g < 14 && Math.abs(c.lat - t.lat) < 1.7) slow = 0; } for (const o of tuks) if (o !== t && o.dir === t.dir) { const g = (o.s - t.s) * t.dir; if (g > 0 && g < 9) slow = Math.min(slow, 0.5); }
        t.cur = damp(t.cur, block ? 0 : t.dir * t.pace * slow, block ? 3.2 : 1.1, dt); t.s += t.cur * dt; t.horn -= dt; if (block && t.horn <= 0) { t.horn = 5; t.honk = true; }
        // far away and out of sight: come round again from the other direction of travel
        if (Math.abs(t.s - b.s) > 260 || t.s < 8 || t.s > LENGTH - 30) { t.n++; const from = b.s - t.dir * lerp(170, 240, hash(t.id, t.n, 4)); t.s = from > 20 && from < LENGTH - 40 ? from : clamp(b.s + t.dir * 200, 12, LENGTH - 34); t.cur = t.dir * t.pace; if (Math.abs(t.s - b.s) < 130) t.s = -999; if (t.s === -999) { t.s = t.dir > 0 ? 9 : LENGTH - 31; } }
      }
    },
  };
}
