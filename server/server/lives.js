/** Can sistemi: her maç 1 can harcar, zamanla yenilenir, reklamla kazanılabilir. */
const cfg = require('./config');

function sync(user, now = Date.now()) {
  if (user.lives >= cfg.MAX_LIVES) {
    user.livesUpdatedAt = now;
    return user;
  }
  const gained = Math.floor((now - user.livesUpdatedAt) / cfg.LIFE_REGEN_MS);
  if (gained > 0) {
    user.lives = Math.min(cfg.MAX_LIVES, user.lives + gained);
    user.livesUpdatedAt = user.lives >= cfg.MAX_LIVES ? now : user.livesUpdatedAt + gained * cfg.LIFE_REGEN_MS;
  }
  return user;
}

function status(user, now = Date.now()) {
  sync(user, now);
  const full = user.lives >= cfg.MAX_LIVES;
  return {
    lives: user.lives,
    max: cfg.MAX_LIVES,
    nextLifeInMs: full ? null : cfg.LIFE_REGEN_MS - (now - user.livesUpdatedAt),
  };
}

function canPlay(user) {
  return sync(user).lives > 0;
}

function spend(user, now = Date.now()) {
  sync(user, now);
  if (user.lives <= 0) return false;
  if (user.lives >= cfg.MAX_LIVES) user.livesUpdatedAt = now; // yenilenme sayacı şimdi başlar
  user.lives -= 1;
  return true;
}

function grant(user, n = 1, now = Date.now()) {
  sync(user, now);
  user.lives = Math.min(cfg.MAX_LIVES, user.lives + n);
  if (user.lives >= cfg.MAX_LIVES) user.livesUpdatedAt = now;
}

module.exports = { sync, status, canPlay, spend, grant };
