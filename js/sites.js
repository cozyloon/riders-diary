// Where buildings and roadside walls stand. Shared by the model builder and the collision grid, so they always agree.
import { hash } from './math.js';
import { place, LENGTH } from './route.js';
import * as TR from './terrain.js';
import { DOG_GATES, TUNNELS } from './course.js';
// s, lateral offset, wall colour, roof 0 tiles / 1 tin, width along the road, depth, shop?
export const HOUSES = [[616, 13, '#d9c9a4', 0, 9, 7, 0], [642, 14, '#8fb3b0', 1, 10, 6.5, 1], [662, -13.5, '#e7e0cf', 0, 9, 7, 0], [684, 13, '#d8a07a', 0, 11, 7, 1], [706, -13, '#c5cf9a', 1, 9, 6.5, 1], [728, 14, '#ece6d8', 0, 10, 7.5, 0], [752, -14, '#d9b26a', 0, 10, 7, 0], [778, 13, '#a9c0d0', 1, 9, 6.5, 1], [800, -12.5, '#e3d2c0', 0, 8, 6.5, 0], [506, -17, '#e7dcc2', 1, 12, 6, 0], [545, 18, '#cfd8c4', 1, 11, 6, 0]];
export const FACTORY = { s: 462, l: 29, w: 52, d: 15 };
const a = {}, b = {};
/** Two-metre pieces of stone wall (or posts) wherever the ground falls away beside the road. */
export function roadside() {
  const out = []; for (let s = 12; s < LENGTH - 6; s += 2) { if (Math.abs(s - TR.BRIDGE_S) < 17 || TUNNELS.some(t => Math.abs(s - t.s) < t.half + 2)) continue; for (const side of [1, -1]) {
    if (DOG_GATES.some(g => g.side === side && Math.abs(g.s - s) < 16) || HOUSES.some(h => Math.sign(h[1]) === side && Math.abs(h[0] - s) < h[4] / 2 + 1)) continue;
    place(s, side * 4.4, a); place(s, side * 9.5, b); const drop = TR.height(b.x, b.z) - TR.height(a.x, a.z), run = hash(Math.floor(s / 22), side + 3), l = side * 4.62;
    if (drop < -0.9 && run > 0.38) out.push({ s, l, wall: true }); else if (drop < -0.4 && s % 6 === 0 && s < 1430) out.push({ s, l, wall: false });
  } } return out;
}
export const wallRuns = () => roadside().filter(w => w.wall);
