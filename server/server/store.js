/**
 * Basit JSON dosya deposu (MVP). Üretimde PostgreSQL/Redis ile değiştirilmeli;
 * dışarıya açılan fonksiyonlar aynı kalırsa geri kalan kod etkilenmez.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cfg = require('./config');

let db = { users: {} };
const byToken = new Map();
let saveTimer = null;

function load() {
  try {
    db = JSON.parse(fs.readFileSync(cfg.DB_FILE, 'utf8'));
  } catch {
    db = { users: {} };
  }
  byToken.clear();
  for (const u of Object.values(db.users)) byToken.set(u.token, u.id);
}

function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 300);
}

function flush() {
  clearTimeout(saveTimer);
  fs.mkdirSync(path.dirname(cfg.DB_FILE), { recursive: true });
  const tmp = cfg.DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, cfg.DB_FILE);
}

function createUser(name) {
  const now = Date.now();
  const user = {
    id: crypto.randomUUID(),
    token: crypto.randomBytes(24).toString('hex'),
    name,
    lives: cfg.MAX_LIVES,
    livesUpdatedAt: now,
    score: 0,
    games: 0,
    wins: 0,
    ads: { day: '', count: 0 },
    createdAt: now,
  };
  db.users[user.id] = user;
  byToken.set(user.token, user.id);
  save();
  return user;
}

const getUser = (id) => db.users[id] || null;
const getUserByToken = (token) => (token && byToken.has(token) ? db.users[byToken.get(token)] : null);

function leaderboard(limit = 20) {
  return Object.values(db.users)
    .filter((u) => u.games > 0)
    .sort((a, b) => b.score - a.score || b.wins - a.wins)
    .slice(0, limit)
    .map((u, i) => ({ rank: i + 1, id: u.id, name: u.name, score: u.score, wins: u.wins, games: u.games }));
}

function rankOf(userId) {
  const sorted = Object.values(db.users).filter((u) => u.games > 0).sort((a, b) => b.score - a.score || b.wins - a.wins);
  const i = sorted.findIndex((u) => u.id === userId);
  return i === -1 ? null : i + 1;
}

load();
module.exports = { createUser, getUser, getUserByToken, leaderboard, rankOf, save, flush, load };
