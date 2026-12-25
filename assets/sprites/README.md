# Şeffaf PNG atlasları

Kare kareler bitişik, satır öncelikli, boşluksuz. Önerilen kare 128 × 128 piksel. Dosya yoksa aynı kareler kodla üretilir.

| Dosya | Sütun × satır | Sıra |
|---|---|---|
| player.png | 4 × 4 | Her satırda dört palet karesi. Yukarı, sağ, aşağı, sol. Açık kapak dahil, baş hariç |
| head.png | 4 × 1 | Yukarı, sağ, aşağı, sol |
| enemies.png | 4 × 16 | Her biri oyuncuyla aynı düzende dört satır. İri korsan, hızlı, zırhlı, güçlü |
| explosions.png | 8 × 1 | İlk kıvılcımdan dumana |
| powers.png | 6 × 1 | Ispanak, çapa, saat, kürek, kalkan, can |
| tiles.png | 6 × 1 | Çeyrek tuğla, çelik, su, saz, buz, anıt |
| flex.png | 4 × 1 | Kol hareketi |
| shells.png | 2 × 1 | Oyuncu, düşman |

## Kaynak dosyalardan atlas oluşturma

Node 22 ve npm ci ile bağımlılıkları kur. Windows İndirilenler klasöründeki son bir saate ait PNG’leri tarih sırasıyla listelemek için `npm run sprites -- --recent` kullan. Farklı bir dizin gerekiyorsa sona dizin yolunu ekle.

```sh
npm run sprites -- "a.png" "b.png" "c.png" "d.png"
```

Araç dosyaları aşağıdaki adlarla assets/src/ altına kopyalar. Sonraki çalıştırmalarda `npm run sprites` yeterlidir. Android paketi kaynak sayfaları içermez.

1. items.png (4 × 4) sırasıyla tuğla, çelik, su, saz, buz, anıt, ezilmiş anıt, altı güç, mermi, küçük ve büyük patlama.
2. tanks.png (4 × 4) satırları oyuncu, siyah, kırmızı, zırhlı. Sütunları yukarı, sağ, aşağı, sol. Tek yön pozu dört palet yuvasında tekrar kullanılır. Dördüncü düşman siyah tankın macenta sürümüdür. Oyuncunun sürücüsü kapakla örtülür. Araç head.png üretmez, 1929 başı oyun içinde çizilir.
3. crew.png (3 × 3) sürücülü tanklar. Menü resmi buradan gelir.
4. sailor.png (3 × 3) yönler ve portre. Yükleme resmi ve can simgesi buradan gelir.

assets/src/layout.json içindeki menu, cover ve lives sıfırdan başlayan satır öncelikli kare numaralarıdır. İlk değerler varsayımdır. hatches, 128 pikselde her yön için [merkez X, merkez Y, yatay yarıçap, dikey yarıçap] tutar. alpha kırpma eşiğini, tolerance kenar arka planı için kanal toleransını belirler.

Atlaslar 128 × 128 hücre kullanır. Ek tekil görseller crushed.png ve lives.png 128 × 128, menu.png ve cover.png 640 × 640 boyutundadır.
