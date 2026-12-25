// npm run sprites -- items.png tanks.png hero.png
// Purely offline build tool. Only explicitly selected PNGs are copied into the repository.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { copyFile, mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';

const root = fileURLToPath(new URL('../assets/', import.meta.url));
const src = join(root, 'src'),
  out = join(root, 'sprites'),
  size = 128;

const args = process.argv.slice(2);
if (args[0] === '--recent') {
  const dir = args[1] || join(homedir(), 'Downloads');
  const list = [];
  for (const file of await readdir(dir)) {
    if (!/\.png$/i.test(file)) continue;
    const path = join(dir, file),
      meta = await stat(path);
    const time = Math.max(meta.birthtimeMs, meta.mtimeMs);
    if (Date.now() - time < 3600000 && meta.isFile()) list.push({ time, path });
  }
  for (const { time, path } of list.sort((a, b) => b.time - a.time))
    console.log(new Date(time).toISOString(), path);
  process.exit(0);
}
const legacy = args.length === 4;
const inputs = legacy ? ['items', 'tanks', 'crew', 'sailor'] : ['items', 'tanks', 'hero'];
if (args.length && args.length !== inputs.length)
  throw Error('Expected items, tanks, hero or items, tanks, crew, sailor');
await mkdir(src, { recursive: true });
await mkdir(out, { recursive: true });
const spec = JSON.parse(await readFile(join(src, 'layout.json'), 'utf8'));
const transparent = { r: 0, g: 0, b: 0, alpha: 0 };
const blank = (width, height) => sharp({ create: { width, height, channels: 4, background: transparent } });
const png = (image) => image.png({ compressionLevel: 9 }).toBuffer();

// Estimate one or two matte colours from edge pixels. Only edge-connected
// regions get erased, preserving white hats and highlights inside outlines.
function clearMatte(buf, w, h) {
  const count = w * h,
    edge = [],
    bins = new Map();
  for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) edge.push(y * w, y * w + w - 1);
  let opaque = 0;
  for (const i of edge) {
    const p = i * 4;
    if (buf[p + 3] < 245) continue;
    opaque++;
    const key = (buf[p] >> 4) * 256 + (buf[p + 1] >> 4) * 16 + (buf[p + 2] >> 4);
    const bin = bins.get(key) || [0, 0, 0, 0];
    bin[3]++;
    for (let j = 0; j < 3; j++) bin[j] += buf[p + j];
    bins.set(key, bin);
  }
  if (opaque < edge.length * 0.6) return;
  const ranked = [...bins.values()].sort((a, b) => b[3] - a[3]);
  const colors = [];
  for (const bin of ranked) {
    if (bin[3] < opaque * 0.065 || colors.length === 2) break;
    const rgb = bin.slice(0, 3).map((v) => v / bin[3]);
    if (colors.length) {
      const neutral = (v) => Math.max(...v) - Math.min(...v) < 22;
      if (!neutral(rgb) || !neutral(colors[0]) || Math.abs(rgb[0] - colors[0][0]) > 100) continue;
    }
    colors.push(rgb);
  }
  if (!colors.length) return;
  const seen = new Uint8Array(count),
    queue = new Uint32Array(count);
  let tail = 0;
  function enqueue(i) {
    if (seen[i]) return;
    seen[i] = 1;
    const p = 4 * i;
    if (
      buf[p + 3] &&
      !colors.some(
        (rgb) =>
          Math.max(Math.abs(buf[p] - rgb[0]), Math.abs(buf[p + 1] - rgb[1]), Math.abs(buf[p + 2] - rgb[2])) <=
          spec.tolerance,
      )
    )
      return;
    buf[p + 3] = 0;
    queue[tail++] = i;
  }
  for (const i of edge) enqueue(i);
  for (let q = 0; q < tail; q++) {
    const i = queue[q];
    if (i % w) enqueue(i - 1);
    if (i % w !== w - 1) enqueue(i + 1);
    if (i >= w) enqueue(i - w);
    if (i < count - w) enqueue(i + w);
  }
}
async function split(path, n, layout) {
  const image = sharp(path).toColourspace('srgb').ensureAlpha();
  const { width, height, format } = await image.metadata();
  if (format !== 'png' || width < n || height < n) throw Error('Invalid PNG: ' + path);
  // Irregular gutters can be tuned per column for long gun barrels.
  const grid = layout?.width === width && layout.height === height ? layout : null;
  const sheet = [];
  for (let i = 0; i < n * n; i++) {
    const x = i % n,
      y = Math.floor(i / n);
    const xs = grid?.x,
      ys = grid?.columns?.[x] ?? grid?.y;
    const left = xs?.[x] ?? Math.round((width * x) / n),
      top = ys?.[y] ?? Math.round((height * y) / n);
    const w = (xs?.[x + 1] ?? Math.round((width * (x + 1)) / n)) - left,
      h = (ys?.[y + 1] ?? Math.round((height * (y + 1)) / n)) - top;
    const pixels = await image.clone().extract({ left, top, width: w, height: h }).raw().toBuffer();
    clearMatte(pixels, w, h);
    let l = w,
      t = h,
      r = -1,
      b = -1;
    for (let p = 0; p < w * h; p++) {
      if (pixels[p * 4 + 3] < spec.alpha) continue;
      const px = p % w,
        py = Math.floor(p / w);
      l = Math.min(l, px);
      r = Math.max(r, px);
      t = Math.min(t, py);
      b = Math.max(b, py);
    }
    if (r < 0) {
      sheet.push(null);
      continue;
    }
    const crop = sharp(pixels, { raw: { width: w, height: h, channels: 4 } }).extract({
      left: l,
      top: t,
      width: r - l + 1,
      height: b - t + 1,
    });
    sheet.push(await png(crop));
  }
  return sheet;
}
async function fit(buffer, extent = size, fill = false) {
  if (!buffer) throw Error('Missing sprite. Check assets/src/layout.json and source sheets.');
  return png(
    sharp(buffer).resize(extent, extent, { fit: fill ? 'fill' : 'contain', background: transparent }),
  );
}
const outputs = new Map();
async function pack(name, columns, cells) {
  const parts = cells.map((input, i) => ({
    input,
    left: (i % columns) * size,
    top: Math.floor(i / columns) * size,
  }));
  outputs.set(
    name,
    await png(blank(columns * size, Math.ceil(cells.length / columns) * size).composite(parts)),
  );
}
async function recolor(input, color) {
  // Lift the dark brute's midtones before tinting, keeping the outline dark.
  return png(sharp(input).modulate({ brightness: 1.28 }).tint(color));
}
async function hatch(input, d) {
  const [x, y, rx, ry] = spec.hatches[d];
  const svg = Buffer.from(`<svg width="128" height="128" xmlns="http://www.w3.org/2000/svg">
 <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#3e8294" stroke="#132439" stroke-width="4"/>
 <ellipse cx="${x}" cy="${y}" rx="${rx - 5}" ry="${ry - 5}" fill="#14273a" stroke="#99c6c8" stroke-width="2"/></svg>`);
  return png(sharp(input).composite([{ input: svg }]));
}
// A moving glint across the two tread strips leaves the hatch and gun untouched.
async function tracks(input, dir, phase) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const cross = Math.abs((dir % 2 ? y : x) - 64);
      const along = (dir % 2 ? x : y) - 64;
      if (cross < 32 || cross > 46 || Math.abs(along) > 32) continue;
      const angle = (((dir === 0 || dir === 3 ? along : -along) + phase * 4) * Math.PI) / 8;
      const light = Math.round(
        16 * Math.cos(angle) * Math.min(1, (cross - 32) / 4, (46 - cross) / 4, (32 - Math.abs(along)) / 5),
      );
      const p = 4 * (y * size + x);
      if (data[p + 3] < 240 || data[p + 1] < 20) continue;
      for (let k = p; k < p + 3; k++) data[k] = Math.max(0, Math.min(255, data[k] + light));
    }
  return png(sharp(data, { raw: info }));
}
async function tanks(sheet) {
  const player = [],
    enemies = [];
  for (let type = 0; type < 5; type++)
    for (let d = 0; d < 4; d++) {
      const row = type === 4 ? 1 : type;
      let tank = await fit(sheet[row * 4 + d]);
      if (type === 0 && legacy) tank = await hatch(tank, d);
      if (type === 4) tank = await recolor(tank, '#f22baf');

      for (let frame = 0; frame < 4; frame++) (type ? enemies : player).push(await tracks(tank, d, frame));
    }
  await pack('player', 4, player);
  await pack('enemies', 4, enemies);
}
async function items(sheet) {
  const cells = await Promise.all(sheet.map((s, i) => fit(s, size, i < 3 || i === 4)));
  await pack('tiles', 6, cells.slice(0, 6));
  await pack('crushed', 1, [cells[6]]);
  await pack('powers', 6, cells.slice(7, 13));
  await pack('shells', 2, [cells[13], await recolor(cells[13], '#ff6137')]);
  const frames = [];
  for (const [index, extent, opacity] of [
    [14, 50, 1],
    [14, 75, 1],
    [14, 100, 1],
    [15, 110, 1],
    [15, 128, 1],
    [15, 124, 0.8],
    [15, 116, 0.5],
    [15, 106, 0.2],
  ]) {
    const scaled = await fit(sheet[index], extent);
    const pos = Math.floor((size - extent) / 2);
    const frame = await png(blank(size, size).composite([{ input: scaled, left: pos, top: pos }]));
    frames.push(await png(sharp(frame).linear([1, 1, 1, opacity], [0, 0, 0, 0])));
  }
  await pack('explosions', 8, frames);
}
const paths = inputs.map((name, i) => (args.length ? resolve(args[i]) : join(src, name + '.png')));
await items(await split(paths[0], 4, legacy ? null : spec.items));
await tanks(await split(paths[1], 4, legacy ? null : spec.tanks));
if (legacy) {
  const crew = await split(paths[2], 3),
    sailor = await split(paths[3], 3);
  outputs.set('menu', await fit(crew[spec.menu], 640));
  outputs.set('cover', await fit(sailor[spec.cover], 640));
  outputs.set('lives', await fit(sailor[spec.lives]));
} else {
  const hero = sharp(paths[2]);
  const { width, height, format } = await hero.metadata();
  if (format !== 'png') throw Error('Hero must be PNG');
  const wide = await hero
    .clone()
    .resize({ width: 960, withoutEnlargement: true })
    .png({ palette: true, effort: 8, dither: 0.3 })
    .toBuffer();
  outputs.set('menu', wide);
  outputs.set('cover', wide);
  const { left, top, width: w, height: h, outline } = spec.portrait;
  const mask = Buffer.from(
    `<svg width="${w}" height="${h}" viewBox="${left} ${top} ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path fill="white" d="${outline}"/></svg>`,
  );
  const face =
    width === 1402 && height === 1122
      ? await png(
          hero
            .clone()
            .extract({ left, top, width: w, height: h })
            .composite([{ input: mask, blend: 'dest-in' }]),
        )
      : wide;
  outputs.set('lives', await fit(face));
}
for (const [i, name] of inputs.entries()) {
  const dest = join(src, name + '.png');
  if (paths[i] !== dest) await copyFile(paths[i], dest);
}
for (const [name, data] of outputs) await writeFile(join(out, name + '.png'), data);
console.log(outputs.size + ' PNG files written to ' + out);
