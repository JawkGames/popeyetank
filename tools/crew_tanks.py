"""Ekipli tank sayfasını (assets/src/crew-tanks.png, 4x4) saydam atlaslara çevirir.

Satırlar: Popeye, dalgıç, viking, makinist. Sütunlar: yukarı, sağ, aşağı, sol.
Çıktı: assets/sprites/player.png (4x4) ve assets/sprites/enemies.png (4x24:
3 düşman + 3 boss, her biri 4 yön satırı x 4 palet karesi).
Kullanım: python3 tools/crew_tanks.py
"""
import sys
from collections import deque
from pathlib import Path
from PIL import Image, ImageChops, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets/src/crew-tanks.png'
OUT = ROOT / 'assets/sprites'
CELL = 128
FILL = 122  # en geniş kare bu kadar piksele sığar
TOL = 34    # arka plan renk toleransı


def cut_background(im):
    im = im.convert('RGBA')
    w, h = im.size
    px = im.load()
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    bg = tuple(sum(c[i] for c in corners) // 4 for i in range(3))
    near = lambda c: abs(c[0] - bg[0]) + abs(c[1] - bg[1]) + abs(c[2] - bg[2]) < TOL * 3
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i] or not near(px[x, y]):
            continue
        seen[i] = 1
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    alpha = Image.frombytes('L', (w, h), bytes(0 if s else 255 for s in seen))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    im.putalpha(alpha)
    return im


def blobs(im):
    a = im.getchannel('A').point(lambda v: 255 if v > 40 else 0)
    w, h = a.size
    small = a.resize((w // 8, h // 8))
    sw, sh = small.size
    sp = small.load()
    seen = set()
    boxes = []
    for y in range(sh):
        for x in range(sw):
            if sp[x, y] and (x, y) not in seen:
                q = deque([(x, y)]); seen.add((x, y))
                x0 = x1 = x; y0 = y1 = y; n = 0
                while q:
                    cx, cy = q.popleft(); n += 1
                    x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < sw and 0 <= ny < sh and sp[nx, ny] and (nx, ny) not in seen:
                            seen.add((nx, ny)); q.append((nx, ny))
                if n > 40:
                    boxes.append((x0 * 8, y0 * 8, (x1 + 1) * 8, (y1 + 1) * 8))
    if len(boxes) != 16:
        sys.exit(f'16 tank bekleniyordu, {len(boxes)} bulundu')
    boxes.sort(key=lambda b: (b[1] + b[3]) / 2)
    rows = [sorted(boxes[i:i + 4], key=lambda b: b[0]) for i in range(0, 16, 4)]
    return rows


def crop(im, b):
    pad = 6
    b = (max(0, b[0] - pad), max(0, b[1] - pad), min(im.width, b[2] + pad), min(im.height, b[3] + pad))
    part = im.crop(b)
    return part.crop(part.getbbox())


def boss_tint(img):
    """Boss: koyulaşmış gövde, altın-kızıl parıltı, kalın kızıl dış hat."""
    rgb = ImageEnhance.Color(img).enhance(1.35)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.12)
    r, g, b, a = rgb.split()
    warm = Image.merge('RGBA', (r.point(lambda v: min(255, int(v * 1.08 + 10))), g.point(lambda v: int(v * 0.95)), b.point(lambda v: int(v * 0.84)), a))
    glow_a = a.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3))
    glow = Image.new('RGBA', img.size, (255, 96, 24, 0))
    glow.putalpha(glow_a.point(lambda v: int(v * 0.85)))
    out = Image.alpha_composite(glow, warm)
    return out


def place(sheet, img, col, row, scale, shift=(0, 0)):
    w, h = img.size
    t = img.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
    x = col * CELL + (CELL - t.width) // 2 + shift[0]
    y = row * CELL + (CELL - t.height) // 2 + shift[1]
    sheet.alpha_composite(t, (x, y))


def main():
    im = cut_background(Image.open(SRC))
    rows = blobs(im)
    sprites = [[crop(im, b) for b in r] for r in rows]
    big = max(max(s.width, s.height) for r in sprites for s in r)
    scale = FILL / big
    # Palet karesi: 4 kare, hareket yönünde 1 piksel sarsıntı (paletler döner gibi).
    jit = {0: [(0, 0), (0, 1), (0, 0), (0, -1)], 1: [(0, 0), (-1, 0), (0, 0), (1, 0)],
           2: [(0, 0), (0, -1), (0, 0), (0, 1)], 3: [(0, 0), (1, 0), (0, 0), (-1, 0)]}
    player = Image.new('RGBA', (CELL * 4, CELL * 4), (0, 0, 0, 0))
    for d in range(4):
        for f in range(4):
            place(player, sprites[0][d], f, d, scale, jit[d][f])
    player.save(OUT / 'player.png', optimize=True)
    enemies = Image.new('RGBA', (CELL * 4, CELL * 24), (0, 0, 0, 0))
    for k in range(3):
        for d in range(4):
            normal = sprites[k + 1][d]
            boss = boss_tint(normal)
            for f in range(4):
                place(enemies, normal, f, k * 4 + d, scale, jit[d][f])
                place(enemies, boss, f, 12 + k * 4 + d, scale * 0.97, jit[d][f])
    enemies.save(OUT / 'enemies.png', optimize=True)
    print('player.png 4x4, enemies.png 4x24 yazıldı')


if __name__ == '__main__':
    main()
