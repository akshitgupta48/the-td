// Velvet Night: two-phone Telegram Mini App server.
// Zero dependencies: Node 18+ only. Serves the app, runs game rooms (SSE + POST),
// verifies Telegram login data, and runs the bot via long polling.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { T, WHISPER, DARES, PRIZES } = require('./questions');

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN || '';
const BASE_URL = (process.env.BASE_URL || '').replace(/\/$/, '');
const BOT_USERNAME = (process.env.BOT_USERNAME || '').replace('@', '');
// Without a bot token (local testing) browser play is allowed. With a token, only real Telegram users unless you opt in.
const ALLOW_BROWSER = process.env.ALLOW_BROWSER_TESTING === '1' || !BOT_TOKEN;

// Find the game page whether it is in public/index.html or next to server.js
function loadPage() {
  for (const f of [path.join(__dirname, 'public', 'index.html'), path.join(__dirname, 'index.html')]) {
    try { return fs.readFileSync(f); } catch {}
  }
  return null;
}
process.on('uncaughtException', (e) => console.log('uncaught:', e.message));
process.on('unhandledRejection', (e) => console.log('unhandled:', e && e.message));

const sessions = new Map(); // token -> { uid, name }
const rooms = new Map();    // code -> room
const streams = new Map();  // code -> Set<res>

const rnd = (n) => crypto.randomInt(n);
const pick = (a) => a[rnd(a.length)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => { let c; do { c = Array.from({ length: 5 }, () => ALPHABET[rnd(ALPHABET.length)]).join(''); } while (rooms.has(c)); return c; };

// ---------- Telegram login verification ----------
function verifyInitData(initData) {
  try {
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    if (!hash) return null;
    params.delete('hash');
    const dcs = [...params.entries()].map(([k, v]) => `${k}=${v}`).sort().join('\n');
    const secret = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
    const calc = crypto.createHmac('sha256', secret).update(dcs).digest('hex');
    const a = Buffer.from(calc), b = Buffer.from(hash);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    if (Date.now() / 1000 - Number(params.get('auth_date') || 0) > 86400) return null;
    const user = JSON.parse(params.get('user') || 'null');
    if (!user || !user.id) return null;
    return { uid: 'tg' + user.id, name: String(user.first_name || user.username || 'Player').slice(0, 18) };
  } catch { return null; }
}

// ---------- Rooms ----------
function newRoom(host) {
  const room = {
    code: newCode(), host: host.uid, players: [{ uid: host.uid, name: host.name }],
    level: 0, scores: {}, turn: 0, phase: 'lobby', question: null, options: [], picked: null,
    dare: null, result: null, decks: {}, fx: { seq: 0, type: null }, overlay: null, updated: Date.now(),
  };
  room.scores[host.uid] = 0;
  rooms.set(room.code, room);
  return room;
}
const view = (r) => ({
  code: r.code, host: r.host, players: r.players, level: r.level, scores: r.scores, turn: r.turn,
  phase: r.phase, question: r.question, options: r.options, picked: r.picked, dare: r.dare,
  result: r.result, fx: r.fx, overlay: r.overlay,
});
function push(r) {
  r.updated = Date.now();
  const data = `data: ${JSON.stringify(view(r))}\n\n`;
  for (const res of streams.get(r.code) || []) res.write(data);
}
const fx = (r, type) => { r.fx = { seq: r.fx.seq + 1, type }; };

function act(r, uid, b) {
  const idx = r.players.findIndex((p) => p.uid === uid);
  if (idx < 0) throw new Error('Not in this room');
  const active = r.players[r.turn], other = r.players[(r.turn + 1) % 2];
  const isActive = active && active.uid === uid;
  const isJudge = other && other.uid === uid;
  switch (b.type) {
    case 'setLevel':
      if (uid !== r.host || !['lobby', 'ready'].includes(r.phase)) throw new Error('Only the host can change this now');
      r.level = Math.max(0, Math.min(2, Number(b.level) | 0)); break;
    case 'start':
      if (uid !== r.host) throw new Error('Only the host can start');
      if (r.players.length < 2) throw new Error('Waiting for your partner');
      r.phase = 'ready'; r.turn = 0; r.decks = {}; r.question = null; r.result = null;
      r.players.forEach((p) => (r.scores[p.uid] = 0)); fx(r, 'start'); break;
    case 'ask': {
      if (r.phase !== 'ready' || !isActive) throw new Error('Not your turn');
      if (!r.decks[r.level] || !r.decks[r.level].length) r.decks[r.level] = shuffle(T[r.level].map((_, i) => i));
      const [text, replies] = T[r.level][r.decks[r.level].pop()];
      r.question = text; r.options = [...replies, WHISPER]; r.picked = null; r.phase = 'question'; fx(r, 'ask'); break;
    }
    case 'answer': {
      if (r.phase !== 'question' || !isActive) throw new Error('Not your turn');
      const i = Number(b.index);
      if (!Number.isInteger(i) || i < 0 || i >= r.options.length) throw new Error('Bad answer');
      r.picked = i; r.phase = 'judge';
      fx(r, r.options[i] === WHISPER ? 'whisper' : /^yes/i.test(r.options[i]) ? 'yes' : 'pick'); break;
    }
    case 'judge':
      if (r.phase !== 'judge' || !isJudge) throw new Error('Only your partner can judge');
      if (b.ok) { r.scores[active.uid] = (r.scores[active.uid] || 0) + 5; r.result = { kind: 'good' }; r.phase = 'result'; fx(r, 'good'); }
      else { r.dare = pick(DARES); r.phase = 'dare'; fx(r, 'bad'); }
      break;
    case 'dare':
      if (r.phase !== 'dare' || !isActive) throw new Error('Not your dare');
      r.result = { kind: 'dare', done: !!b.done }; r.phase = 'result'; fx(r, b.done ? 'sensual' : 'click'); break;
    case 'next':
      if (r.phase !== 'result') throw new Error('Not yet');
      r.turn = (r.turn + 1) % 2; r.phase = 'ready'; r.question = null; r.result = null; r.dare = null; fx(r, 'click'); break;
    case 'redeem': {
      const pz = PRIZES[Number(b.index)];
      if (!pz) throw new Error('Unknown reward');
      if ((r.scores[uid] || 0) < pz.c) throw new Error('Not enough points');
      r.scores[uid] -= pz.c;
      r.overlay = { seq: (r.overlay ? r.overlay.seq : 0) + 1, uid, name: r.players[idx].name, prize: Number(b.index) };
      fx(r, 'prize'); break;
    }
    default: throw new Error('Unknown action');
  }
  push(r);
}

// ---------- HTTP ----------
const readBody = (req) => new Promise((ok, no) => {
  let s = ''; req.on('data', (c) => { s += c; if (s.length > 20000) { no(new Error('Too big')); req.destroy(); } });
  req.on('end', () => { try { ok(s ? JSON.parse(s) : {}); } catch { no(new Error('Bad JSON')); } });
});
const json = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
const sessionOf = (token) => sessions.get(String(token || ''));

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      const html = loadPage();
      if (!html) { res.writeHead(500, { 'content-type': 'text/plain' }); return res.end('Game page file not found on the server. Make sure public/index.html is uploaded to GitHub.'); }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
      return res.end(html);
    }
    if (url.pathname === '/health') return json(res, 200, { ok: true, rooms: rooms.size });
    if (url.pathname === '/api/config') return json(res, 200, { bot: BOT_USERNAME, prizes: PRIZES, browserOk: ALLOW_BROWSER });

    if (req.method === 'POST' && url.pathname === '/api/session') {
      const b = await readBody(req);
      let user = null;
      if (b.initData) user = verifyInitData(b.initData);
      if (!user && ALLOW_BROWSER && b.uid && b.name) {
        user = { uid: 'web' + String(b.uid).replace(/[^\w-]/g, '').slice(0, 24), name: String(b.name).slice(0, 18) };
      }
      if (!user) return json(res, 401, { error: 'Please open this from Telegram' });
      const token = crypto.randomBytes(24).toString('hex');
      sessions.set(token, user);
      return json(res, 200, { token, ...user });
    }

    if (req.method === 'POST' && url.pathname === '/api/room/create') {
      const u = sessionOf((await readBody(req)).token);
      if (!u) return json(res, 401, { error: 'Session expired' });
      return json(res, 200, { code: newRoom(u).code });
    }

    if (req.method === 'POST' && url.pathname === '/api/room/join') {
      const b = await readBody(req);
      const u = sessionOf(b.token);
      if (!u) return json(res, 401, { error: 'Session expired' });
      const r = rooms.get(String(b.code || '').toUpperCase());
      if (!r) return json(res, 404, { error: 'Room not found' });
      if (!r.players.some((p) => p.uid === u.uid)) {
        if (r.players.length >= 2) return json(res, 409, { error: 'Room is full' });
        r.players.push({ uid: u.uid, name: u.name }); r.scores[u.uid] = 0; push(r);
      }
      return json(res, 200, { code: r.code });
    }

    if (req.method === 'POST' && url.pathname === '/api/act') {
      const b = await readBody(req);
      const u = sessionOf(b.token);
      if (!u) return json(res, 401, { error: 'Session expired' });
      const r = rooms.get(String(b.code || '').toUpperCase());
      if (!r) return json(res, 404, { error: 'Room not found' });
      try { act(r, u.uid, b); } catch (e) { return json(res, 400, { error: e.message }); }
      return json(res, 200, { ok: true });
    }

    if (req.method === 'GET' && url.pathname === '/api/events') {
      const u = sessionOf(url.searchParams.get('token'));
      const r = rooms.get(String(url.searchParams.get('code') || '').toUpperCase());
      if (!u || !r || !r.players.some((p) => p.uid === u.uid)) { res.writeHead(403); return res.end(); }
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive', 'x-accel-buffering': 'no' });
      res.write(`retry: 2000\ndata: ${JSON.stringify(view(r))}\n\n`);
      if (!streams.has(r.code)) streams.set(r.code, new Set());
      streams.get(r.code).add(res);
      const hb = setInterval(() => res.write(': hb\n\n'), 20000);
      req.on('close', () => { clearInterval(hb); streams.get(r.code)?.delete(res); });
      return;
    }
    res.writeHead(404); res.end('Not found');
  } catch (e) { if (res.headersSent) { try { res.end(); } catch {} return; } json(res, 400, { error: e.message }); }
});

// Clean up idle rooms and old sessions
setInterval(() => {
  const cutoff = Date.now() - 6 * 3600 * 1000;
  for (const [c, r] of rooms) if (r.updated < cutoff && !(streams.get(c) && streams.get(c).size)) { rooms.delete(c); streams.delete(c); }
  if (sessions.size > 5000) sessions.clear();
}, 600000).unref();

// ---------- Telegram bot (long polling) ----------
async function tg(method, body) {
  const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}),
  });
  return r.json();
}
const ROOM_RE = /^[A-Z0-9]{4,8}$/;
async function onUpdate(u) {
  if (u.message && u.message.text) {
    const m = u.message, text = m.text.trim();
    if (text.startsWith('/start') || text.startsWith('/play')) {
      const payload = (text.split(/\s+/)[1] || '').toUpperCase();
      const room = ROOM_RE.test(payload) ? payload : '';
      await tg('sendMessage', {
        chat_id: m.chat.id,
        text: '🔥 *Velvet Night* is a flirty game for two consenting adults.\n\nYou must be 18+ to play. Either of you can skip anything at any time.',
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: [[{ text: "I'm 18+ and we both agree ✅", callback_data: 'age:' + room }]] },
      });
    } else if (text.startsWith('/help')) {
      await tg('sendMessage', { chat_id: m.chat.id, text: 'Tap /start, confirm you are 18+, then press Play. One of you creates a room and shares the link or 5-letter code; the other joins.' });
    }
  } else if (u.callback_query) {
    const q = u.callback_query;
    await tg('answerCallbackQuery', { callback_query_id: q.id });
    if ((q.data || '').startsWith('age:') && BASE_URL) {
      const room = q.data.slice(4);
      await tg('sendMessage', {
        chat_id: q.message.chat.id,
        text: room ? `Room ${room} is waiting. Tap Play to join your partner 😈` : 'Ready? Tap Play, then create a room and send your partner the link 😈',
        reply_markup: { inline_keyboard: [[{ text: '🔥 Play Velvet Night', web_app: { url: BASE_URL + (room ? '/?room=' + room : '/') } }]] },
      });
    }
  }
}
async function startBot() {
  if (!BOT_TOKEN) return console.log('No BOT_TOKEN set: bot disabled (web server only).');
  if (!BASE_URL) console.log('Warning: BASE_URL is not set; the Play button needs your public https URL.');
  const me = await tg('getMe');
  if (!me.ok) return console.log('Bot token rejected by Telegram:', me.description);
  console.log('Bot online as @' + me.result.username + (BOT_USERNAME ? '' : ' (set BOT_USERNAME=' + me.result.username + ' to enable share links)'));
  await tg('deleteWebhook');
  await tg('setMyCommands', { commands: [{ command: 'start', description: 'Start Velvet Night' }, { command: 'help', description: 'How to play' }] });
  if (BASE_URL) await tg('setChatMenuButton', { menu_button: { type: 'web_app', text: 'Play 🔥', web_app: { url: BASE_URL } } });
  let offset = 0;
  for (;;) {
    try {
      const r = await tg('getUpdates', { offset, timeout: 30, allowed_updates: ['message', 'callback_query'] });
      if (!r.ok) { console.log('getUpdates error:', r.description); await new Promise((s) => setTimeout(s, 5000)); continue; }
      for (const u of r.result) { offset = u.update_id + 1; onUpdate(u).catch((e) => console.log('update error', e.message)); }
    } catch (e) { console.log('poll error', e.message); await new Promise((s) => setTimeout(s, 5000)); }
  }
}

server.listen(PORT, () => { console.log('Velvet Night server on :' + PORT + (loadPage() ? '' : ' WARNING: game page file (public/index.html) not found')); startBot().catch((e) => console.log('bot error', e.message)); });
module.exports = { server };
