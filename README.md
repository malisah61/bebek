# Ninni

Bebek uykusu, gelişim ve büyüme takibi. Güvenli bağlanmayı koruyan, ağlatmaya dayanmayan uyku planı.

## iPhone (App Store gerekmez)
1. Safari'de https://malisah61.github.io/bebek/ adresini aç.
2. Paylaş → **Ana Ekrana Ekle**.
3. Uygulamayı ana ekrandaki simgeden aç ve bebeği orada kaydet. İnternetsiz çalışır.

## Android
[Son APK'yı indir](https://github.com/malisah61/bebek/releases/latest/download/ninni.apk), aç, istenirse "bu kaynaktan yükle" iznini ver.

## Bilmen gerekenler
- Kayıtlar yalnızca telefonda durur; bu repoda bebek bilgisi yoktur. Ayarlar → Yedek ile dosya al. Aynı dosya iki telefonu birleştirir.
- Tıbbi tanı ya da tedavi aracı değildir. Kaynaklar uygulamada: Rehber → Kaynaklar.

## Geliştirme
- `www/` uygulamanın tamamı (iPhone ve Android ortak). `data.js` içerik, `app.js` mantık.
- `android/` www'yi saran küçük Android kabuğu.
- `main`e her gönderimde GitHub Actions siteyi (`gh-pages`) ve APK'yı yayınlar.
- `android/kisisel.keystore` kişisel kurulum içindir ve herkese açıktır; Google Play'e bununla yükleme.
