// One channel: whoever is connected hears who else is, with the small note each of them carries, and every message goes to all the
// others. The lobby rules are in js/room.js, in the players' own browsers; nothing here knows about motorcycles. No Cloudflare in it, so tests can run it.
export const TOPIC = /^(hall|room-[A-HJ-NP-Z2-9]{6})$/, ID = /^[A-Z0-9]{6,24}$/;
const QUIET = 40e3 /* a page says "ping" every 15 seconds */, HIDDEN = 130e3 /* browsers slow a page down that nobody looks at */, LOOK = 20e3, SEATS = 8, BIG = 6000, NOTE = 400, RATE = 40 /* messages a second from one rider, about six times what a ride needs */;
/**
 * lines(): every open line, each with send(text), close(code, why), who {id, note, at, hidden} and keep(who) to remember it while the server sleeps.
 * beat(line): when it last said "ping". later(ms): calls again() after that time. seats: how many may connect.
 */
export function hostChannel({ now, lines, beat = l => l.beat || 0, later = () => {}, seats = SEATS }) {
  let due = false; const here = () => lines().filter(l => l.who && !l.gone), others = (l, m) => { const s = JSON.stringify(m); for (const o of here()) if (o !== l) try { o.send(s); } catch { o.gone = true; } }, same = l => here().some(o => o !== l && o.who.id === l.who.id);
  /** Lines that broke without a word are looked for, but only while somebody else would notice. */
  const watch = () => { if (!due && here().length > 1) { due = true; later(LOOK); } };
  const H = {
    count: () => new Set(here().map(l => l.who.id)).size,
    /** Somebody connects. The first thing they hear is everybody who is there. */
    open(l, id) { if (!ID.test(id || '')) return void l.close(4000, 'id'); if (here().length >= seats) return void l.close(4003, 'full'); const all = {}; for (const o of here()) if (!all[o.who.id] || o.who.note) all[o.who.id] = o.who.note || {}; l.who = { id, note: null, at: now(), hidden: false }; l.keep?.(l.who); l.send(JSON.stringify({ all })); if (!same(l)) others(l, { in: id, note: {} }); watch(); },
    message(l, d) {
      if (!l.who || l.gone || typeof d !== 'string') return; if (d === 'ping') { l.beat = now(); return; } const t = now(); if (!(t - l.from < 1000)) { l.from = t; l.n = 0; } if (++l.n > RATE) { if (l.n > RATE * 5) H.drop(l, 4008, 'too many'); return; }
      if (d.length > BIG) return; let m = null; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== 'object') return;
      if (typeof m.e === 'string' && m.e.length < 12) return others(l, { e: m.e, p: m.p });
      if (typeof m.hidden === 'boolean') { l.who = { ...l.who, hidden: m.hidden, at: t }; l.keep?.(l.who); return; }
      if (m.note && typeof m.note === 'object' && d.length <= NOTE) { l.who = { ...l.who, note: m.note }; l.keep?.(l.who); others(l, { in: l.who.id, note: m.note }); }
    },
    closed(l) { if (l.gone) return; l.gone = true; if (l.who && !same(l)) others(l, { out: l.who.id }); },
    drop(l, code, why) { H.closed(l); l.close(code, why); },
    again() { due = false; for (const l of here()) if (now() - Math.max(l.who.at, beat(l)) > (l.who.hidden ? HIDDEN : QUIET)) H.drop(l, 4001, 'quiet'); watch(); },
  };
  return H;
}
