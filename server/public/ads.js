/**
 * İstemci tarafı ödüllü reklam köprüsü.
 * Şu an demo kaplama gösterir. Gerçek SDK'ya geçişte yalnızca `showRewardedAd`
 * içini değiştirmek yeterli (örn. Capacitor AdMob: AdMob.showRewardVideoAd()).
 * Sunucu ödülü yine /api/ads/complete üzerinden doğrular.
 */
window.Ads = {
  /** @returns {Promise<boolean>} reklam sonuna kadar izlendi mi */
  showRewardedAd(minWatchMs) {
    return new Promise((resolve) => {
      const overlay = document.getElementById('ad-overlay');
      const cd = document.getElementById('ad-countdown');
      const cancel = document.getElementById('ad-cancel');
      let left = Math.ceil(minWatchMs / 1000);
      cd.textContent = left;
      overlay.classList.remove('hidden');
      const done = (ok) => {
        clearInterval(iv);
        overlay.classList.add('hidden');
        cancel.onclick = null;
        resolve(ok);
      };
      const iv = setInterval(() => {
        left -= 1;
        cd.textContent = Math.max(left, 0);
        if (left <= 0) done(true);
      }, 1000);
      cancel.onclick = () => done(false);
    });
  },
};
