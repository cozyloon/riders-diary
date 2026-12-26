// Feet walking the bike along. Pure maths, so the tests run it too.
const REACH = 0.24; // metres ahead of and behind the rider that a boot comes down
export const PER_METRE = Math.PI / (2 * REACH); // step angle for each metre rolled; negative metres (backwards) play the steps in reverse
/** Where one boot is at a step angle: z ahead of the rider and height. For half the cycle it is planted, so it moves back exactly as fast as the bike moves on; then it lifts and swings through. */
export function boot(a, o = {}) { const f = ((a / (2 * Math.PI)) % 1 + 1) % 1; if (f < 0.5) { o.z = REACH * (1 - 4 * f); o.y = 0; } else { const u = (f - 0.5) * 2; o.z = -REACH * Math.cos(u * Math.PI); o.y = Math.sin(u * Math.PI) * 0.09; } return o; }
/** How much a rider is walking the bike. A friend's bike does not send it, so it is worked out from how the bike moves. */
export const walking = p => p.push ?? (p.crash || p.air || Math.abs(p.v) < 0.12 || Math.abs(p.v) > 1.8 || (p.v > 0 && p.running) ? 0 : 1);
