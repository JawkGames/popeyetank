"""Re-cut the original generated sheets with measured, per-row sprite boundaries.

Only image pixels are masked/cropped/resized: no procedural artwork. Real alpha
and intentional detached sparkles/dust/coins are retained. The source sheets
aren't perfectly regular grids, especially the large terrain-effect row and
boss crowns, so dividing width/height by column/row count would cut through
artwork and leave pieces of the next sprite in the previous one.
"""
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter
from pathlib import Path
import sys

src = Path(sys.argv[1])
out = Path('assets/art')
out.mkdir(exist_ok=True)
# Exact source dimensions, manually checked row splits, then per-row column
# splits. These coordinates include complete silhouettes and stay in the
# transparent gutters. The bottom terrain row has softly overlapping glow;
# isolate that glow without deleting the actual ring/sparkle silhouettes.
SHEETS = {
    'roster': (
        'exec-e477a9dc-cdf9-4107-892d-edc2b9adef51.png', (1448, 1086),
        [0, 358, 717, 1086], [[0, 362, 724, 1086, 1448]] * 3,
    ),
    'bosses': (
        'exec-525f0232-484d-4b01-8a02-4725611f4b0e.png', (1261, 1247),
        [0, 387, 797, 1247], [[0, 430, 840, 1261]] * 3,
    ),
    'terrain': (
        'exec-498a114d-3adf-4d8c-baab-1e2013f3f934.png', (1262, 1246),
        [0, 309, 616, 879, 1246], [
            [0, 319, 630, 946, 1262],
            [0, 319, 627, 944, 1262],
            [0, 300, 625, 933, 1262],
            [0, 318, 619, 944, 1262],
        ],
    ),
    'bonus': (
        'exec-4404394b-e307-44a9-a0b2-1afaf91c71b7.png', (1262, 1246),
        [0, 324, 627, 921, 1246], [
            [0, 333, 615, 951, 1262],
            [0, 312, 620, 950, 1262],
            [0, 300, 608, 937, 1262],
            [0, 320, 614, 944, 1262],
        ],
    ),
    'controls': (
        'exec-8ea8850f-9267-4a79-868a-0716c9e83098.png', (1269, 1240),
        [0, 320, 627, 928, 1240], [[0, 317, 630, 944, 1269]] * 4,
    ),
}


def solid_silhouette(sprite, threshold):
    """Retain the single intended connected opaque silhouette and its AA."""
    alpha = sprite.getchannel('A')
    core = alpha.point(lambda a: 255 if a >= threshold else 0)
    # Every vehicle/control has an opaque centre. Should an updated source
    # violate that contract, stop rather than masking an unintended graphic.
    centre = (sprite.width // 2, sprite.height // 2)
    assert core.getpixel(centre) == 255, ('transparent centre', sprite.size)
    ImageDraw.floodfill(core, centre, 128)
    component = core.point(lambda a: 255 if a == 128 else 0)
    # Include the original antialiased boundary, not other detached fragments.
    mask = component.filter(ImageFilter.MaxFilter(7))
    sprite.putalpha(ImageChops.multiply(alpha, mask))
    return sprite


def soft_edges(sprite, noise=17, feather=5):
    """Preserve scattered intentional pixels, clear translucent sheet haze.

    Fade only the outer source-cell boundary (not internal object edges) to
    avoid cutting a visible straight edge through overlapping low-alpha glow.
    """
    alpha = sprite.getchannel('A')
    w, h = sprite.size
    data = bytearray(alpha.tobytes())
    for y in range(h):
        for x in range(w):
            k = y * w + x
            a = data[k]
            if a <= noise:
                data[k] = 0
            elif a <= noise + 12:
                data[k] = round(a * (a - noise) / 12)
            d = min(x, y, w - 1 - x, h - 1 - y)
            if d < feather and data[k] < 200:
                data[k] = round(data[k] * d / feather)
    sprite.putalpha(Image.frombytes('L', sprite.size, bytes(data)))
    return sprite


def bound(sprite, threshold, pad=0):
    alpha = sprite.getchannel('A')
    box = alpha.point(lambda a: 255 if a >= threshold else 0).getbbox()
    assert box is not None
    x0, y0, x1, y1 = box
    return sprite.crop((max(0, x0 - pad), max(0, y0 - pad),
                        min(sprite.width, x1 + pad), min(sprite.height, y1 + pad)))


for name, (filename, dimensions, rows, columns) in SHEETS.items():
    sheet = Image.open(src / filename).convert('RGBA')
    print(name, sheet.size, sheet.getchannel('A').getextrema(), flush=True)
    assert sheet.size == dimensions and sheet.getchannel('A').getextrema() == (0, 255)
    nrows, ncols = len(rows) - 1, len(columns[0]) - 1
    atlas = Image.new('RGBA', (ncols * 192, nrows * 192))
    for y in range(nrows):
        assert len(columns[y]) == ncols + 1
        for x in range(ncols):
            i = y * ncols + x
            part = sheet.crop((columns[y][x], rows[y], columns[y][x + 1], rows[y + 1]))
            if name in ('roster', 'bosses', 'controls'):
                part = solid_silhouette(part, 200 if name == 'controls' else 80)
                part = bound(part, 12)
            elif name == 'terrain':
                if i < 8:  # solid map tiles; retain antialias around the measured core
                    part = bound(part, 120, 1)
                elif i in (8, 9, 10):  # individual shots and explosion
                    part = solid_silhouette(part, 80)
                    part = bound(part, 18)
                else:  # glow/ring/impact with many intentional separate details
                    part = soft_edges(part)
                    part = bound(part, 18, 2)
            else:
                # Some bonus icons contain disconnected coins, stars, or rays.
                # Measured transparent gutters exclude neighboring assets.
                part = bound(part, 12)
            if name == 'terrain' and i in (8, 9):
                part = part.rotate(90, expand=True)
            if name == 'terrain' and i < 8:
                part = part.resize((192, 192), Image.Resampling.LANCZOS)
            else:
                part.thumbnail((180, 180), Image.Resampling.LANCZOS)
            item = Image.new('RGBA', (192, 192))
            item.alpha_composite(part, ((192 - part.width) // 2, (192 - part.height) // 2))
            atlas.alpha_composite(item, (x * 192, y * 192))
    atlas.save(out / (name + '.webp'), quality=92, method=4)

# A sprite-only re-cut must not recompress unchanged full-scene artwork.
# Create these images only for a fresh output directory.
if not (out / 'cover.webp').exists():
    cover = Image.open(src / 'exec-2a1df4e5-096d-43f9-89ae-0432c97d6099.png').convert('RGB')
    cover.resize((1280, 720), Image.Resampling.LANCZOS).save(out / 'cover.webp', quality=92)
if not (out / 'floor.webp').exists():
    terrain = Image.open(out / 'terrain.webp').convert('RGB')
    wood = terrain.crop((618, 198, 724, 246)).resize((256, 96), Image.Resampling.LANCZOS)
    wood = ImageEnhance.Brightness(ImageEnhance.Color(wood).enhance(.65)).enhance(.58)
    wood.save(out / 'floor.webp', quality=90)
