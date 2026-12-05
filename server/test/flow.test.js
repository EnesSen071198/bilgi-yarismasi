// Uçtan uca akış testleri: gerçek sunucu + socket.io istemcileri, kısaltılmış sürelerle.
const os = require('os');
const path = require('path');
Object.assign(process.env, {
  DB_FILE: path.join(os.tmpdir(), `quiz-test-${process.pid}.json`),
  MATCH_TIMEOUT_MS: '300', QUESTION_TIME_MS: '400', REVEAL_PAUSE_MS: '30', START_DELAY_MS: '30',
  XOX_PICK_TIME_MS: '300', XOX_QUESTION_TIME_MS: '300', XOX_TURN_PAUSE_MS: '20', AD_MIN_WATCH_MS: '300',
});
const test = require('node:test');
const assert = require('node:assert');
const { io: ioc } = require('socket.io-client');
const { server, io } = require('../server/index');
const lives = require('../server/lives');
const cfg = require('../server/config');

let base;
test.before(() => new Promise((r) => server.listen(0, () => { base = `http://localhost:${server.address().port}`; r(); })));
test.after(() => { io.close(); server.close(); });

async function api(p, body, token) {
  const res = await fetch(base + p, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

async function player(name) {
  const { data } = await api('/api/guest', { name });
  const socket = ioc(base, { auth: { token: data.token }, transports: ['websocket'] });
  await new Promise((r) => socket.on('connect', r));
  return { token: data.token, socket };
}

/** Basit otomatik oyuncu: her soruya ilk seçeneği verir, XOX'ta ilk boş kareyi seçer. */
function autoplay(p) {
  let you = null;
  let board = null;
  p.socket.on('match:start', (i) => { you = i.you; });
  p.socket.on('duel:question', (q) => p.socket.emit('game:action', { type: 'answer', index: q.index, option: 0 }));
  p.socket.on('xox:state', (s) => {
    board = s.board;
    if (s.turn === you) p.socket.emit('game:action', { type: 'pick', cell: board.indexOf(null) });
  });
  p.socket.on('xox:question', (q) => { if (q.player === you) p.socket.emit('game:action', { type: 'answer', option: 0 }); });
  return new Promise((r) => p.socket.once('match:end', r));
}

test('can sistemi: harcama ve zamanla yenilenme', () => {
  const u = { lives: cfg.MAX_LIVES, livesUpdatedAt: 0 };
  const t0 = 1_000_000;
  assert.ok(lives.spend(u, t0));
  assert.equal(u.lives, cfg.MAX_LIVES - 1);
  assert.equal(lives.status(u, t0 + cfg.LIFE_REGEN_MS - 1).lives, cfg.MAX_LIVES - 1);
  assert.equal(lives.status(u, t0 + cfg.LIFE_REGEN_MS).lives, cfg.MAX_LIVES);
});

test('iki gerçek oyuncu düelloda eşleşir', async () => {
  const a = await player('Ali');
  const b = await player('Ayşe');
  const started = [a, b].map((p) => new Promise((r) => p.socket.once('match:start', r)));
  const ends = [autoplay(a), autoplay(b)];
  a.socket.emit('queue:join', { mode: 'duel', category: 'plaka' });
  b.socket.emit('queue:join', { mode: 'duel', category: 'plaka' });
  const [sa] = await Promise.all(started);
  assert.ok(sa.players.every((p) => !p.isBot), 'bot olmamalı');
  const [ea, eb] = await Promise.all(ends);
  assert.deepEqual(ea.scores, eb.scores);
  assert.equal(ea.me.lives.lives, cfg.MAX_LIVES - 1);
  assert.equal(ea.me.games, 1);
  a.socket.close(); b.socket.close();
});

test('rakip yoksa bot devreye girer', async () => {
  const a = await player('Yalnız');
  const start = new Promise((r) => a.socket.once('match:start', r));
  const end = autoplay(a);
  a.socket.emit('queue:join', { mode: 'duel', category: 'bayrak' });
  const s = await start;
  assert.ok(s.players.some((p) => p.isBot));
  const e = await end;
  assert.ok(['win', 'lose', 'draw'].includes(e.outcome));
  a.socket.close();
});

test('XOX bot ile oynanıp biter', async () => {
  const a = await player('Xci');
  const end = autoplay(a);
  a.socket.emit('queue:join', { mode: 'xox', category: 'genel' });
  const e = await end;
  assert.ok(['win', 'lose', 'draw'].includes(e.outcome));
  assert.equal(e.me.lives.lives, cfg.MAX_LIVES - 1);
  a.socket.close();
});

test('solo test kuyruksuz başlar, puan yarı ağırlıkla eklenir', async () => {
  const a = await player('Solo');
  const end = autoplay(a);
  a.socket.emit('queue:join', { mode: 'solo', category: 'baharat' });
  const e = await end;
  assert.equal(e.outcome, 'done');
  assert.equal(e.pointsEarned, Math.round(e.scores[0] * cfg.SOLO_MULTIPLIER));
  a.socket.close();
});

test('can bitince oynanamaz, reklamla +1 can gelir', async () => {
  const a = await player('Reklamcı');
  for (let i = 0; i < cfg.MAX_LIVES; i++) {
    const end = autoplay(a);
    a.socket.emit('queue:join', { mode: 'solo', category: 'genel' });
    await end;
    a.socket.removeAllListeners('duel:question');
  }
  const err = new Promise((r) => a.socket.once('app:error', r));
  a.socket.emit('queue:join', { mode: 'solo', category: 'genel' });
  assert.equal((await err).code, 'NO_LIVES');

  const s = await api('/api/ads/start', {}, a.token);
  assert.equal(s.status, 200);
  const early = await api('/api/ads/complete', { sessionId: s.data.sessionId }, a.token);
  assert.equal(early.status, 400, 'erken tamamlama reddedilmeli');

  const s2 = await api('/api/ads/start', {}, a.token);
  await new Promise((r) => setTimeout(r, cfg.AD_MIN_WATCH_MS + 50));
  const ok = await api('/api/ads/complete', { sessionId: s2.data.sessionId }, a.token);
  assert.equal(ok.status, 200);
  assert.equal(ok.data.me.lives.lives, 1);
  const reuse = await api('/api/ads/complete', { sessionId: s2.data.sessionId }, a.token);
  assert.equal(reuse.status, 400, 'aynı oturum ikinci kez kullanılamaz');
  a.socket.close();
});

test('oyundan çıkan kaybeder, rakip kazanır', async () => {
  const a = await player('Kaçan');
  const b = await player('Kalan');
  const startA = new Promise((r) => a.socket.once('match:start', r));
  const endA = new Promise((r) => a.socket.once('match:end', r));
  const endB = new Promise((r) => b.socket.once('match:end', r));
  a.socket.emit('queue:join', { mode: 'duel', category: 'araba' });
  b.socket.emit('queue:join', { mode: 'duel', category: 'araba' });
  await startA;
  a.socket.emit('game:leave');
  const [ea, eb] = await Promise.all([endA, endB]);
  assert.equal(ea.outcome, 'lose');
  assert.equal(eb.outcome, 'win');
  assert.equal(ea.pointsEarned, 0);
  const lb = await api('/api/leaderboard');
  assert.ok(lb.data.top.length >= 1);
  a.socket.close(); b.socket.close();
});
