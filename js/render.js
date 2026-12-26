import { seeded } from './cizim/lib.js';
import { C, tanks } from './config.js';
import { canvas, oval, box, poly, grad, ink, cream, gold, paint } from './sprites.js';
const S = C.cell,
  W = S * C.cols,
  H = S * C.rows;
export function cover(c, art, picture = 'menu') {
  c.lineJoin = c.lineCap = 'round';
  c.fillStyle = grad(c, 0, 470, '#1aa8c9', '#fff0aa');
  c.fillRect(0, 0, 1280, 720);
  c.save();
  c.translate(318, 311);
  for (let i = 0; i < 23; i++) {
    c.rotate((Math.PI * 2) / 23);
    poly(c, [0, 0, -80, -740, 65, -740], '#fffbd52c', 0);
  }
  oval(c, 0, 0, 235, 235, '#ffe598', 0);
  c.restore();
  for (let i = 0; i < 8; i++) {
    let x = i * 184 - 32,
      y = 87 + ((i * 139) % 275);
    for (let j = 0; j < 5; j++) oval(c, x + j * 43, y, 58, 16 + 37 * Math.sin(j * 0.78), '#fff9de', 0);
  }
  // Distant headlands and lighthouse
  poly(c, [0, 315, 90, 356, 160, 350, 270, 440, 0, 460], '#388192', 0);
  poly(c, [960, 460, 1140, 332, 1190, 338, 1280, 263, 1280, 470], '#358898', 0);
  c.save();
  c.translate(1175, 239);
  poly(c, [-23, 0, 23, 0, 37, 111, -37, 111], cream, 5);
  poly(c, [-27, 32, 27, 13, 31, 45, -31, 68], '#ec5b38', 0);
  box(c, -22, -41, 44, 38, 3, gold);
  poly(c, [-38, -40, 0, -71, 38, -40], '#ec5b38');
  box(c, -36, -8, 72, 11, 3, ink);
  c.restore();
  for (const [x, y] of [
    [515, 89],
    [572, 59],
    [91, 209],
    [1100, 95],
  ]) {
    c.beginPath();
    c.moveTo(x - 20, y - 8);
    c.quadraticCurveTo(x - 6, y - 8, x, y + 6);
    c.quadraticCurveTo(x + 8, y - 8, x + 19, y - 7);
    paint(c, null, 5);
  }
  c.fillStyle = grad(c, 419, 300, '#1dabb9', '#073453');
  c.fillRect(0, 419, 1280, 301);
  for (let i = 0; i < 70; i++)
    box(c, (i * 271) % 1260, 422 + ((i * 49) % 289), 23 + (i % 5) * 13, 4 + (i % 4), 3, '#c7ffef70', 0);
  for (let i = 0; i < 14; i++) oval(c, 48 * i, 514 + 61 * Math.sin(i * 1.2), 46, 38, '#f6ffef', 0);
  const hero = art.pictures[picture] || art.pictures.menu || art.pictures.cover;
  if (hero) {
    const scale = Math.min(620 / hero.width, 595 / hero.height);
    const w = hero.width * scale,
      h = hero.height * scale;
    c.drawImage(hero, 316 - w / 2, 645 - h, w, h);
  } else {
    // Riveted tank in three-quarter profile
    c.save();
    c.translate(305, 442);
    c.rotate(-0.12);
    box(c, -252, 3, 504, 188, 89, '#253450', 14);
    box(c, -229, 24, 458, 145, 72, '#617e8c', 7);
    for (let i = -2; i <= 2; i++) {
      oval(c, i * 87, 99, 44, 45, '#213a53', 7);
      oval(c, i * 87, 99, 31, 32, '#429eac', 5);
      oval(c, i * 87, 99, 12, 12, gold, 5);
    }
    for (let i = -4; i < 5; i++) box(c, i * 41 - 14, 172, 29, 19, 5, '#475e70', 4);
    poly(
      c,
      [-263, 44, -200, -76, 162, -76, 257, 38, 249, 62, -255, 62],
      grad(c, -80, 145, '#65eff1', '#1279a3'),
      12,
    );
    box(c, -269, 37, 534, 28, 11, '#1e4e69', 8);
    for (let x = -220; x <= 220; x += 44) oval(c, x, 50, 6, 6, '#91bbc8', 2);
    for (let x of [-181, 175]) {
      oval(c, x, -3, 28, 28, gold, 7);
      oval(c, x - 6, -10, 11, 10, cream, 0);
    }
    box(c, -139, -147, 277, 142, 48, grad(c, -150, 142, '#8cfcff', '#13709e'), 11);
    oval(c, -5, -145, 115, 28, ink, 9);
    box(c, -66, -225, 135, 92, 28, '#283354', 8);
    poly(c, [-49, -208, -170, -264, -145, -216, -183, -198, -69, -178], '#ef4827', 7);
    art.draw(c, 'head', 1, 8, -255, 332);
    art.draw(c, 'flex', 2, -100, -152, 143);
    c.save();
    c.translate(93, -91);
    c.rotate(-0.22);
    box(c, 0, -31, 221, 62, 12, grad(c, -31, 62, '#86c5d1', '#294664'), 9);
    box(c, 170, -50, 75, 100, 12, grad(c, -53, 106, '#ffe17f', '#e26e23'), 9);
    oval(c, 242, 0, 21, 49, '#526079', 8);
    oval(c, 244, 0, 12, 34, ink, 0);
    c.restore();
    oval(c, 0, -11, 51, 51, cream, 8);
    art.draw(c, 'powers', 1, 0, -11, 96);
    c.restore();
  }
  for (let i = 0; i < 15; i++) oval(c, i * 47, 702 + Math.cos(i) * 25, 54, 36, '#50c9ca', 0);
  c.save();
  c.translate(891, 189);
  c.rotate(-0.056);
  c.textAlign = 'center';
  for (let i = 0; i < 2; i++) {
    const word = i ? 'TANK' : 'POPEYE',
      y = i ? 157 : 0;
    c.font = (i ? 206 : 149) + 'px Lilita, sans-serif';
    c.lineWidth = 22;
    c.strokeStyle = ink;
    c.strokeText(word, 0, y + 10, 535);
    c.lineWidth = 16;
    c.strokeText(word, 0, y, 535);
    c.fillStyle = i ? '#b84a24' : '#8acbd4';
    c.fillText(word, 0, y + 7, 535);
    c.fillStyle = i ? grad(c, 24, 132, '#ffed74', '#ff9622') : cream;
    c.fillText(word, 0, y, 535);
  }
  c.restore();
}
// Build a single weathered dock surface. Wall updates reuse these pixels.
function dock() {
  const floor = canvas(W, H),
    c = floor.getContext('2d'),
    random = seeded(1929);
  c.fillStyle = '#b48b5c';
  c.fillRect(0, 0, W, H);
  for (let row = 0; row < C.rows; row++) {
    const y = row * S;
    for (let x = -((row * 3) % 5) * S; x < W; x += S * 5) {
      const width = S * 5 - 1;
      c.fillStyle = grad(c, y, S, '#ebc88c', random() > 0.5 ? '#d7ae74' : '#deb67f');
      c.fillRect(x, y, width, S - 1);
      c.fillStyle = '#fff4c579';
      c.fillRect(x, y, width, 2);
      for (let i = 0; i < 18; i++) {
        const ax = x + random() * width,
          ay = y + 5 + random() * (S - 10),
          end = Math.min(ax + 15 + random() * 115, x + width);
        c.beginPath();
        c.moveTo(ax, ay);
        c.quadraticCurveTo((ax + end) / 2, ay + random() * 6 - 3, end, ay);
        paint(c, null, random() + 0.45, i % 2 ? '#87512e20' : '#fff3b736');
      }
      for (const dy of [9, S - 10]) oval(c, x + 8, y + dy, 1.8, 1.8, '#81543465', 0);
      if (random() < 0.52)
        oval(c, x + 30 + random() * (width - 60), y + S / 2, 8, 2.5, '#85502714', 1, '#78432121');
    }
  }
  for (let n = 0; n < 12500; n++) {
    c.fillStyle = n % 2 ? '#fff8bf50' : '#8b562331';
    c.fillRect(random() * W, random() * H, random() * 2 + 0.5, 1);
  }
  return floor;
}
export class Renderer {
  constructor(ctx, art) {
    this.c = ctx;
    this.art = art;
    this.floor = dock();
    this.back = canvas(W, H);
    this.grass = canvas(W, H);
  }
  field(m) {
    const c = this.back.getContext('2d'),
      g = this.grass.getContext('2d');
    this.map = m;
    this.version = m.revision;
    g.clearRect(0, 0, W, H);
    c.drawImage(this.floor, 0, 0);
    for (let i = 0; i < m.type.length; i++) {
      const x = ((i % C.cols) + 0.5) * S,
        y = (Math.floor(i / C.cols) + 0.5) * S,
        t = m.type[i];
      if (t === 'b' && this.art.loaded.has('tiles')) {
        // Keep the full brick pattern continuous as each quadrant breaks away.
        c.save();
        c.beginPath();
        for (let q = 0; q < 4; q++)
          if (m.mask[i] & (1 << q))
            c.rect(x - S / 2 + ((q % 2) * S) / 2, y - S / 2 + ((q >> 1) * S) / 2, S / 2, S / 2);
        c.clip();
        this.art.draw(c, 'tiles', 0, x, y, S);
        c.restore();
      } else if (t === 'b') {
        for (let j = 0; j < 4; j++)
          if (m.mask[i] & (1 << j))
            this.art.draw(
              c,
              'tiles',
              0,
              x + (((j % 2) - 0.5) * S) / 2,
              y + (((j >> 1) - 0.5) * S) / 2,
              S / 2,
            );
      } else if (t === 'H' && m.crushed && this.art.pictures.crushed) {
        c.drawImage(this.art.pictures.crushed, x - S / 2, y - S / 2, S, S);
      } else if (t !== '.')
        this.art.draw(
          t === 'g' ? g : c,
          'tiles',
          'bswgiH'.indexOf(t),
          x,
          y,
          t === 'g' ? S + 5 : t === 'H' ? S + 4 : S + 1,
        );
    }
    for (const p of C.ports) poly(c, [p * S + 12, 3, p * S + 40, 3, p * S + 26, 16], '#ff7349', 2);
  }
  draw(game) {
    const c = this.c,
      a = this.art,
      m = game.map;
    if (this.map !== m || this.version !== m.revision) this.field(m);
    c.drawImage(this.back, 0, 0);
    const blink = Math.floor(game.time / C.blink) % 2;
    for (let i = 0; i < game.units.length; i++) {
      const t = game.units[i];
      if (!t.active) continue;
      const x = (t.x + 0.5) * S,
        y = (t.y + 0.5) * S;
      oval(c, x, y + 8, 23, 20, '#45261f55', 0);
      if (t.shield > 0 || (t.flash && blink) || (i && game.freeze > 0))
        oval(
          c,
          x,
          y,
          26,
          26,
          t.flash && blink ? '#ffe34c' : '#40edff66',
          3,
          t.flash ? '#ff4620' : blink ? cream : '#37ffff',
        );
      if (t.hurt > 0 || (t.flash && blink)) c.globalAlpha = 0.65;
      const spec = tanks[t.type];
      a.draw(
        c,
        i ? 'enemies' : 'player',
        (i ? (t.type - 1) * 16 : 0) + t.d * 4 + (Math.floor(t.walk) % 4),
        x,
        y,
        S * 1.19 * (spec.scale || 1),
      );
      c.globalAlpha = 1;
      if (!i) {
        // Ekipli Popeye tank görseli yüklenmediyse kodla çizilen baş kapağa konur.
        if (!a.loaded.has('player')) {
          const size = 37 * C.headScale;
          a.draw(c, 'head', t.d, x, Math.max(size * 0.46, y - size * 0.18), size);
        }
        if (game.flex > 0) {
          const phase = 1 - game.flex / C.flex;
          a.draw(c, 'flex', Math.floor(phase * 12) % 4, x + 19, y - 18, 44);
          if (phase < 0.5) a.draw(c, 'powers', 0, x - 20 + 40 * phase, y - 15, 31 - 38 * phase);
        }
      }
      if (i && spec.boss) {
        // Boss can çubuğu
        const w = S * 1.3,
          top = y - S * 0.95;
        box(c, x - w / 2, top, w, 8, 3, '#2a1010cc', 2);
        box(c, x - w / 2 + 2, top + 2, (w - 4) * Math.max(0, t.hp / spec.hp), 4, 2, '#ff5a2a', 0);
      } else if (i && spec.hp > 1)
        for (let j = 0; j < t.hp; j++) box(c, x - 15 + j * 8, y + 18, 7, 5, 1, cream, 1);
    }
    c.drawImage(this.grass, 0, 0);
    for (let i = 0; i < game.items.length; i++) {
      const b = game.items[i];
      if (b.active && (blink || b.life > C.warning))
        a.draw(c, 'powers', b.id, (b.x + 0.5) * S, (b.y + 0.5) * S + Math.sin(game.time * 6) * 3, 47);
    }
    for (let i = 0; i < game.shots.length; i++) {
      const p = game.shots[i];
      if (!p.active) continue;
      c.save();
      c.translate((p.x + 0.5) * S, (p.y + 0.5) * S);
      c.rotate((p.d * Math.PI) / 2);
      a.draw(c, 'shells', +p.enemy, 0, 0, p.steel ? 20 : 15);
      c.restore();
    }
    for (let i = 0; i < game.effects.length; i++) {
      const f = game.effects[i];
      if (!f.active) continue;
      const k = Math.min(7, Math.floor((f.age / C.burst) * 8));
      a.draw(
        c,
        'explosions',
        f.kind === 1 ? 7 - k : k,
        (f.x + 0.5) * S,
        (f.y + 0.5) * S,
        f.kind === 2 ? 30 : 83,
      );
    }
  }
}
