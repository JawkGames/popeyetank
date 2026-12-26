# Şeffaf PNG atlasları

Kare kareler bitişik, satır öncelikli, boşluksuz. Önerilen kare 128 × 128 piksel. Dosya yoksa aynı kareler kodla üretilir.

| Dosya | Sütun × satır | Sıra |
|---|---|---|
| player.png | 4 × 4 | Satırlar yukarı, sağ, aşağı, sol; her satırda dört palet karesi. Popeye ekipli tank (tools/crew_tanks.py) |
| head.png | 4 × 1 | Yukarı, sağ, aşağı, sol |
| enemies.png | 4 × 24 | Her tür oyuncuyla aynı düzende dört satır: dalgıç, makinist, viking, dalgıç boss, makinist boss, viking boss (tools/crew_tanks.py) |
| explosions.png | 8 × 1 | İlk kıvılcımdan dumana |
| powers.png | 6 × 1 | Ispanak, çapa, saat, kürek, kalkan, can |
| tiles.png | 6 × 1 | Tam tuğla duvar, çelik, su, saz, buz, anıt |
| flex.png | 4 × 1 | Kol hareketi |
| shells.png | 2 × 1 | Oyuncu, düşman |

## Kaynak dosyalardan atlas oluşturma

Node 22 ile proje kökünde `npm ci` ardından `npm run sprites` çalıştırılır. Araç assets/src/ içindeki üç şeffaf PNG'yi okur. Yeni dosyalar için `npm run sprites -- "items.png" "tanks.png" "hero.png"` kullanılır. Kaynaklar Android paketine girmez.

- items.png (4 × 4) sırasıyla tuğla, çelik, su, saz, buz, anıt, ezilmiş anıt, altı güç, mermi, küçük ve büyük patlama. Oyunda duvarın dört bölgesi ayrı ayrı silinir. Mermi yukarı bakar ve atış yönüne döner.
- tanks.png (4 × 4) satırları oyuncu, siyah, kırmızı, zırhlı. Sütunları yukarı, sağ, aşağı, sol. Dört palet karesi hareketli ışıkla üretilir. Dördüncü düşman siyah tankın macenta sürümüdür. Oyuncunun açık kapağına baş çalışma anında kodla çizilir. Araç head.png veya flex.png üretmez.
- hero.png hem menü hem yükleme için 960 × 768 olarak paketlenir. Portreden lives.png çıkarılır. lives.png ve crushed.png 128 × 128 pikseldir.

assets/src/layout.json dosyasında items ve tanks kesim sınırları kaynak piksel cinsindendir. columns dizisi her sütuna ayrı yatay kesim uygular. portrait can simgesinin kesim alanı ve maskesidir. alpha kırpma eşiği, tolerance kenar arka planı için kanal toleransıdır.

Eski dört dosyalı aktarım için son iki girdi olarak crew.png ve sailor.png verilebilir. menu, cover ve lives bu düzende sıfır tabanlı kare numaralarıdır. hatches sürücüyü örten eski kapak maskeleridir. Son bir saatte indirilen PNG'leri listelemek için `npm run sprites -- --recent` kullanılır.
