# Popeye Tank: mağaza hazırlık özeti

Sürüm **v0.06** · Paket `com.jawk.popeyetank` · Yatay ekran · 27.12.2026

Kaynak: depodaki kod ve oyunun tarayıcıda oynanması. Android cihazda deneme yapılmadı.

## Oyun nedir?

Üstten görünümlü, tek kişilik tank savunma oyunu. Popeye'ın tankıyla limandaki ıspanak konservesini (üs) korur, her bölümde gelen 20 düşman tankını yok edersin. Üs tek düşman isabetinde düşer. Üs düşerse veya canlar biterse oyun biter.

## Uygulanmış özellikler

### Oynanış
- 17 × 13 karelik saha, 3 canla başlangıç.
- 32 tasarlanmış harita. 33. bölümden sonra rastgele üretilen haritalarla sonsuz devam.
- Aynı anda en çok 4 düşman. Bölüm ilerledikçe düşmanlar daha sık gelir ve güçlüleri artar.
- Karşılıklı mermiler havada çarpışıp yok olur.

### Arazi

| Arazi | Etkisi |
|---|---|
| Tuğla | Parça parça kırılır |
| Çelik | Yalnız çelik delen mermiyle kırılır |
| Su | Tank geçemez, mermi geçer |
| Saz | Tankları gizler |
| Buz | Tank kayar |

### Düşmanlar

| Tank | Dayanıklılık | Özellik | Puan |
|---|---:|---|---:|
| Dalgıç | 1 | Temel düşman | 100 |
| Makinist | 2 | Hızlı | 200 |
| Viking | 4 | Yavaş, çelik deler | 300 |
| Dalgıç boss | 10 | Çift namlu, çelik deler | 1500 |
| Makinist boss | 12 | Çift namlu, çelik deler, hızlı | 2000 |
| Viking boss | 16 | Çift namlu, çelik deler | 2500 |

Boss her 5. bölümün son tankıdır; üç boss sırayla gelir.

### Güç kutuları
Yanıp sönen düşmanlar (her dördüncü) ve bosslar güç bırakır. Her kutu 500 puan verir.

- **Ispanak:** tankı geliştirir (sırayla hızlı mermi, çift mermi, çelik delme) ve 4 sn korur. Can kaybında gelişim sıfırlanır.
- **Çapa:** ekrandaki düşmanları yok eder, bossa 4 hasar verir.
- **Saat:** düşmanları 9 sn dondurur.
- **Kürek:** üssün çevresini 15 sn çelikle kaplar.
- **Kalkan:** 10 sn koruma.
- **Can:** +1 can.

### İsteğe bağlı ödüllü reklamlar (Android)
- **Destek paneli:** seviye atlama, 30 sn çelik kale, 12 sn dondurma, 20 sn kalkan, çapa bombası, +1 can. Her biri bölümde bir kez.
- **Oyun sonu:** kaldığın yerden devam (oyun başına bir kez) veya bölümü 3 canla baştan oynama.
- **Bölüm sonu:** bölüm skorunu ikiye katlama, sonraki bölüme çelik kale ve kalkanla girme.
- **Ana menü:** 1 yıldız ve +1 canla başlama.

Ayrıca bölüm aralarında geçiş reklamı vardır (en az 100 sn arayla). Uygulama içi satın alma yoktur.

### Arayüz ve kayıt
- Dokunmatik yön tuşu ve ateş düğmesi; klavye desteği.
- 16 dil: Türkçe, İngilizce, Almanca, Fransızca, İspanyolca, Portekizce, Rusça, Arapça, Urduca, Hintçe, Bengalce, Endonezce, Vietnamca, Japonca, Korece, Çince.
- Müzik ve efektler; üç kademeli ses düğmesi.
- Duraklatma; uygulama arka plana geçince otomatik duraklar.
- Rekor, dil ve ses ayarı cihazda saklanır.
- Oyun dosyaları pakettedir. İnternet yalnız reklamlar için gerekir.

## Geliştirilmekte olanlar

Depoda süren bir özellik çalışması görünmüyor: başka dal, açık iş kaydı veya kodda "yapılacak" notu yok.

## Eksikler

### Yayından önce çözülmeli
1. **Ses düğmesi DESTEK düğmesinin üstüne biniyor.** Uygulama görünümünde düğmenin yaklaşık %28'ini, ortası dahil, kapatıyor; oraya dokununca destek paneli açılmıyor. Ekran görüntülerinde de görünüyor.
2. **Yazılarda ham `{n}` görünüyor.** Destek panelinde "Çelik Kale {n} sn", oyun sonunda "{n}. Bölümden Başla" yazıyor. `js/main.js` içindeki `t` kısayolu sayıyı çeviri işlevine iletmiyor.
3. **Uygulama ikonu yok.** Hazırlık betiği ikonları `android-res/` klasöründen alıyor, klasör depoda yok. Bu hâliyle varsayılan Capacitor ikonu kullanılır.
4. **Android derlemesi hiç çalıştırılmamış.** GitHub'da iş akışı çalışma kaydı 0. Reklamlar, izin formu, dokunmatik kontrol ve tam ekran gerçek cihazda denenmeli.
5. **Gizlilik politikası yok.** Depoda metin veya bağlantı bulunmuyor. AdMob ve reklam kimliği kullanıldığı için gerekli.
6. **Popeye adı ve karakteri için hak teyidi gerekli.** `ATTRIBUTIONS.md` yalnız ABD'de kamu malı olan 1929 karakterine dayanıldığını, marka haklarının ve ABD dışındaki telif durumunun değişebileceğini söylüyor. Ad, ikon ve görseller Play'de fikri mülkiyet itirazı alabilir.

### Oyunda bulunmayanlar (mağaza metninde vaat edilmemeli)
- Çok oyunculu mod
- Bölüm seçme ve kaldığı bölümden devam: uygulama kapanınca oyun ilerlemesi kaybolur, yalnız rekor kalır
- Çevrim içi sıralama, başarımlar, bulut kaydı
- Farklı oyuncu tankı, görünüm veya mağaza
- Zorluk seçimi, öğretici bölüm, günlük görev
- Titreşim ve oyun kolu desteği

## Play Console için koddan çıkan bilgiler

| Alan | Değer |
|---|---|
| Reklam içeriyor | Evet (AdMob) |
| Reklam kimliği (`AD_ID`) | Kullanılıyor |
| Uygulama içi satın alma | Yok |
| Hesap / giriş | Yok |
| Oyunun kendi verisi | Yalnız cihazda (rekor, dil, ses) |
| Üçüncü taraf verisi | AdMob SDK; Veri güvenliği formunda beyan edilmeli |
| İçerik | Çizgi film tarzı tank çatışması; Popeye görselinde pipo var |

## Ekran görüntüleri

Klasör: `ekran-goruntuleri/` · 1920 × 1080, 16:9, saydamlıksız 24 bit PNG, Türkçe arayüz.

| Dosya | Bölüm | Sahne |
|---|---:|---|
| `01-liman-savunmasi.png` | 1 | Üs savunması, patlama ve güç taşıyan düşman |
| `02-boss-savasi.png` | 5 | Buzlu haritada çift namlulu dalgıç boss |
| `03-ispanak-gucu.png` | 3 | Ispanakla tam gelişim (3 yıldız) ve çelik kale |
| `04-su-kanallari.png` | 4 | Su kanalları arasında çatışma |
| `05-dusmanlari-dondur.png` | 6 | Saat gücüyle dondurulan düşmanlar |
| `06-kalabalik-catisma.png` | 7 | Farklı düşman türleriyle kalabalık çatışma |
| `07-celik-kale.png` | 8 | Kalkan ve çelik kale etkinken patlama |
| `08-sazlik-pususu.png` | 2 | Sazlıkta ıspanak gücü, yaklaşan düşmanlar |

Kareler v0.06 kodu tarayıcıda çalışırken alındı. Oyunu, klavye girişi gönderen bir bot 1. bölümden başlayarak oynadı; sahne kurulmadı, görüntülere rötuş yapılmadı. Android arayüzü açıldı, reklam yerine boş yanıt verildi; bu yüzden bazı karelerdeki destekler reklam izlenmeden alındı.
