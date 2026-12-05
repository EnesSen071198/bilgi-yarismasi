# Bilgi Yarışması – Android (Capacitor)

Tıklanabilir sürüm (`www/index.html`) Capacitor ile Android uygulamasına sarılır.

## APK almanın iki yolu

**A) GitHub Actions (önerilen, bilgisayara kurulum yok):** Bu klasörü bir GitHub reposuna yükle. Her push'ta `.github/workflows/apk.yml` çalışır; Actions sekmesindeki çalıştırmanın altındaki `bilgi-yarismasi-apk` dosyasını indir.

**B) Kendi bilgisayarında:** Node 20+, JDK 21 ve Android Studio kurulu olsun.
```bash
npm install
npx cap sync android
cd android && ./gradlew assembleDebug
# çıktı: android/app/build/outputs/apk/debug/app-debug.apk
```

Oyunu güncellemek için `www/index.html` dosyasını değiştir, sonra `npx cap sync android`.
