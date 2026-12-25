// Popeye (1929 çizgi roman görünümü): beyaz denizci kepi, kısık göz, yarık koca çene, soğan burun,
// mısır koçanı pipo, ince üst kol + çapa dövmeli dev ön kol, koyu gömlek, kırmızı yaka, paçası bol pantolon.
// Üç bakış: yan (sağa bakar; sola için ayna), ön (aşağı), arka (yukarı). Parçalar ortak işlevlerden kurulur.

import {
  INK,
  LW,
  TAU,
  fs,
  ell,
  circ,
  rr,
  poly,
  blob,
  line,
  limb,
  shine,
  tone,
  vol,
  pBlob,
  pEll,
} from './lib.js';

const SKIN = '#f6c198',
  SKIN_D = '#e2a479',
  NOSE = '#f2a37e',
  NAVY = '#27325a',
  BLUE = '#4a82cf',
  BOOT = '#7a4623';
const WHITE = '#fbfbf6',
  RED = '#dc3a2f',
  GOLD = '#ffd34d',
  COB = '#dba244',
  STEEL = '#a9b6c4',
  GUN = '#cf3a2e',
  TATTOO = '#2b4c8c';
const THIN = LW * 0.6;

function cap(c, o, x, y, rot, w = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  if (o.helmet) {
    c.beginPath();
    c.ellipse(0, 0.02, 0.17 * w, 0.15, 0, Math.PI, TAU);
    c.closePath();
    fs(c, STEEL);
    rr(c, -0.2 * w, 0.0, 0.4 * w, 0.05, 0.022, tone(STEEL, -0.2));
    rr(c, -0.025, -0.13, 0.05, 0.14, 0.02, tone(STEEL, 0.3), THIN);
    shine(c, -0.07 * w, -0.07, 0.05, 0.022, 0.6, -0.4);
  } else {
    // "dixie cup" denizci kepi: tepe + yukarı kıvrık siper
    vol(
      c,
      pBlob([
        [-0.13 * w, -0.02],
        [-0.1 * w, -0.15],
        [0.09 * w, -0.16],
        [0.13 * w, -0.02],
      ]),
      WHITE,
      { x: 0, y: -0.08, r: 0.1 },
    );
    vol(
      c,
      pBlob([
        [-0.19 * w, 0.03],
        [-0.18 * w, -0.05],
        [0, -0.075],
        [0.18 * w, -0.05],
        [0.19 * w, 0.03],
        [0, 0.055],
      ]),
      WHITE,
      { x: 0, y: -0.01, r: 0.12 },
    );
    line(c, -0.14 * w, 0.0, 0.14 * w, 0.0, '#c3ccd8', 0.013);
  }
  c.restore();
}

function pipe(c, x, y, a, o) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  line(c, 0, 0, 0.14, 0, INK, 0.052);
  line(c, 0, 0, 0.14, 0, '#a06030', 0.022);
  rr(c, 0.11, -0.085, 0.08, 0.1, 0.018, COB);
  line(c, 0.115, -0.05, 0.185, -0.05, tone(COB, -0.3), 0.012);
  line(c, 0.115, -0.02, 0.185, -0.02, tone(COB, -0.3), 0.012);
  rr(c, 0.105, -0.1, 0.09, 0.025, 0.01, tone(COB, -0.35), THIN);
  c.restore();
  if (o.time !== undefined && !o.dead) {
    const px = x + Math.cos(a) * 0.15 + Math.sin(a) * 0.1,
      py = y + Math.sin(a) * 0.15 - Math.cos(a) * 0.1;
    for (let i = 0; i < 2; i++) {
      const t = (o.time * 0.7 + i * 0.5) % 1;
      c.globalAlpha = 0.55 * (1 - t);
      circ(c, px + Math.sin(t * 5 + i) * 0.025, py - 0.03 - t * 0.16, 0.02 + t * 0.026, '#ffffff', 0);
      c.globalAlpha = 1;
    }
  }
}

function xEye(c, x, y) {
  line(c, x - 0.03, y - 0.03, x + 0.03, y + 0.03, INK, 0.03);
  line(c, x + 0.03, y - 0.03, x - 0.03, y + 0.03, INK, 0.03);
}

// ---------- yan ----------
function headSide(c, o) {
  // kulak
  circ(c, -0.075, -0.17, 0.045, SKIN_D, LW);
  c.beginPath();
  c.arc(-0.07, -0.17, 0.02, 0.6, 4);
  c.lineWidth = 0.012;
  c.strokeStyle = tone(SKIN_D, -0.35);
  c.stroke();
  // kafa + öne çıkık çene tek kütle
  vol(
    c,
    pBlob([
      [-0.17, -0.2],
      [-0.13, -0.35],
      [0.02, -0.39],
      [0.14, -0.33],
      [0.17, -0.23],
      [0.2, -0.14],
      [0.285, -0.075],
      [0.25, 0.03],
      [0.12, 0.05],
      [-0.03, 0.0],
      [-0.14, -0.08],
    ]),
    SKIN,
    { x: 0.03, y: -0.17, r: 0.2 },
  );
  circ(c, 0.05, -0.12, 0.035, 'rgba(240,120,105,0.4)', 0);
  // pipo ağzın köşesinde
  pipe(c, 0.2, -0.075, -0.22, o);
  // ağız + çene yarığı
  c.beginPath();
  c.moveTo(0.1, -0.055);
  c.quadraticCurveTo(0.17, -0.03, 0.235, -0.085);
  c.lineWidth = 0.028;
  c.strokeStyle = INK;
  c.stroke();
  c.beginPath();
  c.arc(0.085, -0.07, 0.04, 0.7, 2.2);
  c.lineWidth = 0.018;
  c.stroke();
  c.beginPath();
  c.arc(0.245, -0.005, 0.028, 2.2, 4.2);
  c.lineWidth = 0.016;
  c.strokeStyle = tone(SKIN, -0.35);
  c.stroke();
  // soğan burun
  vol(c, pEll(0.215, -0.2, 0.07, 0.06), NOSE, { x: 0.215, y: -0.2, r: 0.065 });
  // göz + kaş
  if (o.dead) xEye(c, 0.09, -0.245);
  else {
    ell(c, 0.092, -0.245, 0.04, 0.05, '#ffffff', THIN);
    circ(c, 0.105, -0.24, 0.022, INK, 0);
    circ(c, 0.098, -0.25, 0.008, '#ffffff', 0);
    line(c, 0.03, -0.31, 0.15, -0.295, INK, 0.036);
  }
  cap(c, o, -0.015, -0.345, -0.16);
}

function headFront(c, o) {
  for (const s of [-1, 1]) {
    circ(c, s * 0.175, -0.19, 0.045, SKIN_D, LW);
    c.beginPath();
    c.arc(s * 0.175, -0.19, 0.02, s > 0 ? -1.2 : 1.9, s > 0 ? 1.2 : 4.3);
    c.lineWidth = 0.012;
    c.strokeStyle = tone(SKIN_D, -0.35);
    c.stroke();
  }
  // çene kafadan geniş
  vol(
    c,
    pBlob([
      [-0.165, -0.24],
      [-0.12, -0.38],
      [0, -0.4],
      [0.12, -0.38],
      [0.165, -0.24],
      [0.2, -0.1],
      [0.13, 0.04],
      [0, 0.07],
      [-0.13, 0.04],
      [-0.2, -0.1],
    ]),
    SKIN,
    { x: 0, y: -0.15, r: 0.2 },
  );
  for (const s of [-1, 1]) circ(c, s * 0.12, -0.13, 0.035, 'rgba(240,120,105,0.4)', 0);
  pipe(c, 0.075, -0.045, 0.2, o);
  if (o.dead) {
    xEye(c, -0.085, -0.26);
    xEye(c, 0.085, -0.26);
    ell(c, -0.01, -0.05, 0.035, 0.04, INK, 0);
  } else {
    // sol göz açık, sağ göz kısık
    ell(c, -0.085, -0.26, 0.042, 0.05, '#ffffff', THIN);
    circ(c, -0.08, -0.255, 0.023, INK, 0);
    circ(c, -0.088, -0.265, 0.008, '#ffffff', 0);
    c.beginPath();
    c.arc(0.085, -0.275, 0.04, 0.35, Math.PI - 0.35);
    c.lineWidth = 0.028;
    c.strokeStyle = INK;
    c.stroke();
    line(c, -0.14, -0.325, -0.035, -0.31, INK, 0.034);
    line(c, 0.035, -0.3, 0.14, -0.325, INK, 0.034);
    // çarpık sırıtış
    c.beginPath();
    c.moveTo(-0.09, -0.06);
    c.quadraticCurveTo(0.0, -0.005, 0.1, -0.055);
    c.lineWidth = 0.028;
    c.strokeStyle = INK;
    c.stroke();
    c.beginPath();
    c.arc(-0.1, -0.07, 0.03, 1.0, 2.6);
    c.lineWidth = 0.018;
    c.stroke();
  }
  line(c, 0, 0.025, 0, 0.055, tone(SKIN, -0.35), 0.016);
  vol(c, pEll(0.0, -0.165, 0.062, 0.058), NOSE, { x: 0, y: -0.165, r: 0.06 });
  cap(c, o, 0, -0.355, -0.07, 1.02);
}

function rear(c, o) {
  for (const s of [-1, 1]) circ(c, s * 0.175, -0.19, 0.045, SKIN_D, LW);
  vol(
    c,
    pBlob([
      [-0.165, -0.24],
      [-0.12, -0.38],
      [0, -0.4],
      [0.12, -0.38],
      [0.165, -0.24],
      [0.17, -0.1],
      [0.1, 0.02],
      [0, 0.04],
      [-0.1, 0.02],
      [-0.17, -0.1],
    ]),
    SKIN,
    { x: 0, y: -0.15, r: 0.2 },
  );
  line(c, -0.07, -0.06, 0.07, -0.06, tone(SKIN, -0.28), 0.016);
  line(c, -0.05, -0.02, 0.05, -0.02, tone(SKIN, -0.28), 0.014);
  cap(c, o, 0, -0.34, 0.05, 1.05);
}
export function portrait(c, d) {
  c.save();
  c.scale(d === 3 ? -1 : 1, 1);
  c.translate(d % 2 ? -0.09 : 0, 0.22);
  (d === 0 ? rear : d === 2 ? headFront : headSide)(c, {});
  c.restore();
}
