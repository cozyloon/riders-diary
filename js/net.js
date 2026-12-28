// One line to a channel on the live server (server/channel.js): messages, who else is there, and the note each of them carries.
// Reconnects by itself. Needs no library. The socket and timers are passed in by the tests.
export function makeLink({ url, topic, me, on, WS = globalThis.WebSocket, beat = 15000, slow = 8000 }) {
  // on: { up(first), down(), msg(event, data), here(id), gone(id) } and, to carry a note: { meta() gives mine, note(id, theirs), sync() once everybody is known }
  const address = `${url}/${topic}?id=${encodeURIComponent(me)}`, here = new Set(), doc = globalThis.document;
  let ws = null, live = false, shut = false, tries = 0, again = 0, beats = 0, waiting = 0, sentAt = 0, rtt = 120, first = true, limit = 0;
  const push = m => { if (!ws || ws.readyState !== 1) return false; ws.send(typeof m === 'string' ? m : JSON.stringify(m)); return true; };
  const drop = () => { clearInterval(beats); clearTimeout(waiting); clearTimeout(limit); waiting = 0; const old = ws; ws = null; if (old) { old.onopen = old.onclose = old.onmessage = old.onerror = null; try { old.close(); } catch { /* already closed */ } } if (live) { live = false; here.clear(); on.down?.(); } if (!shut) { clearTimeout(again); again = setTimeout(open, Math.min(8000, 400 * 2 ** tries++) * (0.8 + Math.random() * 0.4)); } };
  /** The server answers without waking up, so this costs nothing. No answer means the line is dead. */
  const pulse = () => { if (waiting) return drop(); sentAt = Date.now(); if (push('ping')) waiting = setTimeout(drop, slow); };
  const enter = (id, note) => { if (id === me) return; if (!here.has(id)) { here.add(id); on.here?.(id); } on.note?.(id, note || {}); };
  const seen = () => { if (live) push({ hidden: doc.hidden }); };
  function open() {
    if (shut) return; clearTimeout(again); waiting = 0; const w = ws = new WS(address); limit = setTimeout(() => { if (!live) drop(); }, slow);
    w.onclose = w.onerror = () => { if (w === ws) drop(); };
    w.onmessage = e => {
      if (e.data === 'pong') { clearTimeout(waiting); waiting = 0; rtt += (Math.min(1000, Date.now() - sentAt) - rtt) * 0.4; return; } let m; try { m = JSON.parse(e.data); } catch { return; } if (!m || typeof m !== 'object') return;
      if (m.all && !live) { live = true; tries = 0; clearTimeout(limit); const note = on.meta?.(); if (note) push({ note }); if (doc?.hidden) seen(); beats = setInterval(pulse, beat); pulse(); for (const id in m.all) enter(id, m.all[id]); const f = first; first = false; on.up?.(f); on.sync?.(); }
      else if (!live) return; else if (typeof m.e === 'string') on.msg?.(m.e, m.p); else if (m.in) enter(m.in, m.note); else if (m.out && here.delete(m.out)) on.gone?.(m.out);
    };
  }
  doc?.addEventListener('visibilitychange', seen); open();
  return {
    get live() { return live; }, get rtt() { return rtt; }, here: id => here.has(id),
    send: (e, p) => live && push({ e, p }), track: note => live && push({ note }),
    /** Try again now: the phone woke up or the network came back. */
    nudge() { if (!shut && !live) { tries = 0; drop(); clearTimeout(again); open(); } else if (live && !waiting) pulse(); },
    close() { if (shut) return; shut = true; doc?.removeEventListener('visibilitychange', seen); clearTimeout(again); live = false; drop(); },
  };
}
