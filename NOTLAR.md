# Popeye Tank · v0.04

17 × 13 kare, 60 Hz mantık. 32 tasarlanmış harita ve 33. bölümden itibaren sonsuz üretim. Her bölüm 20 düşman. Aynı anda en çok 4 düşman. Girişler üst sırada 0, 8 ve 16 numaralı sütunlardır. Doğuş aralığı 2,2 saniyeden bölüm başına 0,045 düşer, 1,1 saniyede sabitlenir.

|Tank|Can|Kare/sn|Mermi kare/sn|Puan|
|---|---:|---:|---:|---:|
|Denizci|3 hak|3,65|8 → 13|—|
|İri korsan|1|1,42|4,7|100|
|Hızlı|1|2,45|5,5|200|
|Zırhlı|4|1,14|5,4|300|
|Güçlü|1|1,68|8|400|

Üs tek düşman isabetinde düşer. Tuğlanın dört parçası ayrı kırılır. Çeliği üçüncü yükseltme ve güçlü korsan deler. Mermiler sudan geçer. Sazlar tankları örter. Buzda 0,44 saniye kayma vardır.

Her dördüncü düşman yanıp söner. Bıraktığı güç 16 saniye kalır ve 500 puan verir.

- Ispanak sırayla hızlı mermi, aynı anda iki mermi ve çelik delme verir. Koruma 4 saniye, kas gösterisi 1,2 saniye. Ölünce yükseltmeler sıfırlanır.
- Çapa ekrandaki rakipleri yok eder. Saat 9 saniye dondurur.
- Kürek 15 saniye çelik siper kurar. Ardından tuğla siper yenilenir.
- Kalkan 10 saniye korur. Can bir hak ekler.
- Yeniden doğma 1,25 saniye, doğuş koruması 3 saniye. Oyun başına bir ödüllü devam, bir can ve onarılmış üs verir.
- Bölüm arası reklam beklemesi 100 saniye, ödül sonrası sessiz aralık 60 saniye.

Yön tuşları veya WASD ile hareket, Boşluk veya J ile ateş, P veya Esc ile duraklatma, O ile tarayıcı tam ekranı. Hoparlör sırası müziksiz, sessiz, tüm sesler açık.

## Görsel üretimi

`npm run sprites` ile çalışan `tools/sprites.mjs`, `assets/src/` içindeki iki 4 × 4 sayfadan 128 × 128 piksellik atlas kareleri üretir. hero.png menü, yükleme kapağı ve lives.png portresinin kaynağıdır. Kesim sınırları layout.json içindedir. Oyuncunun başı dört yönde kodla çizilir.

## AdMob üretim kimlikleri

| AD_CONFIG alanı | Kimlik |
|---|---|
| appId | `ca-app-pub-7983529419004158~6514847856` |
| interstitialId | `ca-app-pub-7983529419004158/8903364164` |
| rewardedId | `ca-app-pub-7983529419004158/8949439502` |
| rewardedInterstitialId | `ca-app-pub-7983529419004158/6744104683` |

## Geçmiş

v0.04 — Oyuncu başı 1,6 kat büyütüldü. Başın kapak hizası ve piponun koyu konturu ayarlandı. Can göstergesinde lives.png korunuyor.

v0.03 — Şeffaf arazi ve tank atlasları, macenta korsan, dönen mermi, geniş kapak ve can portresi eklendi. Palet ışığı dört karede hareket eder. PNG yoksa kod çizimleri kullanılır.

v0.02 — Dört AdMob kimliği, ödüllü geçiş desteği, daha büyük tanklar, önbellekli iskele zemini ve PNG atlas aracı eklendi. Kaynak PNG sayfaları henüz eklenmedi.

v0.01 — İlk sürüm.
