import { portrait } from './cizim/popeye.js';
import { tanks } from './config.js';
export const ink = '#102039',
  cream = '#fff4cd',
  gold = '#ffbc29';
export function canvas(w, h) {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  return a;
}
export function paint(c, color, width = 4, stroke = ink) {
  if (color) {
    c.fillStyle = color;
    c.fill();
  }
  if (width) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
export function box(c, x, y, w, h, r, color, l, s) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(c, color, l, s);
}
export function oval(c, x, y, w, h, color, l, s) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, 2 * Math.PI);
  paint(c, color, l, s);
}
export function poly(c, p, color, l, s) {
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  paint(c, color, l, s);
}
export function grad(c, y, h, a, b) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  return g;
}
function star(c, n, r, k, color, w) {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    let a = (i * Math.PI) / n,
      R = i % 2 ? k : r;
    p.push(Math.sin(a) * R, -Math.cos(a) * R);
  }
  poly(c, p, color, w);
}
function anchor(c) {
  oval(c, 0, -30, 10, 10, null, 8);
  c.beginPath();
  c.moveTo(0, -20);
  c.lineTo(0, 35);
  c.moveTo(-20, -11);
  c.lineTo(20, -11);
  c.moveTo(-31, 9);
  c.quadraticCurveTo(0, 58, 31, 9);
  paint(c, null, 9);
  for (const s of [-1, 1]) poly(c, [s * 37, 0, s * 17, 10, s * 37, 19], ink, 1);
}
function tank(c, i, type) {
  const d = i >> 2,
    col = tanks[type].color;
  c.save();
  c.rotate((d * Math.PI) / 2);
  for (let s of [-1, 1]) {
    c.save();
    c.translate(s * 39, 0);
    box(c, -14, -47, 28, 94, 11, '#27344c', 5);
    for (let y = -41 + (i % 4) * 3; y < 42; y += 13) {
      box(c, -12, y, 24, 8, 3, '#53647b', 2);
      box(c, -9, y + 1, 15, 2, 1, '#9fb3be', 0);
    }
    c.restore();
  }
  box(c, -36, -40, 72, 85, 12, grad(c, -40, 85, col, ink), 5);
  box(c, -34, -37, 68, 68, 10, col, 3);
  box(c, -30, -35, 57, 6, 3, '#ffffff88', 0);
  for (let s of [-1, 1]) {
    oval(c, s * 25, -27, 6, 6, cream, 3);
    box(c, s * 24 - 6, 30, 12, 6, 3, '#ff6040', 2);
  }
  const w = type === 4 ? 13 : 9;
  box(c, -w, -59, w * 2, 56, 4, '#6b8ba1');
  box(c, -w + 3, -55, 5, 43, 2, '#c6e6ea', 0);
  box(c, -w - 3, -62, w * 2 + 6, 14, 4, type === 4 ? '#ff9324' : gold);
  oval(c, 0, 6, 33, 28, grad(c, -23, 55, cream, col), 4);
  oval(c, 0, 4, 26, 20, ink, 3);
  c.restore();
  if (!type) return;
  // Bandana, eye patch, steel helmet and corsair hat.
  oval(c, 0, -4, 25, 26, type === 3 ? '#b5c8dc' : '#ffc084');
  oval(c, 0, 12, 23, 12, type === 2 ? '#a83e26' : '#412741', 3);
  box(c, -9, 8, 18, 6, 2, cream, 2);
  for (const s of [-1, 1]) {
    oval(c, 10 * s, -4, 5, 6, s === -1 && type === 2 ? ink : cream, 2);
    oval(c, 9 * s, -3, 2, 3, ink, 0);
    poly(c, [s * 3, -8, s * 18, -15, s * 17, -11], ink, 3);
  }
  if (type === 4) poly(c, [-34, -15, -40, -34, -20, -28, 0, -44, 20, -28, 40, -34, 34, -15], '#45294f');
  else {
    oval(c, 0, -22, 25, 13, col);
    box(c, -28, -23, 56, 10, 4, col, 3);
  }
  oval(c, 0, -23, 6, 6, cream, 2);
}
function can(c) {
  oval(c, 0, 41, 42, 10, '#9eb2ba');
  box(c, -41, -41, 82, 83, 5, grad(c, -40, 80, '#adf05e', '#228759'), 5);
  box(c, -38, -36, 10, 73, 4, '#ffffff55', 0);
  oval(c, 0, -40, 42, 11, '#ebf4df');
  oval(c, 0, -40, 32, 6, '#98b6ae', 2);
  oval(c, 0, 2, 30, 29, cream, 3);
  for (const s of [-1, 1]) {
    c.save();
    c.rotate(s * 0.6);
    oval(c, 0, -4, 10, 18, s === 1 ? '#42aa52' : '#89c538', 2);
    c.restore();
  }
  box(c, -2, 1, 4, 20, 1, '#176437', 0);
}
function power(c, i) {
  oval(c, 0, 0, 58, 58, '#e2792b', 5);
  oval(c, 0, -4, 55, 54, gold, 2);
  oval(c, 0, -5, 45, 45, cream, 3);
  if (!i) {
    c.scale(0.72, 0.72);
    can(c);
  }
  if (i === 1) anchor(c);
  if (i === 2) {
    oval(c, 0, 0, 36, 36, 'white', 6);
    box(c, -3, -28, 6, 31, 3, ink, 1);
    box(c, -3, -3, 24, 6, 3, ink, 1);
    oval(c, 0, 0, 6, 6, 'red', 2);
  }
  if (i === 3) {
    c.rotate(0.65);
    box(c, -5, -31, 10, 63, 4, '#a46231');
    box(c, -13, -41, 26, 15, 6, gold);
    poly(c, [-20, 6, 20, 6, 18, 28, 0, 42, -18, 28], '#9bbfd1');
  }
  if (i === 4) {
    poly(c, [0, -39, 34, -26, 27, 16, 0, 39, -27, 16, -34, -26], '#39badc');
    star(c, 5, 21, 10, cream, 2);
  }
  if (i === 5) {
    c.scale(0.84, 0.84);
    star(c, 4, 48, 20, '#ec4634', 4);
    box(c, -11, -35, 22, 70, 4, '#ec4634', 0);
    box(c, -35, -11, 70, 22, 4, '#ec4634', 0);
  }
}
function tile(c, i) {
  if (i === 0) {
    box(c, -64, -64, 128, 128, 6, '#923c29', 6);
    for (let y = -61; y < 60; y += 61) {
      box(c, -60, y, 120, 56, 6, grad(c, y, 56, '#ffb269', '#cc522d'), 4, '#753325');
      box(c, -53, y + 5, 87, 7, 3, '#ffd48a', 0);
    }
  }
  if (i === 1) {
    box(c, -63, -63, 126, 126, 8, '#536881');
    poly(c, [-59, -58, 59, -58, 42, -40, -42, 42, -59, 58], '#ecf9ff', 0);
    box(c, -43, -43, 86, 86, 7, grad(c, -38, 75, '#c7deeb', '#6989a5'), 3);
    for (const x of [-51, 51]) for (const y of [-51, 51]) oval(c, x, y, 6, 6, ink, 1);
  }
  if (i === 2 || i === 4) {
    box(c, -64, -64, 128, 128, 0, i === 2 ? '#147dab' : '#91e9eb', 0);
    for (let y = -46; y < 60; y += 34)
      for (let x = -48; x < 60; x += 48) {
        c.beginPath();
        c.moveTo(x - 12, y + 8);
        if (i === 2) c.quadraticCurveTo(x, y + 19, x + 17, y + 3);
        else c.lineTo(x + 5, y - 10);
        paint(c, null, 6, i === 2 ? '#61d4ea' : '#e6ffff');
      }
  }
  if (i === 3) {
    for (let j = 0; j < 16; j++) {
      const x = ((j * 73) % 102) - 51,
        y = 43 - Math.floor(j / 4) * 24;
      c.beginPath();
      c.moveTo(x, y + 21);
      c.quadraticCurveTo(x - 38, y - 3, x + 15, y - 40);
      c.quadraticCurveTo(x + 26, y + 1, x, y + 21);
      paint(c, j % 3 ? '#369a56' : '#81c248', 3, '#165448');
    }
  }
  if (i === 5) {
    c.scale(1.16, 1.16);
    can(c);
  }
}
function head(c, d) {
  c.scale(175, 175);
  portrait(c, d);
}
function burst(c, i) {
  c.rotate(i * 0.19);
  c.scale(0.48 + 0.09 * i, 0.48 + 0.09 * i);
  if (i > 4) {
    for (let j = 0; j < 7; j++) {
      c.rotate(0.898);
      oval(c, 0, 39, 12, 12, '#f7e2bd', 3);
    }
    return;
  }
  star(c, 11, 65, 33, '#ff5929', 4);
  star(c, 9, 48, 21, gold, 0);
  star(c, 8, 31, 16, cream, 0);
}
function flex(c, i) {
  c.rotate(-0.14 * i);
  oval(c, -10, 22, 35, 21, '#f7ad79');
  oval(c, 27, 5, 17, 41, '#ffc18a');
  box(c, 0, -48, 42, 30, 10, '#ffd3a3');
  for (let x = 8; x < 40; x += 9) box(c, x, -48, 8, 15, 4, '#f0a472', 2);
  c.translate(26, 6);
  c.scale(0.25, 0.25);
  anchor(c);
}
function shell(c, i) {
  oval(c, 0, 0, 48, 48, i ? '#ff4926' : '#ffcf32', 8);
  oval(c, -9, -10, 23, 23, cream, 0);
}
export const manifest = {
  player: [4, 4, tank],
  head: [4, 1, head],
  enemies: [4, 24, tank],
  explosions: [8, 1, burst],
  powers: [6, 1, power],
  tiles: [6, 1, tile],
  flex: [4, 1, flex],
  shells: [2, 1, shell],
};
export class Art {
  constructor() {
    this.image = canvas(128 * 12, 128 * 12);
    this.offset = {};
    this.pictures = {};
    this.loaded = new Set();
    let start = 0;
    for (const name in manifest) {
      this.offset[name] = start;
      const [w, h] = manifest[name];
      start += w * h;
      this.compile(name);
    }
  }
  compile(name, img) {
    const [w, h, draw] = manifest[name],
      c = this.image.getContext('2d');
    for (let i = 0; i < w * h; i++) {
      const k = this.offset[name] + i,
        x = (k % 12) * 128,
        y = Math.floor(k / 12) * 128;
      c.save();
      c.clearRect(x, y, 128, 128);
      c.beginPath();
      c.rect(x, y, 128, 128);
      c.clip();
      if (img) {
        const a = img.width / w,
          b = img.height / h;
        c.drawImage(img, (i % w) * a, Math.floor(i / w) * b, a, b, x, y, 128, 128);
      } else {
        c.translate(x + 64, y + 64);
        c.lineJoin = c.lineCap = 'round';
        draw(c, i % 16, name === 'enemies' ? 1 + Math.floor(i / 16) : 0);
      }
      c.restore();
    }
  }
  async loadPictures() {
    await Promise.all(
      ['menu', 'cover', 'lives', 'crushed'].map(async (name) => {
        const img = new Image();
        img.src = './assets/sprites/' + name + '.png';
        try {
          await img.decode();
          this.pictures[name] = img;
        } catch {}
      }),
    );
  }
  async load(progress) {
    let n = 0;
    const names = Object.keys(manifest);
    await Promise.all(
      names.map(async (name) => {
        const img = new Image();
        img.src = './assets/sprites/' + name + '.png';
        try {
          await img.decode();
          this.compile(name, img);
          this.loaded.add(name);
        } catch {}
        progress(++n / names.length);
      }),
    );
  }
  draw(c, name, i, x, y, size) {
    const k = this.offset[name] + i;
    c.drawImage(
      this.image,
      (k % 12) * 128,
      Math.floor(k / 12) * 128,
      128,
      128,
      x - size / 2,
      y - size / 2,
      size,
      size,
    );
  }
}
