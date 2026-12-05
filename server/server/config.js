const path = require('path');

const config = {
  PORT: 3000,
  DB_FILE: process.env.DB_FILE || path.join(__dirname, '..', 'data', 'db.json'),

  // Can sistemi
  MAX_LIVES: 5,
  LIFE_REGEN_MS: 30 * 60 * 1000, // 30 dk'da 1 can
  AD_DAILY_LIMIT: 10, // günde en fazla 10 reklamla can
  AD_MIN_WATCH_MS: 5000, // demo reklam süresi

  // Eşleşme
  MATCH_TIMEOUT_MS: 12000, // sonra bot devreye girer
  BOT_ACCURACY: 0.65,

  // Düello / Solo
  DUEL_QUESTIONS: 7,
  QUESTION_TIME_MS: 15000,
  START_DELAY_MS: 1500, // maç başlamadan önceki "hazırlan" süresi
  REVEAL_PAUSE_MS: 2500,
  POINTS_BASE: 100, // doğru cevap
  POINTS_PER_SEC: 10, // kalan her saniye için bonus
  WIN_BONUS: 100,
  SOLO_MULTIPLIER: 0.5, // solo puanı sıralamaya yarı ağırlıkla yansır

  // XOX
  XOX_PICK_TIME_MS: 12000,
  XOX_QUESTION_TIME_MS: 12000,
  XOX_MAX_TURNS: 24,
  XOX_TURN_PAUSE_MS: 1800,
  XOX_CELL_POINTS: 30,
  XOX_WIN_POINTS: 300,
  XOX_DRAW_POINTS: 100,
};

// Sayısal ayarlar ortam değişkeniyle ezilebilir (örn. QUESTION_TIME_MS=8000 npm start).
for (const [k, v] of Object.entries(config)) {
  if (typeof v === 'number' && process.env[k] && !Number.isNaN(Number(process.env[k]))) config[k] = Number(process.env[k]);
}

module.exports = config;
