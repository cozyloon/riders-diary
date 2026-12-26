// Rider and motorcycle together: turns the physics state into a pose. Hands and feet are solved with IK every frame.
import { THREE, Mesh3, mat, lin } from './gfx.js';
import { makeMotorcycle } from './motorcycle.js';
import { makePerson } from './people.js';
import { JACKET, tidy } from './looks.js';
import { flap, bodyMaterial } from './rig.js';
import { clamp, lerp, smooth, damp } from './math.js';
import { boot, walking, PER_METRE } from './gait.js';
const step = {};

const V = () => new THREE.Vector3(), Qn = () => new THREE.Quaternion(), E = new THREE.Euler(), T = Qn(), P = V(), W = V(), W2 = V(), pole = V(), qA = Qn(), qH = Qn(), qF = Qn();
const eq = (x, y, z) => T.setFromEuler(E.set(x, y, z));
/** A parcel tied on behind the seat. */
function parcelMesh() { const m = new Mesh3(), c = lin('#b08a58'); m.paint(c); m.box(0, 1.17, -0.66, 0.36, 0.25, 0.3); m.paint(c.map(v => v * 0.72)); m.box(0, 1.297, -0.66, 0.05, 0.004, 0.302); m.box(0, 1.17, -0.811, 0.05, 0.25, 0.004); m.paint(lin('#23262a')); for (const x of [-0.1, 0.1]) { m.box(x, 1.172, -0.66, 0.02, 0.262, 0.312); m.box(x, 1.03, -0.66, 0.018, 0.05, 0.2); } m.paint(lin('#ece6d6')); m.box(0.085, 1.2, -0.813, 0.11, 0.075, 0.004); const o = new THREE.Mesh(m.build(), boxM ||= mat({ vertexColors: true, roughness: 0.85 }, { key: 'parcel' })); o.castShadow = o.receiveShadow = true; o.visible = false; return o; }
let boxM = null;
export function makeRider(scene, spec, { coarse = false, hq = true, look = null, lamp = true } = {}) {
  const yaw = new THREE.Group(), lean = new THREE.Group(), bike = makeMotorcycle(spec, { hq, lamp }), hide = { value: 99 }, hot = { value: new THREE.Color() }, cloth = bodyMaterial(hide, hot); let R = null, b = null; yaw.rotation.order = 'YXZ'; yaw.add(lean); wear(look); lean.add(bike.root); scene.add(yaw); const load = parcelMesh(); bike.root.add(load);
  const s = { stand: 0, tuck: 0, look: 0, down: [1, 0], hang: [0, 0], hz: 0, hy: 0, thr: 0, lift: 0 }; let t = 0;
  /** Change clothes, rider or paint. Free if nothing is different. */
  function wear(o) { o = tidy(o); bike.paint(o.paint); const N = makePerson('rider', coarse, o); hot.value.set(JACKET[o.jacket][1]); if (N.key === R?.key) return; if (R) yaw.remove(R.root); R = N; b = R.bones; R.mesh.material = cloth; yaw.add(R.root); }
  return {
    wear, free() { scene.remove(yaw); const own = new Set(); yaw.traverse(m => { if (m.isMesh && !m.isSkinnedMesh) own.add(m.geometry); }); own.forEach(g => g.dispose()); bike.release(); cloth.dispose(); },
    root: yaw, bike, get person() { return R; }, s, head: V(), hide, eyeOff: V(),
    /** World position of the eyes, behind the visor. Call after update. */
    eye(o) { yaw.updateMatrixWorld(true); return o.set(0, 0.075, -0.11).applyQuaternion(b[4].quaternion).add(b[4].position).applyMatrix4(R.root.matrixWorld); }, reset() { s.stand = s.tuck = s.look = 0; s.down = [1, 0]; s.hang = [0, 0]; },
    /** p = interpolated physics state */
    update(dt, p, inp = {}) {
      load.visible = Boolean(p.parcel); t += dt; const S = Math.sin, cr = p.crash, fall = smooth(0, 0.4, cr), rise = smooth(1.55, 2.6, cr), v = Math.abs(p.v); flap.value = damp(flap.value, clamp(v / 16) * 1.5, 4, dt);
      const still = cr ? 0 : p.stopped, park = still * smooth(0.9, 1, still) * (p.key ? 0 : 1), prop = still * (1 - park) * -0.055 - park * 0.17, L = p.lean + prop; // leans on a leg when stopped, on its stand when the key is off
      const rough = p.surf !== 'tar' && v > 3.5 ? 0.62 : 0; s.stand = damp(s.stand, cr ? 0 : p.air ? 0.8 : rough, p.air ? 8 : 3, dt); s.tuck = damp(s.tuck, clamp((v - 19) / 12) * (inp.throttle > 0.5 ? 1 : 0.4) * (1 - s.stand), 2, dt); s.behind = damp(s.behind || 0, !cr && p.v < -0.3 ? 1 : 0, 5, dt); s.look = damp(s.look, clamp(-p.kappa * 9 - (inp.steer || 0) * 0.35, -0.75, 0.75) * (1 - s.behind) + s.behind, 5, dt); s.push = damp(s.push || 0, cr ? 0 : walking(p), 9, dt); s.walk = (s.walk || 0) + p.v * dt * PER_METRE; s.thr = damp(s.thr, Math.max(inp.throttle || 0, p.revIn || 0), 14, dt);
      s.hz = damp(s.hz, clamp(-p.acc * 0.012, -0.05, 0.075), 6, dt); const turn = smooth(0.4, 0.72, Math.abs(p.lean)) * smooth(4, 7, v) * (1 - smooth(22, 28, v)) * (p.air || cr ? 0 : 1);
      for (const i of [0, 1]) { const inside = i ? p.lean > 0 : p.lean < 0; s.hang[i] = damp(s.hang[i], inside ? turn : 0, 6, dt); s.down[i] = damp(s.down[i], Math.max(s.push, i === 0 ? smooth(0.35, 0.9, still) : 0), 9, dt); }

      // ---- machine: it leans about the line where the tyres meet the ground
      const low = (p.cF * spec.lr + p.cR * spec.lf) / (spec.lf + spec.lr), g0 = p.air ? -spec.droop : clamp(low, -spec.droop, spec.travel), tall = spec.section * (1 - Math.cos(L)), sag = 0.034, sF = sag * (1 - smooth(0, 0.55, p.airF ?? 1)), sR = sag * (1 - smooth(0, 0.55, p.airR ?? 1)); yaw.position.set(p.x, p.y - (p.air ? 0 : sF * 0.5 + sR * 0.5) + (p.trick ? (p.trick > 0 ? spec.rR : spec.rF) * (1 - Math.cos(p.trick)) : 0), p.z); yaw.rotation.set(-p.pitch + (sF - sR) / 1.5, p.h, 0);
      lean.rotation.z = L; lean.position.set(-S(L) * -g0 * 0, g0 + tall + (cr ? 0.1 * fall : 0), 0); bike.root.position.y = -g0; bike.pose({ ...p, steer: p.steer + park * -0.45 + (cr ? fall * 0.5 * p.crashSide : 0) - still * (1 - park) * 0.03, parked: park, blink: (t * 1.5) % 1 < 0.55 });

      // ---- rider, in the leaning frame of the bike: pushes it down under them on a supermoto, stands up off road
      const root = R.root; root.rotation.set(0, 0, L * (1 - fall)); root.position.set(0, lerp(lean.position.y - g0, 0, fall), 0); const st = s.stand, tk = s.tuck, bump = clamp((p.cR + p.cF) * -0.5, -0.05, 0.05), breathe = S(t * 1.9) * 0.005;
      const hx = clamp(p.lean, -0.8, 0.8) * -0.075 + S(t * 0.6) * 0.004 * still, hy = bike.seat.y + st * 0.13 + bump * (0.3 + st * 1.3) - tk * 0.01, hz = bike.seat.z + st * 0.12 + s.hz * (1 - st * 0.4) + turn * 0.1 - tk * 0.05 - (p.air ? 0.06 : 0) - Math.abs(p.trick || 0) * 0.17, back = -0.02 + st * 0.16 + tk * 0.42 + clamp(p.acc * 0.014, -0.08, 0.1) + (p.pitch - (p.air ? 0 : 0)) * 0.35 - turn * 0.06 - Math.max(0, p.trick || 0) * 0.3 - Math.min(0, p.trick || 0) * 0.35, roll = -p.lean * 0.36 - prop * 0.9;
      const hipQ = qA.copy(eq(back * 0.55, 0, roll * 0.45)), sd = p.crashSide || 1; W.set(hx, hy, hz); if (cr) { P.set(-sd * (0.5 + 0.5 * fall), lerp(0.22 + 0.5 * S(Math.min(1, cr * 2.2) * Math.PI), 0.14, rise), 0.3 + Math.min(p.crashV, 14) * 0.13 * fall); if (p.crashF || p.crashL) { P.x = p.crashL * 1.15 - sd * 0.25; P.z = p.crashF * 0.95; } W.lerp(P, fall); hipQ.slerp(eq(lerp(1.0, -0.55, rise), sd * 0.3, lerp(-sd * 1.3, 0, rise)), fall); } b[0].position.copy(W); b[0].quaternion.copy(hipQ);
      const spine = lerp(back, lerp(0.75, -0.62, rise), fall), side = lerp(roll, lerp(-sd * 1.1, 0, rise), fall), hl = 1 - fall; R.follow(1, 0, eq(spine, 0, side)); R.follow(2, 1, eq(spine * 1.12 + breathe, s.look * 0.2, side * 1.1)); R.follow(3, 2, eq(spine * 0.55 * hl + 0.1 * fall, s.look * 0.4, (-p.lean * 0.6) * hl + side * 0.7 * fall)); R.follow(4, 3, eq((-tk * 0.3 - p.pitch * 0.3 + S(t * 0.7) * 0.02 * still) * hl + fall * 0.22, s.look + still * S(t * 0.31) * 0.35 + fall * rise * S(cr * 9) * 0.3 * (1 - smooth(2.3, 2.9, cr)), (-p.lean * 0.82) * hl + side * 0.4 * fall));
      this.head.copy(b[4].position); root.updateMatrix(); this.head.applyMatrix4(root.matrix);
      for (const i of [0, 1]) { const x = i ? -1 : 1, a = 5 + i * 3, k = 11 + i * 3; R.follow(a, 2); R.follow(k, 0);
        // wrists sit behind the grips; the right one rolls with the throttle
        const roll2 = i ? -s.thr * 0.5 : 0, hq = qH.copy(bike.steerQ).multiply(eq(0.22 + roll2, x * 0.12, 0)); P.copy(bike.grip[i]).add(W.set(x * -0.012, 0.012, -0.036).applyQuaternion(hq)); pole.set(x * 1.0, -0.12 - tk * 0.4 + st * 0.35, -0.5); if (cr) { W.set(x * 0.34, lerp(0.14, 0.05, rise), lerp(0.62, -0.32, rise)).add(W2.set(b[0].position.x, 0, b[0].position.z)); P.lerp(W, fall); pole.set(x, 0.5, -0.4); hq.slerp(eq(0.2, rise * 2.6, 0), fall); } R.reach(a, a + 1, a + 2, P, pole); b[a + 2].quaternion.copy(hq);
        // boots: on the pegs, on the ground when stopped, or the inside leg out ahead in a tight turn
        const fq = qF.copy(eq(-0.02 + st * 0.1, x * 0.2, 0)), dn = s.down[i], out = s.hang[i]; P.set(0, 0.092, -0.02).applyQuaternion(fq).add(bike.peg[i]); pole.set(x * (0.42 - st * 0.12), 0.25, 1);
        if (dn > 0.01) { const gy = g0 - tall; W.set(x * 0.34, 0.093, 0.02); W.applyQuaternion(eq(0, 0, -L)); boot(s.walk + i * Math.PI, step); W.y += gy + step.y * s.push; W.z += step.z * s.push; /* walking it along, one foot after the other */ P.lerp(W, dn); P.y += S(dn * Math.PI) * 0.09; fq.slerp(eq(0, x * 0.18, -L), dn); } if (out > 0.01) { P.lerp(W.set(x * 0.36, 0.2 + Math.abs(p.lean) * 0.12, 0.52), out); fq.slerp(eq(-0.5, x * 0.15, -L * 0.5), out); pole.lerp(W.set(x * 1.1, 0.7, 0.5), out); }
        if (cr) { W.set(b[0].position.x + x * 0.17, 0.1 + 0.12 * (1 - fall), b[0].position.z + lerp(-0.55 + i * 0.35, 0.52 + i * 0.12, rise)); P.lerp(W, fall); fq.slerp(eq(lerp(0.9, -0.3, rise), 0, 0), fall); } R.reach(k, k + 1, k + 2, P, pole); b[k + 2].quaternion.copy(fq);
      }
    },
  };
}
