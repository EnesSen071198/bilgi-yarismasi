/**
 * Ödüllü reklam (rewarded ad) altyapısı.
 *
 * Akış:
 *   1) İstemci POST /api/ads/start  -> sunucu bir reklam oturumu (sessionId) açar
 *   2) İstemci reklamı gösterir (şimdilik demo kaplama, ileride AdMob / IMA / Unity Ads)
 *   3) İstemci POST /api/ads/complete {sessionId, proof}
 *      -> provider.verify() doğrular -> günlük limit kontrolü -> +1 can
 *
 * Gerçek sağlayıcıya geçerken yalnızca RewardedAdProvider'dan türeyen yeni bir sınıf
 * yazıp `provider` değişkenini değiştirmek yeterli. Örn. AdMob'da "Server-Side
 * Verification (SSV)" callback'i imzayı doğrular; verify() bu kaydı kontrol eder.
 */
const crypto = require('crypto');
const cfg = require('./config');
const lives = require('./lives');

class RewardedAdProvider {
  /** @returns {Promise<{sessionId: string, minWatchMs: number}>} */
  async createSession(_user) { throw new Error('not implemented'); }
  /** @returns {Promise<boolean>} reklam gerçekten izlendi mi? */
  async verify(_user, _sessionId, _proof) { throw new Error('not implemented'); }
}

/** Demo sağlayıcı: reklamın en az AD_MIN_WATCH_MS süre "izlendiğini" kontrol eder. */
class StubAdProvider extends RewardedAdProvider {
  constructor() {
    super();
    this.sessions = new Map();
  }
  async createSession(user) {
    const sessionId = crypto.randomUUID();
    this.sessions.set(sessionId, { userId: user.id, startedAt: Date.now() });
    setTimeout(() => this.sessions.delete(sessionId), 10 * 60 * 1000).unref();
    return { sessionId, minWatchMs: cfg.AD_MIN_WATCH_MS };
  }
  async verify(user, sessionId) {
    const s = this.sessions.get(sessionId);
    if (!s || s.userId !== user.id) return false;
    this.sessions.delete(sessionId); // tek kullanımlık
    return Date.now() - s.startedAt >= cfg.AD_MIN_WATCH_MS - 250;
  }
}

let provider = new StubAdProvider();
const setProvider = (p) => { provider = p; };

const today = () => new Date().toISOString().slice(0, 10);

function adsLeftToday(user) {
  if (user.ads.day !== today()) user.ads = { day: today(), count: 0 };
  return cfg.AD_DAILY_LIMIT - user.ads.count;
}

async function start(user) {
  if (lives.status(user).lives >= cfg.MAX_LIVES) return { error: 'Canın zaten dolu.' };
  if (adsLeftToday(user) <= 0) return { error: 'Bugünlük reklam hakkın doldu.' };
  return provider.createSession(user);
}

async function complete(user, sessionId, proof) {
  if (!(await provider.verify(user, sessionId, proof))) return { error: 'Reklam doğrulanamadı.' };
  if (adsLeftToday(user) <= 0) return { error: 'Bugünlük reklam hakkın doldu.' };
  user.ads.count += 1;
  lives.grant(user, 1);
  return { ok: true, adsLeft: adsLeftToday(user) };
}

module.exports = { RewardedAdProvider, StubAdProvider, setProvider, start, complete, adsLeftToday };
