/**
 * Eşleşme (matchmaking) + aktif oyun takibi.
 * - Aynı mod+kategori kuyruğunda bekleyen biri varsa anında eşleşir.
 * - MATCH_TIMEOUT_MS içinde rakip çıkmazsa bot rakip atanır (kullanıcıya bot olduğu gösterilir).
 * - Solo modda kuyruk yoktur.
 * - Her maç başlangıcında insan oyunculardan 1 can düşülür.
 */
const crypto = require('crypto');
const cfg = require('./config');
const store = require('./store');
const lives = require('./lives');
const ads = require('./ads');
const categories = require('./categories');
const { createBot } = require('./bot');
const DuelGame = require('./games/duel');
const XoxGame = require('./games/xox');

const MODES = {
  duel: { name: 'Düello', Game: DuelGame, online: true },
  xox: { name: 'XOX', Game: XoxGame, online: true },
  solo: { name: 'Solo Test', Game: DuelGame, online: false },
};

const queues = new Map(); // "mode:category" -> entry[]
const active = new Map(); // userId -> { entry } | { game, idx }

function publicMe(user) {
  return {
    id: user.id,
    name: user.name,
    score: user.score,
    games: user.games,
    wins: user.wins,
    rank: store.rankOf(user.id),
    lives: lives.status(user),
    adsLeft: ads.adsLeftToday(user),
  };
}

function removeFromQueue(entry) {
  clearTimeout(entry.timer);
  const q = queues.get(entry.key);
  if (q) {
    const i = q.indexOf(entry);
    if (i !== -1) q.splice(i, 1);
  }
  if (active.get(entry.user.id)?.entry === entry) active.delete(entry.user.id);
}

function joinQueue(user, socket, { mode, category } = {}) {
  const m = MODES[mode];
  const cat = categories.get(category);
  if (!m || !cat) return socket.emit('app:error', { message: 'Geçersiz mod veya kategori.' });
  if (active.has(user.id)) return socket.emit('app:error', { message: 'Zaten bir oyundasın ya da sıradasın.' });
  if (!lives.canPlay(user)) return socket.emit('app:error', { message: 'Canın kalmadı. Reklam izleyerek can kazanabilirsin.', code: 'NO_LIVES' });

  const entry = { user, socket, mode, category, key: `${mode}:${category}` };
  if (!m.online) return startGame([entry], mode, cat);

  const q = queues.get(entry.key) || [];
  queues.set(entry.key, q);
  const opponent = q.find((e) => e.user.id !== user.id);
  if (opponent) {
    removeFromQueue(opponent);
    return startGame(Math.random() < 0.5 ? [opponent, entry] : [entry, opponent], mode, cat);
  }

  entry.timer = setTimeout(() => {
    removeFromQueue(entry);
    startGame([entry, null], mode, cat); // null -> bot
  }, cfg.MATCH_TIMEOUT_MS);
  q.push(entry);
  active.set(user.id, { entry });
  socket.emit('queue:waiting', { mode, category, timeoutMs: cfg.MATCH_TIMEOUT_MS });
}

function leaveQueue(user) {
  const a = active.get(user.id);
  if (a?.entry) {
    removeFromQueue(a.entry);
    a.entry.socket.emit('queue:left');
  }
}

function startGame(entries, mode, cat) {
  // Can düş; yetmeyen olursa onu çıkar, diğerine bot ver.
  const ready = [];
  for (const e of entries) {
    if (!e) continue;
    if (lives.spend(e.user)) ready.push(e);
    else e.socket.emit('app:error', { message: 'Canın kalmadı.', code: 'NO_LIVES' });
  }
  if (!ready.length) return;
  store.save();

  const players = entries
    .filter((e) => e === null || ready.includes(e))
    .map((e) => (e ? { userId: e.user.id, name: e.user.name, isBot: false, socket: e.socket } : null));
  if (MODES[mode].online && players.length < 2) players.push(null);
  const filled = players.map((p) => {
    if (p) return p;
    const bot = createBot();
    return { name: bot.name, isBot: true, bot };
  });

  const game = new MODES[mode].Game({ id: crypto.randomUUID(), mode, category: cat, players: filled, onEnd });
  filled.forEach((p, idx) => {
    if (p.userId) {
      active.set(p.userId, { game, idx });
      p.socket.emit('me:update', publicMe(store.getUser(p.userId)));
    }
  });
  game.start();
}

function onEnd(game, result) {
  game.players.forEach((p, i) => {
    if (!p.userId) return;
    const user = store.getUser(p.userId);
    user.score += result.points[i];
    user.games += 1;
    if (result.winner === i) user.wins += 1;
    if (active.get(user.id)?.game === game) active.delete(user.id);
    const outcome = game.players.length === 1 ? 'done' : result.winner === null ? 'draw' : result.winner === i ? 'win' : 'lose';
    p.socket.emit('match:end', {
      outcome,
      reason: result.reason,
      scores: result.scores,
      pointsEarned: result.points[i],
      winLine: result.winLine || null,
      stats: result.stats || null,
      me: publicMe(user),
    });
  });
  store.save();
}

function action(user, type, data) {
  const a = active.get(user.id);
  if (a?.game) a.game.handle(a.idx, type, data);
}

function leaveGame(user) {
  const a = active.get(user.id);
  if (a?.entry) return removeFromQueue(a.entry);
  if (a?.game) a.game.forfeit(a.idx);
}

/** Aynı kullanıcının bağlantısı koptuğunda. */
function disconnect(user, socket) {
  const a = active.get(user.id);
  if (!a) return;
  if (a.entry && a.entry.socket === socket) removeFromQueue(a.entry);
  else if (a.game && a.game.players[a.idx].socket === socket) a.game.forfeit(a.idx);
}

module.exports = { joinQueue, leaveQueue, action, leaveGame, disconnect, publicMe, MODES };
