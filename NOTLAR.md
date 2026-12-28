# Popeye Tank · v0.27

- 16 dilin hepsi tamamlandı: her dil dosyasında İngilizcedeki 75 anahtarın tamamı var (kontrol modu, destek kartları, 9 boss adı ve uyarıları, ses düğmesi, devam). Eski `{n} s` biçimli destek adları güncel adlarla değiştirildi.

# Popeye Tank · v0.26

- Kurulum ve mağaza ikonu, kullanıcının gönderdiği özgün 2048×2048 saydam Popeye Tank logosunun doğrudan boyutlandırılmış haliyle değiştirildi. Çizim, renk, yazı ve içerik aynen korundu; Android maskesine sığması için yalnızca kenar payı ayarlandı.

# Popeye Tank · v0.25

- Telefon ana ekranı için yeni Popeye Tank uygulama ikonu. Android'in yuvarlak/adaptif ve 5 yoğunlukta eski tip launcher kaynakları `android-res` altında; mevcut `scripts/hazirla.js android` otomatik kopyalar. Google Play için `store/icon-512.png` (512×512, opak PNG). Açılış görseli ve oyun içi görseller değiştirilmedi.

# Popeye Tank · v0.24
- İlk 5 boss korunur. Gelgit Amirali (30), Dinamo Kaptan (35), Demir Istakoz (40), Mürekkep Kraken (45) eklenir: 9'lu sonsuz döngü; 50. bölümde yeniden Korsan Taşıyıcı. İlk 4 yeni boss sırasıyla 36, 40, 44, 48 canla başlar; mevcut ölçekleme sürer.
- Gelgit yatay sırayı önceden işaretler, Dinamo kaçılabilir enerji halkası kurar, Istakoz sınırlı sayıda kesilebilir onarım yapar, Kraken işaretli mürekkep bölgelerinde kısa süreli ateş engeli oluşturur. Açık kaçış alanı ve ayrı arenası vardır.
- 4 yeni atlas × 12 bağımsız görsel (3 zırh evresi × 4 yön); toplam 40 tank varyantı / 160 yön görseli. Mevcut ses, reklâm, zemin ve kontroller korunmuştur.

# Popeye Tank · v0.23

- Arka planda ses kesme güçlendirildi: pencere odağı gidince (`blur`), sekme/uygulama arka plana alınınca (`visibilitychange`, `pagehide`, `freeze`, Capacitor `appStateChange`) hem müzik hem efekt kazancı anında sıfırlanıp `AudioContext` askıya alınır; geri dönünce devam eder.
- Kazanma (`clear`, 30 sn) ve kaybetme (`gameover`, 39 sn) müzikleri tam uzunluklu orkestra parçalarıyla yenilendi.
- 2. ve 3. seviye top atış sesleri (`fire_max` ve `fire_heavy`) yer değiştirdi.
- Oyuncu atışları (çelik delme açık olsa bile) korunan üssün çevresindeki 5 siper karesini (tuğla veya çelik) kıramaz; düşman atışları normal şekilde kırabilir.

# Popeye Tank · v0.22

- III. rütbe tank önceki son seviye atış sesini (`fire_heavy`) kullanır; IV. (son seviye) tank için daha derin baslı ve tok yeni top atış sesi (`fire_max.ogg`/`fire_max.mp3`) eklendi.

# Popeye Tank · v0.21

- Giriş/ana menü ekranı için ayrı denizci/liman orkestra müziği (`menu.ogg`/`menu.mp3`) eklendi. Giriş ekranında yalnızca menü müziği çalar; oyun başlayınca anında kesilip bölüm (`harbor`) veya boss (`boss`) müziği baştan devreye girer.

# Popeye Tank · v0.20

- Zafer ve kaybetme kayıtları tek müzik kanalında döngüye alındı. Sonuç ekranına girince normal veya boss müziği anında kesilir, sonuç kaydı tekrar eder. Yeni bölüm, yeniden başlama, ödüllü canla devam veya ana menüde sonuç müziği kesilir ve uygun oyun müziği baştan çalar. Duraklatma/ayar ve reklam aralarında ses tercihi korunur.
- Üç kademeli ses düğmesi sonuç müziklerini de kontrol eder. OGG/MP3 kayıtları ve diğer efektler aynen korunmuştur.

# Popeye Tank · v0.19

- Kaybetme (`gameover`), tank seviye atlama (`upgrade`) ve bölüm geçme (`clear`) sesleri çocuksu/karikatür tonundan çıkarılıp ciddi, tok, sinematik orkestra ve ağır zırh-hidrolik CC0 kayıtlarıyla yenilendi.

# Popeye Tank · v0.18

- Yeni 16 parçalı şeffaf efekt atlası (`assets/art/fx.webp`) eklendi: normal/ağır namlu alevi, çelik delen mermi, tuğla kırılması, çelik sekme kıvılcımı, zırh darbe halkası, mermi çarpışması, dev boss/çapa şok dalgası, rütbe yükselme patlaması, çelik kale kilidi, can parıltısı, hız/seri atış/mıknatıs halesi ve meteor krateri.
- Tüm sesler ve müzikler temiz, tok ve gerçekçi stüdyo CC0 kaynaklarıyla yenilendi (25 efekt + 2 döngüsel orkestra müziği `.ogg`/`.mp3`, toplam 27 ses): normal/ağır/düşman top ateşi, tuğla kırılması, çelik sekmesi, çelik kırılması, tok zırh vuruşu, mermi çarpışması, normal/boss patlaması, rütbe yükseltme, kalkan açılışı/engellemesi, buz dondurma, çelik siper kilidi, çapa bombası, destek aktivasyonu, ek can, boss savaş borusu, meteor, hayalet ışınlanma, oyuncu ölümü, orkestra zafer fanfarı, bakır üflemeli oyun sonu, arayüz tıklaması ve normal/boss arenası arasında yumuşak geçişli orkestra müzikleri. `AudioManager` ana dinamik sıkıştırıcı ve hızlı tekrar koruması ile cızırtı/kırpmayı önler.

# Popeye Tank · v0.17

- Tank yükseltmesiyle kazanılan geçici kalkan 4 yerine 2 saniye. Yerdeki ıspanak ve reklam rütbe yükseltmesi aynı süreyi kullanır; mevcut daha uzun kalkanı kısaltmaz.
- Dondurma sırasında normal dalga ve boss doğuşu devam eder. Yeni düşmanlar da anında donar, buz efekti alır ve donma bitene dek hareket/atış/yetenek kullanmaz. Eşzamanlı sayı sınırı ve dolu çıkış koruması korunur.

# Popeye Tank · v0.16

- Normal düşmanlarda çelik kırabilen tek tür üç canlı sarı makinisttir. Dört canlı Viking çeliği kıramaz; bosslar ve oyuncunun mevcut çelik delme özelliği korunur.
- Her çelik delen mermi çelik karonun yalnız bir çeyreğini kırar. Dört ayrı isabetle tamamı yok olur; kalan parçalar tankı engeller. Normal mermiler çeliği hasarlamaz. Görsel de eksilen çeyreği gösterir.

# Popeye Tank · v0.15

## v0.15
- I–IV tank kademeleri: atış aralığı 0,34 → 0,28 → 0,22 → 0,18 sn, mermi hızı 8 → 13 → 14 → 15 kare/sn. Eşzamanlı tekli mermiler 1 → 2 → 3 → 4; seri atış ve çift mermi ödülleri korunur.
- Oyuncu ve tüm bossların çift mermi merkez aralığı üçte bir azaltıldı (0,48 → 0,32 kare). Tek mermi, boss mermi hızı ve ödül süreleri değişmedi.

# Popeye Tank · v0.14

## v0.14
- Buzkıran (20. bölüm) buz alanlarıyla oyuncuyu geçici yavaşlatır; Hayalet Kaptan (25. bölüm) önceden işaretlenmiş güvenli boş konuma geçer. Beş boss sonsuz döngüde.
- 24 yeni bağımsız yön/hasar görseli ve 4 gerçek alfa efekt; donan düşmanlar mavi ton ve buz girdabı alır, kalkanla karışmaz.
- Normal bölümde merkez çıkışın 1 kare altında çelik blok daima bulunur. Ispanak/rütbe bonusu koşullu olasılığı 1/6 → 1/3.
- 16 dilin tamamı AAB aşamasında kontrol edilmeli.


## v0.13 kontrol ve ekran
- Ana ekranda ve duraklat menüsünde kalıcı kontrol tercihi: varsayılan saydam, dokunulan noktada beliren joystick veya dört yön tuşu. Yön ve ateş ayrı parmaklarla eş zamanlı çalışır.
- Tam ekran sadece web ana menüsünde; oyun içinde sesin yanında duraklatma. Android uygulamasında tam ekran düğmesi gizli.
- Ekran oranına göre yan paneller genişler; oyun tahtası aynı oranda, ortada kalır. Çentik ve sistem hareket alanları korunur.


- Oyuncunun 4 rütbesi kullanıcının verdiği 4 yönlü yüksek çözünürlüklü sayfadan, diğer tankların her zırh fazı ayrı yukarı/sağ/aşağı/sol bitmap görünümünden gelir. 22 tank varyantı, 88 gerçek yön görseli; tank çizimleri artık döndürülmez. Zemin tek uyumlu geniş doku.
- Masaüstünde 2× gerçek çizim çözünürlüğü, mobilde ekran yoğunluğuna göre 1–2×; oyun alanı ve çarpışmalar aynı mantıksal boyutta.

- Can varsa tankın yok olduğu an aynı bölümde yeni tank çıkar; can kalmadığında oyun sonu hemen açılır. Zırh rütbesi II–IV olan tank her isabette bir alt rütbeye düşer; yalnız I. rütbede isabet can kaybettirir. 0,75 sn darbe koruması çift merminin aynı anda iki kademe götürmesini engeller.
- Tank rütbesi kısa ödüllü geçişle bu bölümde +1 (ilk hasara dek), uzun ödüllüyle kalıcı +1 (sonraki bölümlere taşınır, ilk hasarda bir kademe düşer). Çift mermi, çelik delen mermi, hız, seri atış, mıknatıs ve çelik siper kısa reklamla bölüm sonuna / ölüme dek, uzun reklamla tüm bölümlerde / ölüme dek. Ölümde bütün reklam destekleri gider; yeni can normal I. tanktır.
- Zaman dondurma kısa 9 sn, uzun 12 sn + her 24 sn'de 4 sn; kalkan kısa 25 sn, uzun ilk 10 sn + 10 sn'de bir isabet koruması. Bu uzun destekler de yeni cana taşınmaz. Çapa ve can tek seferlik; reklam kimlikleri ve ödül doğrulama değişmedi.
- Düşman dalgaları bölüm zorluğuna göre 20–56 tank, eşzamanlı 4–8; doğuş aralığı 2,2 → 1,1 sn. Her beşinci bölüm üssüz boss arenası.
- TR/EN yeni ödül etiketleri tamamlandı; 16 dil genişletmesi AAB aşamasında.

# Popeye Tank · v0.11

- 69 üretilmiş sprite yeniden kesildi. Mermi, efekt, tank, bonus ve kontrol atlaslarında komşu hücrelerden taşan pikseller ayıklandı; gerçek alfa ve özgün tasarım korundu. Kapak, zemin, animasyon, oynanış ve reklam kimlikleri değişmedi. 13 mantık ve 7 tarayıcı testi geçti.

# Popeye Tank · v0.10 — Liman Savaşları

- Görseller yeniden üretildi: 12 normal/oyuncu tank görünümü, 9 boss zırh fazı, 16 arazi/efekt, 16 ödül ve 16 kontrol ikonu; kapak. Yalnız gerçek ImageGen bitmap atlasları kullanılır; eski çizim yedekleri çalışmaz. Hızlı tank kırmızı, makinist üç, Viking dört farklı hasar görünümüne sahip.
- İlk 32 normal bölümün düzenleri korunur (her 5. bölüm artık bağımsız boss arenasıdır); 33+ tohumlu sonsuz düzenler, 20–56 düşman, 4–8 eşzamanlı düşman. İlerleme ve rekor kaydedilir.
- Üç boss: takviye çağıran taşıyıcı, kaçılabilir uyarılı enerji darbesi, kalkan ve hücum döngülü ağır boss. Ayrı arenalarda ıspanak üssü yoktur; siper ve kaçış rotası kullanılır.
- 11 isteğe bağlı destek: tank seviyesi, çift atış, çelik siper, donma, kalkan, çelik delme, çapa, can, hız, seri atış, güç mıknatısı. Kısa ödüllü geçiş reklamı geçici; normal ödüllü reklam bölüm boyunca destek verir. Donma periyodik, çapa/can tek seferlik güçlendirilmiş etkiler. İki tür reklam için mevcut üretim kimlikleri korunmuştur. Gerçek ödül sadece onaylı earned + dismissed olaylarıyla; tarayıcıda TEST etiketiyle simülasyon.
- Test: `npm test`; tarayıcı `python tools/browser-check.py`. Gerçek telefon ve cihazda AdMob testi veya AAB oluşturma yapılmadı. AAB aşamasında 16 dilde yeni destek metinleri tamamlanmalı, TR/EN mevcut.

## Önceki sürüm (v0.06; tarihçe, güncel oyun dengesi değildir)

# Popeye Tank · v0.06

17 × 13 kare, 60 Hz mantık. 32 tasarlanmış harita ve 33. bölümden itibaren sonsuz üretim. Her bölüm 20 düşman. Aynı anda en çok 4 düşman. Girişler üst sırada 0, 8 ve 16 numaralı sütunlardır. Doğuş aralığı 2,2 saniyeden bölüm başına 0,045 düşer, 1,1 saniyede sabitlenir.

|Tank|Can|Kare/sn|Mermi kare/sn|Puan|
|---|---:|---:|---:|---:|
|Popeye (oyuncu)|3 hak|3,65|8 → 13|—|
|Dalgıç (normal)|1|1,5|5|100|
|Makinist (üç canlı, çelik kırar)|3|1,9|6,5|200|
|Viking (dört canlı)|4|1,2|6|300|
|Dalgıç boss|10|1,35|7 ×2|1500|
|Makinist boss|12|2,0|8 ×2|2000|
|Viking boss|16|1,1|7,5 ×2|2500|

Boss: her 5. bölümde (5, 10, 15…) dalganın 20. tankı. Sırayla dalgıç, makinist, viking boss. 1,5 kat büyük çizilir, kızıl-altın renkli, üstünde can çubuğu var. İki namludan aynı anda ateş eder, çelik deler. Ölünce mutlaka güç bırakır. Çapa boss'a 4 hasar verir, tek başına öldürmez.

Üs tek düşman isabetinde düşer. Tuğlanın dört parçası ayrı kırılır. Çeliği üçüncü yükseltme, sarı makinist ve bosslar dörder parçaya ayırarak kırar. Mermiler sudan geçer. Sazlar tankları örter. Buzda 0,44 saniye kayma vardır.

Her dördüncü düşman yanıp söner. Bıraktığı güç 16 saniye kalır ve 500 puan verir.

- Ispanak sırayla hızlı mermi, aynı anda iki mermi ve çelik delme verir. Koruma 2 saniye, kas gösterisi 1,2 saniye. Ölünce yükseltmeler sıfırlanır.
- Çapa ekrandaki rakipleri yok eder. Saat 9 saniye dondurur.
- Kürek 15 saniye çelik siper kurar. Ardından tuğla siper yenilenir.
- Kalkan 10 saniye korur. Can bir hak ekler.
- Yeniden doğma 1,25 saniye, doğuş koruması 3 saniye. Oyun başına bir ödüllü devam, bir can ve onarılmış üs verir.
- Bölüm arası reklam beklemesi 100 saniye, ödül sonrası sessiz aralık 60 saniye.

## Reklamlı ödüller (v0.06)

Tarayıcıda reklam yok, ödül hemen verilir. Uygulamada ödül yalnız reklam izlenince gelir. Oyun içi destekler tek tabloda: `js/config.js` `BOOSTS` (süreler orada), etkileri `game.boost()`.

- Oyun içi DESTEK düğmesi (sağ panel, skorun altı): oyunu durdurur, 6 seçenek. Her biri bölümde bir kez. Hepsi alınınca düğme sönük. Düşman üsse 4 kare yaklaşınca ya da son can kalınca düğme yanıp söner.
  - Tank seviye atla (ıspanakla aynı, en çok 3), Çelik kale 30 sn, Düşmanları dondur 12 sn, Kalkan 20 sn, Çapa bombası (ekrandaki düşmanlar; boss'a 4 hasar), +1 can.
- Oyun sonu: Devam et (+1 can, üs onarılır, oyun başına bir kez) ve "N. bölümden başla" (3 can, skor bölüm başındaki değere döner, sınırsız).
- Bölüm sonu: Skoru 2 katına çıkar (ödüllü geçiş reklamı) ve "Sonraki bölüm: çelik kale 30 sn + kalkan 15 sn".
- Ana menü: Güçlü başla (★ ilk seviye + 1 ek can).
- Ödüllü reklam: rewardedId; skor ikileme rewardedInterstitialId. Bölüm sonu geçiş reklamı aynen duruyor.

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

v0.06 — Reklamlı ödüller: oyun içi DESTEK paneli (6 destek), bölümden yeniden başlama, skoru 2 kat, hazırlıklı giriş, güçlü başlangıç. Yazılar 16 dilde.

v0.05 — Kullanıcının ekipli tank sayfası (assets/src/crew-tanks.png) eklendi: oyuncu Popeye tankı (kodla çizilen baş kalktı), düşmanlar dalgıç / makinist / viking, ekipsiz tank yok. Her 5. bölümde boss tank. tools/crew_tanks.py.

v0.04 — Oyuncu başı 1,6 kat büyütüldü. Başın kapak hizası ve piponun koyu konturu ayarlandı. Can göstergesinde lives.png korunuyor.

v0.03 — Şeffaf arazi ve tank atlasları, macenta korsan, dönen mermi, geniş kapak ve can portresi eklendi. Palet ışığı dört karede hareket eder. PNG yoksa kod çizimleri kullanılır.

v0.02 — Dört AdMob kimliği, ödüllü geçiş desteği, daha büyük tanklar, önbellekli iskele zemini ve PNG atlas aracı eklendi. Kaynak PNG sayfaları henüz eklenmedi.

v0.01 — İlk sürüm.
