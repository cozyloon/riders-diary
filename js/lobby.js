// The screens before a ride: rider and bike, riding with friends, and the lobby. Uses the small helpers from ui.js.
import { BIKES, ORDER } from './bikes.js';
import { WHO, GEAR, JACKET, HELMET, SWATCH, PAINT } from './looks.js';
import { BODY } from './motorcycle.js';
import { readCode, MAX } from './room.js';
import { flag } from './flags.js';

const PAINTS = { rust: 'Rust', red: 'Red', orange: 'Orange', sun: 'Yellow', lime: 'Green', teal: 'Teal', blue: 'Blue', snow: 'White', night: 'Black' };
const peak = S => Math.max(...S.torque.map(([n, t]) => n * t / 9549)), off = S => (S.grip.earth + S.grip.mud + S.grip.sand) / 3, part = (v, a, b) => Math.max(0.06, Math.min(1, (v - a) / (b - a)));
/** What the garage says about a bike, each 0..1 among the bikes here. */
export const facts = S => [['Speed', part(Math.cbrt(peak(S) * 1000 / S.cda) * 3.6, 75, 172)], ['Pull', part(peak(S) / (S.mass + 76), 0.03, 0.21)], ['Handling', part(S.flick - (S.mass - 100) * 0.008, 4.8, 8.2)], ['Off road', part(off(S), 0.5, 0.92)], ['Tank', part(S.tank, 3, 13)]];
export function lobbyPages({ el, btn, row, P, seg, body, api, open, ui }) {
  const swatches = (label, cur, opts, fn) => { const s = el('div', { className: 'swatches', role: 'group', 'aria-label': label }); for (const [v, name, a, b] of opts) { const c = el('button', { type: 'button', title: name, 'aria-label': name, 'aria-pressed': String(v === cur), onclick: () => { api.click(); s.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === c))); fn(v); } }); c.style.background = b ? `linear-gradient(135deg,${a} 62%,${b} 62%)` : a; s.append(c); } return el('div', { className: 'set' }, el('span', { text: label }), s); };
  const cap = t => t[0].toUpperCase() + t.slice(1), nameBox = id => { const i = el('input', { type: 'text', id, maxLength: 16, value: api.me().name, autocomplete: 'nickname', spellcheck: false, placeholder: 'Your name', oninput: () => api.setMe({ name: i.value }) }); return i; };
  const field = (label, input) => el('label', { className: 'field' }, el('span', { text: label }), input);
  const list = el('ul', { className: 'riders' }), foot = el('div', { className: 'row' }), note = P('', 'note'), code = el('b', { className: 'code' }); let error = '', busy = false, shownRow = '', shownHall = '';
  const WAYS = [[false, 'People with the code'], [true, 'Everybody']], ways = seg('Who can join', false, WAYS, v => api.shareRoom(v)), parties = el('ul', { className: 'riders parties' }), heads = P('', 'heads'), online = n => (n > 1 ? n + ' riders online' : 'You are the only rider online');
  /** The open parties. Drawn again only when something in it changed, so a finger or the focus is not disturbed. */
  function hall() {
    if (!parties.isConnected) return; const H = api.online(), key = JSON.stringify([H.on, H.count, H.list]); if (key === shownHall) return; shownHall = key; heads.textContent = H.on ? online(H.count) : 'Connecting'; const at = parties.contains(document.activeElement) ? document.activeElement.dataset.code : '';
    parties.replaceChildren(...H.list.slice(0, 20).map(p => { const full = p.riders >= MAX, b = el('button', { type: 'button', text: full ? 'Full' : 'Join', disabled: full || busy, 'aria-label': (full ? 'Full: ' : 'Join ') + p.host, onclick: () => { api.click(); begin(() => api.joinRoom(p.code)); } }); b.dataset.code = p.code; return el('li', {}, el('div', {}, ...(p.country ? [flag(el, p.country)] : []), el('b', { text: p.host })), el('span', { text: `${p.riders} of ${MAX}, ${p.going ? 'riding' : 'in the lobby'}` }), b); }), ...(H.on && !H.list.length ? [el('li', { className: 'empty' }, el('b', { text: 'None right now' }))] : []));
    if (at) (parties.querySelector(`[data-code="${at}"]:not(:disabled)`) || body.querySelector('.main'))?.focus({ preventScroll: true });
  }
  let waitLine = null; const begin = fn => { if (busy) return; busy = true; if (waitLine) waitLine.textContent = 'Connecting'; body.querySelectorAll('.err').forEach(e => { e.textContent = ''; }); body.querySelectorAll('button').forEach(b => { b.disabled = true; }); fn(); };
  const share = async () => { api.click(); const url = api.invite(), b = body.querySelector('.share'); try { if (navigator.share && ui.touchy) { await navigator.share({ title: "Riders' Diary", text: 'Ride with me. Lobby code ' + api.room().code, url }); return; } await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; } catch (e) { if (e.name === 'AbortError') return; b.textContent = url; } setTimeout(() => { if (b.isConnected) b.textContent = 'Copy invite link'; }, 2500); };
  /** The lobby redraws its list only; the page itself stays put, so focus and scrolling survive. */
  function fill() {
    const R = api.room(); if (!R?.room) return; const { room, hosting, me } = R, mine = room.riders.find(r => r.id === me), others = room.riders.length - 1; code.textContent = R.code.slice(0, 3) + ' ' + R.code.slice(3);
    list.replaceChildren(...room.riders.map(r => el('li', { className: (r.off ? 'off' : '') + ['', ' mic', ' mic talk'][api.voiceOf(r.id)] }, el('b', { text: r.name + (r.id === me ? ' (you)' : '') }), el('span', { text: r.off ? 'Reconnecting' : r.id === room.host ? 'Host' : room.go ? 'Riding' : r.ready ? 'Ready' : 'Choosing' }))), ...(room.riders.length < R.max ? [el('li', { className: 'empty' }, el('b', { text: 'Open place' }), el('span', { text: room.open ? 'Anybody can join' : 'Send the code' }))] : []));
    ways.hidden = !hosting; ways.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(WAYS[i][0] === Boolean(room.open))));
    const key = [room.open, api.looking(), room.go, hosting, mine?.ready, R.allReady, others, R.live].join(); if (key === shownRow && foot.children.length) return; const had = foot.contains(document.activeElement); shownRow = key;
    const main = room.go ? btn('Join the ride', api.enterRide, true) : hosting ? btn(others ? 'Start the ride' : 'Start alone', api.startRoom, true) : btn(mine?.ready ? 'Not ready' : 'Ready', () => api.ready(!mine?.ready), !mine?.ready); main.disabled = !R.live || (hosting && !room.go && !R.allReady);
    foot.replaceChildren(main, btn('Rider and bike', () => open('garage')), btn('Leave', api.leaveRoom)); note.textContent = !R.live ? 'Connection lost. Trying again.' : room.go ? 'They are already on the road. You will start close to them.' : hosting ? (R.allReady ? (others ? 'Everyone is ready.' : api.looking() ? 'Nobody is waiting right now, so your party is open. The next rider who looks will join you. You can also start now and be joined on the road.' : 'Friends can also join after you have started.') : 'Waiting for everyone to press Ready.') : mine?.ready ? 'Waiting for the host to start.' : 'Press Ready when you are happy with your bike.'; if (had) main.focus({ preventScroll: true });
  }
  return {
    fill, hall, fail(t) { error = t; busy = false; },
    pages: {
      garage() {
        const L = api.me().look, set = (k, v) => api.setMe({ look: { [k]: v } }); const sheet = el('div', { className: 'facts', 'aria-live': 'polite' }), rack = el('div', { className: 'rack', role: 'group', 'aria-label': 'Bike' }), tell = () => { const S = BIKES[api.me().look.bike]; sheet.replaceChildren(el('p', { text: S.about }), ...facts(S).map(([t, v]) => { const m = el('i'); m.style.transform = `scaleX(${v.toFixed(2)})`; return el('div', { role: 'img', 'aria-label': `${t} ${Math.round(v * 10)} of 10` }, el('span', { text: t }), el('div', {}, m)); }), el('small', { text: `${S.kind}, ${S.mass} kg, ${S.tank} litres, ${S.gears.length} gears` })); };
        for (const id of ORDER) { const S = BIKES[id], b = el('button', { type: 'button', 'aria-pressed': String(id === L.bike), onclick: () => { api.click(); rack.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); api.setMe({ look: { bike: id, paint: S.paint } }); body.querySelectorAll('[aria-label="Bike colour"] button').forEach((x, i) => x.setAttribute('aria-pressed', String(PAINT[i] === S.paint))); tell(); } }, el('b', { text: S.name.split(' ').slice(1).join(' ') }), el('span', { text: S.name.split(' ')[0] })); rack.append(b); } tell();
        body.append(el('h2', { text: 'Rider and bike' }), rack, sheet, swatches('Bike colour', L.paint, PAINT.map(k => [k, PAINTS[k], ...BODY[k]]), v => set('paint', v)), field('Name', nameBox('nm1')), seg('Rider', L.who, WHO, v => set('who', v)), seg('Gear', L.gear, GEAR, v => set('gear', v)), swatches('Jacket', L.jacket, Object.entries(JACKET).map(([k, c]) => [k, cap(k), ...c]), v => set('jacket', v)), swatches('Helmet', L.helmet, Object.entries(HELMET).map(([k, c]) => [k, cap(k), c]), v => set('helmet', v)), swatches('Skin', L.skin, Object.entries(SWATCH).map(([k, c], i) => [k, 'Tone ' + (i + 1), c]), v => set('skin', v)), row(btn('Done', ui.close, true)));
      },
      find() {
        busy = false; shownHall = ''; waitLine = P('', 'note'); const err = el('p', { className: 'err', text: error, role: 'alert' }); error = '';
        body.append(el('h2', { text: 'Find a ride' }), heads, field('Name', nameBox('nm3')), row(btn('Find a ride', () => begin(api.findRide), true)), err, waitLine, el('h3', { text: 'Open parties' }), parties, P('Anybody can join an open party, and they see your name. To ride only with people you know, choose Ride with friends.', 'note')); hall();
      },
      friends() {
        busy = false;
        const join = () => { const c = readCode(box.value); if (!c) { err.textContent = 'A code has six letters or numbers.'; box.focus(); return; } go(() => api.joinRoom(c)); }, go = fn => { if (busy) return; busy = true; err.textContent = ''; wait.textContent = 'Connecting'; body.querySelectorAll('button').forEach(b => { b.disabled = true; }); fn(); };
        const err = el('p', { className: 'err', text: error, role: 'alert' }), wait = P('', 'note'), box = el('input', { type: 'text', id: 'codeBox', maxLength: 80, value: api.wanted() || '', autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, placeholder: 'Six characters', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); join(); } } }); error = ''; const back = api.saved();
        body.append(el('h2', { text: 'Ride with friends' }), field('Name', nameBox('nm2')), ...(back ? [row(btn('Rejoin ' + back, () => go(() => api.rejoin()), true))] : []), row(btn('Create a lobby', () => go(api.createRoom), !back && !box.value)), el('hr'), field('Lobby code', box), row(btn('Join', join, !back && Boolean(box.value))), err, wait, P('Up to three riders. Only share the code with people you want to ride with: anyone who has it can join.', 'note'));
      },
      lobby() { shownRow = ''; foot.replaceChildren(); body.append(el('h2', { text: 'Lobby' }), el('div', { className: 'codeRow' }, code, el('button', { type: 'button', className: 'share', text: 'Copy invite link', onclick: share })), list, ...ui.voiceRow(), ways, note, foot, P('Voices go straight between your devices, so riders you talk to could find out your internet address. With the microphone and the speaker both off there is no line.', 'note fine')); fill(); },
    },
  };
}
