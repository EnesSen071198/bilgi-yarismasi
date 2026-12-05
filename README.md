# Bilgi Yarışması

Kategorili sorularla yarışılan, süreli, puanlı, seri/kombo sistemli bilgi yarışması.

| Klasör | İçerik |
|---|---|
| `server/` | Online sürüm: Node + Express + Socket.IO, gerçek eşleşme, bot yedeği, can ve reklam altyapısı (`npm start`, `npm test`) |
| `web-demo/` | Sunucusuz tek sayfa sürümün kaynağı (6 mod, botlu). `node web-demo/build.js` → `mobile/www/index.html` |
| `mobile/` | Capacitor Android projesi |

## APK

`main`'e her push'ta GitHub Actions APK derler. Actions → son çalıştırma → **bilgi-yarismasi-apk** dosyasını indir.

## Online sunucu (Render, ücretsiz)

1. render.com'a GitHub ile giriş yap → **New → Blueprint** → bu repoyu seç → **Apply**. `render.yaml` her şeyi kurar.
2. Adres `https://bilgi-yarismasi.onrender.com` olur (isim doluysa farklı olabilir). Farklıysa repo Settings → Variables → Actions'a `SERVER_URL` ekleyip APK'yı yeniden derle.
3. Tarayıcıdan da aynı adresten oynanır.

Ücretsiz planda sunucu 15 dk boş kalınca uyur; ilk bağlantı ~1 dk sürebilir. Veriler (online sıralama) sunucu yeniden başlayınca sıfırlanır; kalıcılık için veritabanı eklenmeli.
