// The live server on Cloudflare: one Channel for everybody who is online and one for each lobby. The game itself is on GitHub Pages.
// Lines are "hibernatable": a channel where nobody says anything costs nothing.
import { DurableObject } from 'cloudflare:workers';
import { hostChannel, TOPIC } from './channel.js';
/** Pages that may connect: the game, and a copy on somebody's own computer. */
const HOME = /^(https:\/\/cozyloon\.github\.io|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname; if (path === '/up') return Response.json({ ok: true }); const topic = path.slice(1); if (req.headers.get('Upgrade') !== 'websocket' || !TOPIC.test(topic)) return new Response('Not found', { status: 404 });
    if (!HOME.test(req.headers.get('Origin') || '')) return new Response('Not from here', { status: 403 }); return env.CHANNEL.get(env.CHANNEL.idFromName(topic)).fetch(req);
  },
};
const known = new WeakMap();
/** One object for each connection, kept between messages. What must survive a sleep is attached to the connection itself. */
function line(ws) { let l = known.get(ws); if (!l) { l = { ws, who: ws.deserializeAttachment(), send: d => ws.send(d), close: (c, w) => { try { ws.close(c, w); } catch { /* already closed */ } }, keep: who => ws.serializeAttachment(who) }; known.set(ws, l); } return l; }
export class Channel extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); this.host = null; }
  /** The hall takes many, a lobby only a few. After a sleep the size is read from the connections that are still there. */
  need(hall) { const ctx = this.ctx; return this.host ||= hostChannel({ now: () => Date.now(), lines: () => ctx.getWebSockets().map(line), beat: l => +(ctx.getWebSocketAutoResponseTimestamp(l.ws) || 0), later: async ms => { if (await ctx.storage.getAlarm() === null) ctx.storage.setAlarm(Date.now() + ms); } /* one that is already set stays */, seats: hall ? 2000 : 8 }); }
  fetch(req) { const u = new URL(req.url), [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b); if (this.hall === undefined) { this.hall = u.pathname === '/hall'; this.host = null; } this.need(this.hall).open(line(b), u.searchParams.get('id')); return new Response(null, { status: 101, webSocket: a }); }
  webSocketMessage(ws, d) { this.need().message(line(ws), d); }
  webSocketClose(ws) { this.need().closed(line(ws)); }
  webSocketError(ws) { this.need().closed(line(ws)); }
  alarm() { this.need().again(); }
}
