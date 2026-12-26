# Popeye Tank

JawkGames/popeyetank, ana dal main. Güncel sürüm v0.06. Her değişiklikte js/config.js içindeki C.surum değerini artır ve NOTLAR.md sürüm geçmişini güncelle. Arayüz ve Android versionName aynı değeri okur.

## Yapı

- index.html ve css/game.css, 1280 × 720 görünümü ve çoklu dokunma arayüzünü taşır. js/main.js Phaser 4 sahnesini ve ekran geçişlerini yönetir. Phaser yerel lib klasöründedir.
- js/game.js sabit zaman adımını ve nesne havuzlarını yönetir. Tanklar aynı hareket ve atış kodunu paylaşır. Türler, dalgalar ve denge değerleri js/config.js içindedir.
- js/levels.js içindeki her plan, 10 satır deseninden oluşur. Dokuz hücre, merkez tekrarlanmadan aynalanır. Doğuş satırı ve son iki savunma satırı ortak eklenir. js/tiles.js çarpışma, dört bitli tuğla maskesi ve üs duvarlarından sorumludur.
- js/render.js zemini değişince yeniden çizer, sazları tankların üzerinde gösterir. js/sprites.js manifest ve atlası yönetir. PNG sözleşmesi assets/sprites/README.md içindedir. Oyuncu ve düşman tankları kullanıcının verdiği ekipli tank sayfasından gelir (Popeye, dalgıç, viking, makinist). Ekipsiz tank kullanılmaz.
- js/lang/index.js dil listesidir. Metinler dil kodu dosyalarındadır. js/save.js rekor, dil ve ses ayarlarını popeyetank.v1 anahtarında saklar. Ses kaynakları ATTRIBUTIONS.md içindedir.
- Tarayıcı tam ekranı js/input.js, uygulama tespiti js/platform.js, reklamlar js/ads.js içindedir. Tarayıcıda devam hakkı ücretsizdir.
- Reklamlı ödüller (v0.06): oyun içi destekler tek tablo `BOOSTS` (config.js) + `game.boost()`; ödüllü reklam akışı main.js `reward(fn, msg, tür)`. Yeni destek = BOOSTS satırı + boost() case + dil anahtarı `b_<id>` (en ve tr zorunlu, eksik dil İngilizceden düşer). Ayrıntı NOTLAR.md.
- Android paketi com.jawk.popeyetank. scripts/hazirla.js Capacitor projesini hazırlar. AD_CONFIG dört üretim kimliğini içerir. Kimlikler girilmeden Android hazırlığı durur. .github/workflows/derle.yml elle, mobil dalı veya mobil-* etiketi ile çalışır. main gönderimi paket üretmez.
- Sözdizimi denetimi için `find js lib scripts tools -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 node --check` kullanılır.

## Görseller ve reklamlar

`npm ci` sonrasında `npm run sprites`, `tools/sprites.mjs` aracını çalıştırır. Araç `assets/src/` içindeki items.png, tanks.png ve hero.png dosyalarını layout.json ayarlarıyla keser. Çıktılar `assets/sprites/` altına yazılır. Kaynak sayfalar Android paketine girmez.

Tanklar (v0.05): `python3 tools/crew_tanks.py`, `assets/src/crew-tanks.png` (4 × 4; satırlar Popeye, dalgıç, viking, makinist; sütunlar yukarı, sağ, aşağı, sol) sayfasının düz arka planını keser ve `player.png` (4 × 4) ile `enemies.png` (4 × 24: dalgıç, makinist, viking, sonra aynı sırayla kızıl-altın boss sürümleri) yazar. tools/sprites.mjs çalıştırılırsa player.png ve enemies.png dosyalarını eski tanks.png sayfasından yeniden yazar; ondan sonra crew_tanks.py tekrar çalıştırılmalı. Tank türleri js/config.js `tanks` dizisinde (1-3 normal, 4-6 boss; `boss`, `scale`, `twin` alanları). Boss sıklığı C.bossEvery. Oyuncu görseli yüklenemezse kodla çizilen baş (js/cizim/popeye.js) yedek olarak kapağa konur.

Can göstergesi hero.png portresinden üretilen lives.png dosyasını kullanır.

AdMob kimlikleri için tek yapılandırma kaynağı js/config.js içindeki AD_CONFIG nesnesidir. appId Android manifestine aktarılır. js/ads.js interstitialId, rewardedId ve rewardedInterstitialId alanlarını kullanır. Kimlikler değişirse NOTLAR.md tablosunu güncelle.

- Google Play'e otomatik yükleme (2026-12-26, tüm JawkGames oyunlarında aynı adım): Android iş akışının sonunda imzalı AAB, anahtarsız Google girişiyle (Workload Identity: Google Cloud jawk-play, hizmet hesabı github-play) Play'e üretim kanalına TASLAK yüklenir; incelemeye gönderme Play Console'dan elle. Paket adı AAB'den okunur. Depo gizliyse UPLOAD_KEYSTORE_BASE64 + UPLOAD_KEY_PASSWORD depo secret'ı olmalı (ücretsiz planda org secret gizli depoya ulaşmaz).
