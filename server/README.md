# Bilgi Yarışması (MVP)

Kategorili sorularla 1v1 online yarışılan, süreli, puanlı ve sıralamalı bilgi yarışması.

**Stack:** Node.js + Express + Socket.IO (sunucu), framework'süz HTML/CSS/JS (istemci). Derleme adımı yok.

## Çalıştırma

```bash
npm install
npm start          # http://localhost:3000
npm test           # uçtan uca akış testleri (7 test)
```

Aynı bilgisayarda iki farklı tarayıcı (veya bir normal + bir gizli pencere) açıp aynı mod + kategoriye girersen birbirinizle eşleşirsiniz.

## Oyun modları

| Mod | Nasıl oynanır | Puan |
|---|---|---|
| **Düello** | 7 soru, ikisi aynı anda cevaplar, 15 sn/soru | Doğru: 100 + kalan sn × 10, kazanana +100 |
| **XOX** | Kare seç → soruyu bil → kare senin. Yanlışsa kare boş kalır, sıra geçer | Kare başı 30, galibiyet +300, beraberlik +100 |
| **Solo Test** | Tek başına 7 soru, kuyruk yok | Düello puanının %50'si |

**Kategoriler:** Genel Kültür, Plaka Kodları, Araba Markaları, Baharat Çeşitleri, Ülke Bayrakları, Karışık.

## Eşleşme bulunamazsa

1. Oyuncu aynı `mod:kategori` kuyruğuna girer, bekleyen varsa anında eşleşir.
2. 12 sn içinde rakip çıkmazsa **bot rakip** atanır (adında 🤖 var, kullanıcıya açıkça gösterilir).
3. Bot %65 doğrulukla, rastgele gecikmeyle cevaplar; XOX'ta kazan > engelle > merkez > köşe stratejisi izler.
4. Solo Test her zaman kuyruksuz bir alternatiftir.

## Can sistemi ve reklam altyapısı

- En fazla **5 can**, her maç başında **1 can** düşer (eşleşme olunca, kuyrukta vazgeçersen düşmez).
- **30 dk'da 1 can** yenilenir (sunucu tarafında hesaplanır, istemciye güvenilmez).
- **Ödüllü reklam:** `POST /api/ads/start` → reklam gösterilir → `POST /api/ads/complete` → sunucu doğrular → +1 can. Günlük limit 10.
- Şu an `StubAdProvider` (5 sn demo kaplama) çalışıyor. Gerçek sağlayıcıya geçiş:
  - Sunucu: `server/ads.js` içinde `RewardedAdProvider`'dan türeyen sınıf yaz (örn. AdMob SSV callback'ini doğrulayan), `setProvider()` ile tak.
  - İstemci: `public/ads.js` içindeki `showRewardedAd()` gövdesini gerçek SDK çağrısıyla değiştir.

Tüm süreler/puanlar `server/config.js` içinde; ortam değişkeniyle ezilebilir (örn. `MATCH_TIMEOUT_MS=8000 npm start`).

## Yeni kategori eklemek

`server/categories/` içine bir dosya koy, otomatik yüklenir:

```js
const { makeQuestion, uniqueQuestions } = require('./_util');
module.exports = {
  id: 'futbol', name: 'Futbol', icon: '⚽', description: 'Kulüpler ve efsaneler.',
  generate(count) {
    return uniqueQuestions(count, () => makeQuestion({
      text: 'Soru?', correct: 'Doğru', distractors: ['Y1', 'Y2', 'Y3'],
      // image: '/img/...'  (opsiyonel)
    }));
  },
};
```

Seçenekler `{ text, img }` olabilir (bayrak sorularında olduğu gibi görsel şık).

## Proje yapısı

```
server/
  index.js        REST API + Socket.IO bağlantıları
  lobby.js        eşleşme kuyruğu, bot yedeği, maç sonu puan/sıralama
  games/          base.js, duel.js (Düello + Solo), xox.js
  bot.js          bot rakip davranışı
  lives.js        can harcama / yenilenme
  ads.js          ödüllü reklam arayüzü + demo sağlayıcı
  store.js        JSON dosya deposu (data/db.json)
  categories/     her kategori bir dosya
public/           index.html, style.css, app.js, ads.js
test/             uçtan uca testler
```

## Bilinçli MVP kısıtları / sonraki adımlar

- **Kimlik:** Misafir girişi (takma ad + tarayıcıda token). Sonra: Google/Apple girişi.
- **Veritabanı:** JSON dosya. Çok kullanıcıda PostgreSQL + Redis (kuyruk/oturum) önerilir; `store.js` arayüzü korunursa diğer kod değişmez.
- **Bağlantı kopması:** Maç ortasında kopan oyuncu hükmen yenilir; yeniden bağlanma yok.
- **Ölçekleme:** Tek sunucu süreci. Birden fazla süreç için Socket.IO Redis adapter + ortak kuyruk gerekir.
- **Mobil:** Aynı istemci Capacitor ile Android/iOS'a sarılabilir; AdMob o aşamada eklenir.
- **Araba markaları:** Logolar tescilli olduğu için kullanılmadı, sorular metin tabanlı (model → marka, marka → ülke).
- **Bayraklar:** [flag-icons](https://github.com/lipis/flag-icons) paketi (MIT lisanslı) kullanılıyor.
- Sıralama şimdilik tüm zamanlar; haftalık/sezonluk sıralama eklenebilir.
