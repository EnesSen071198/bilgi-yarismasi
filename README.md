# Bilgi Yarışması

Kategorili sorularla yarışılan, süreli, puanlı, seri/kombo sistemli bilgi yarışması.

| Klasör | İçerik |
|---|---|
| `server/` | Online sürüm: Node + Express + Socket.IO, gerçek eşleşme, bot yedeği, can ve reklam altyapısı (`npm start`, `npm test`) |
| `web-demo/` | Sunucusuz tek sayfa sürümün kaynağı (6 mod, botlu). `node web-demo/build.js` → `mobile/www/index.html` |
| `mobile/` | Capacitor Android projesi |

## APK

`main`'e her push'ta GitHub Actions APK derler. Actions → son çalıştırma → **bilgi-yarismasi-apk** dosyasını indir.
