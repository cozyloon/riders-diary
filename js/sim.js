// One session in the world: motorcycle, traffic and contact between them, stepped together at 60 Hz. Browser and tests share this.
import { makeBike, step, bounce, crash, rescue, DT } from './physics.js';
import { makeTraffic, rainAt } from './course.js';
import { BIKES } from './bikes.js';
import { touch } from './world.js';
import { place } from './route.js';
import { damp } from './math.js';
import { makeBackfire } from './backfire.js';
import { makeRevs } from './revs.js';

export const idle = () => ({ throttle: 0, front: 0, rear: 0, clutch: 0, steer: 0, key: false, start: false, kill: false, up: false, down: false, light: false, left: false, right: false, horn: false, rescue: false, wheelie: false, stoppie: false });
export function makeRide({ bike: id = 'supermoto400', help = 0.6, assist = 0, gearbox = 'auto', s, lat, dice } = {}) {
  const bike = makeBike(BIKES[id], s, lat), traffic = makeTraffic(), fire = makeBackfire(BIKES[id], dice), revs = makeRevs(BIKES[id], dice), n = { x: 0, z: 0 }, o = {}, box = {}; let resc = false;
  const ride = { bike, traffic, fire, revs, env: { revs: true, wet: 0, help, assist, gearbox }, acc: 0, time: 0,
    tick(inp, out) {
      const ev = bike.events; ev.length = 0; bike.ownClutch = ride.env.gearbox === 'clutch'; if (inp.rescue && !resc && bike.crash === 0) rescue(bike, ride.env); resc = inp.rescue;
      const rain = rainAt(bike.s); ride.env.wet = damp(ride.env.wet, rain, rain > ride.env.wet ? 0.6 : 0.12, DT); bike.revIn = revs.step(bike, inp, ride.env.revs, fire); step(bike, inp, ride.env); fire.step(bike, ev); traffic.step(DT, bike, ev.some(e => e.type === 'horn')); ride.time += DT; contacts(); if (out) for (const e of ev) out.push(e);
    },
    /** Feed any frame time; runs whole 60 Hz steps and returns the leftover fraction for smooth drawing. */
    advance(frame, inp, out, before) { ride.acc += Math.min(frame, 0.1); while (ride.acc >= DT - 1e-9) { before && before(); ride.tick(inp, out); ride.acc -= DT; } return Math.max(0, ride.acc / DT); } };
  function contacts() {
    if (bike.crash > 0 || bike.grace > 0) return; const sh = Math.sin(bike.h), ch = Math.cos(bike.h);
    const test = (s, lat, w, l, turn, kind, vs, thing) => { place(s, lat, o); box.x = o.x; box.z = o.z; box.h = o.h + turn; box.w = w; box.l = l; for (const f of [0.62, -0.55]) { const e = touch(box, bike.x + sh * f, bike.z + ch * f, 0.32, n); if (!e) continue; const vn = vs * (Math.sin(o.h) * n.x + Math.cos(o.h) * n.z), was = bike.crash; bounce(bike, n, e, kind, vn); if (kind === 'cow') thing.spook = 3; else if (bike.crash > was || vs) thing.cur *= 0.3; if (bike.crash) return; } };
    for (const c of traffic.cows) if (Math.abs(c.s - bike.s) < 6 && bike.d < 12) test(c.s, c.lat, 1.05, 0.34, 0, 'cow', 0, c);
    for (const t of traffic.tuks) if (Math.abs(t.s - bike.s) < 7 && bike.d < 12) test(t.s, t.lat, 0.63, 1.3, 0, 'tuktuk', t.cur, t);
  }
  return ride;
}
export { crash };
