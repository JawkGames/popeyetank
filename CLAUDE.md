# Popeye Tank

JawkGames/popeyetank, ana dal main. Güncel sürüm v0.12. Her değişiklikte js/config.js içindeki C.surum değerini artır ve NOTLAR.md sürüm geçmişini güncelle. Arayüz ve Android versionName aynı değeri okur.

## Yapı

- index.html ve css/game.css, 1280 × 720 görünümü ve çoklu dokunma arayüzünü taşır. js/main.js Phaser 4 sahnesini ve ekran geçişlerini yönetir. Phaser yerel lib klasöründedir.
- js/game.js sabit zaman adımını ve nesne havuzlarını yönetir. Tanklar aynı hareket ve atış kodunu paylaşır. Türler, dalgalar ve denge değerleri js/config.js içindedir.
- js/levels.js içindeki her plan, 10 satır deseninden oluşur. Dokuz hücre, merkez tekrarlanmadan aynalanır. Doğuş satırı ve son iki savunma satırı ortak eklenir. js/tiles.js çarpışma, dört bitli tuğla maskesi ve üs duvarlarından sorumludur.
- js/render.js zemini değişince yeniden çizer, sazları tankların üzerinde gösterir. js/sprites.js manifest ve atlası yönetir. Yeni bitmap atlas sözleşmesi js/sprites.js içindedir. Hasar katmanları ve 3 boss fazı ayrı üretilmiş görsellerdir.
- js/lang/index.js dil listesidir. Metinler dil kodu dosyalarındadır. js/save.js rekor, dil ve ses ayarlarını popeyetank.v1 anahtarında saklar. Ses kaynakları ATTRIBUTIONS.md içindedir.
- Tarayıcı tam ekranı js/input.js, uygulama tespiti js/platform.js, reklamlar js/ads.js içindedir. Tarayıcıda devam hakkı ücretsizdir.
- Reklamlı ödüller (v0.06): oyun içi destekler tek tablo `BOOSTS` (config.js) + `game.boost()`; ödüllü reklam akışı main.js `reward(fn, msg, tür)`. Yeni destek = BOOSTS satırı + boost() case + dil anahtarı `b_<id>` (en ve tr zorunlu, eksik dil İngilizceden düşer). Ayrıntı NOTLAR.md.
- Android paketi com.jawk.popeyetank. scripts/hazirla.js Capacitor projesini hazırlar. AD_CONFIG dört üretim kimliğini içerir. Kimlikler girilmeden Android hazırlığı durur. .github/workflows/derle.yml elle, mobil dalı veya mobil-* etiketi ile çalışır. main gönderimi paket üretmez.
- Sözdizimi denetimi için `find js lib scripts tools -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 node --check` kullanılır.

## Görseller ve reklamlar

v0.12 çalışma zamanı görsellerinin tamamı `assets/art/` altındaki ImageGen WebP bitmap atlaslarından gelir. `js/sprites.js` ve `js/render.js` yalnız görselleri kompoze eder; kodla çizilen tank/ikon/efekt veya yedek görsel kullanılmaz. Eski kaynaklar tarihçe için saklanır ve mobil pakete alınmaz. tools/pack_directional.py tank sayfalarını dört ayrı yönde (yukarı, sağ, aşağı, sol) 384–512 px hücrelere ayırır. Tank render sırasında döndürülmez; eski ikon sayfaları için tools/pack_v010.py tarihçe olarak kalır. Yeni özellik ikonları da toplu sayfalarda gerçek alfa ile üretilmelidir.

11 destek iki reklam türüyle çalışır: ödüllü geçiş bölüm sonuna veya can kaybına dek, normal ödüllü yeni bölümlere taşınır ve can kaybında sıfırlanır (rütbe ilk darbede azalır; kalkan/donma istisnaları NOTLAR.md içinde). SDK ödül ve kapanış olayı şarttır, web sadece test gösterimidir. AAB oluşturma kullanıcı talebine bağlıdır; AAB aşamasında 16 dilde yeni metinleri tamamla.

AdMob kimlikleri için tek yapılandırma kaynağı js/config.js içindeki AD_CONFIG nesnesidir. appId Android manifestine aktarılır. js/ads.js interstitialId, rewardedId ve rewardedInterstitialId alanlarını kullanır. Kimlikler değişirse NOTLAR.md tablosunu güncelle.

- Google Play'e otomatik yükleme (2026-12-26, tüm JawkGames oyunlarında aynı adım): Android iş akışının sonunda imzalı AAB, anahtarsız Google girişiyle (Workload Identity: Google Cloud jawk-play, hizmet hesabı github-play) Play'e üretim kanalına TASLAK yüklenir; incelemeye gönderme Play Console'dan elle. Paket adı AAB'den okunur. Depo gizliyse UPLOAD_KEYSTORE_BASE64 + UPLOAD_KEY_PASSWORD depo secret'ı olmalı (ücretsiz planda org secret gizli depoya ulaşmaz).
