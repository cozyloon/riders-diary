// Everybody who has the game open, and the parties anyone may join. One channel on the live server: being there is the head count, and
// the host of an open party carries a small note. A private lobby is never mentioned here. No graphics or sockets.
import { VERSION, MAX, cleanName, readCode } from './room.js';
import { tidyCountry } from './flags.js';
const whole = (v, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : a);
/** Another player's note, checked: it comes from their browser. Null if it is not a party this version can join. */
export function readNote(id, m) {
  const p = m?.p, code = m?.v === VERSION && p && typeof p === 'object' ? readCode(p.c) : ''; if (!code) return null;
  return { id, code, host: cleanName(p.h) || 'Rider', country: tidyCountry(p.f), riders: whole(p.n, 1, MAX), going: Boolean(p.g), seeking: Boolean(p.q), t: whole(p.t, 0, 1e14) };
}
const older = (a, b) => a.t - b.t || (a.code < b.code ? -1 : 1);
/** The best party for somebody looking: not on the road yet, then the fullest, then the oldest. mine: my own waiting party. Of two people
 *  who both wait alone only the later one moves, so they never swap places. skip: codes that turned us away. */
export const pick = (list, { mine = null, skip = new Set() } = {}) => list.filter(p => p.riders < MAX && !skip.has(p.code) && p.code !== mine?.code && (!mine || !p.seeking || p.riders > 1 || older(p, mine) < 0)).sort((a, b) => a.going - b.going || b.riders - a.riders || older(a, b))[0] || null;
/** Parties that did not let us in. Each is tried again after a while, since its host may only have been slow; after a third time, no more. */
export function makeSkips(now = Date.now) {
  const m = new Map(), on = k => { const e = m.get(k); return Boolean(e) && now() < e.until; };
  return { has: on, get size() { return [...m.keys()].filter(on).length; }, add(k, never) { const n = (m.get(k)?.n || 0) + 1; m.set(k, { n, until: never || n > 2 ? Infinity : now() + (n > 1 ? 40000 : 12000) }); } };
}
/** connect(handlers) returns a link (see net.js). change() is called when the count or the list may be different. */
export function makeHall({ id, connect, change }) {
  const seen = new Map(); let link = null, note = '', synced = false, waiting = [];
  const mine = () => ({ v: VERSION, ...(note ? { p: JSON.parse(note) } : {}) }), settle = ok => { const w = waiting; waiting = []; w.forEach(f => f(ok)); };
  const H = {
    /** 0 while not connected. */
    get count() { return synced ? 1 + seen.size - seen.has(id) : 0; }, get on() { return synced; },
    get list() { const by = new Map(); for (const [k, m] of seen) { const p = k !== id && readNote(k, m); if (p && !(by.get(p.code)?.riders <= p.riders)) by.set(p.code, p); } return [...by.values()].sort((a, b) => (a.riders >= MAX) - (b.riders >= MAX) || a.going - b.going || older(a, b)); },
    /** The party I host and want people to find, or null. */
    post(p) { const s = p ? JSON.stringify(p) : ''; if (s === note) return; note = s; link?.track(mine()); },
    ready: ms => (synced ? Promise.resolve(true) : new Promise(r => { waiting.push(r); setTimeout(() => { waiting = waiting.filter(f => f !== r); r(synced); }, ms); })),
    open() { if (link) return; link = connect({ meta: mine, sync() { synced = true; settle(true); change(); }, down() { synced = false; seen.clear(); change(); }, here(k) { if (!seen.has(k)) seen.set(k, {}); change(); }, note(k, m) { seen.set(k, m); change(); }, gone(k) { seen.delete(k); change(); } }); },
    /** Not looking at the game: no longer counted. */
    close() { if (!link) return; link.close(); link = null; synced = false; seen.clear(); change(); }, nudge() { link?.nudge(); },
  };
  return H;
}
