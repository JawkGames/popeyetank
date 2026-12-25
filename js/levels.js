import { C } from './config.js';
// Her plan 10 satır. Harfler sol yarı ve orta sütunu tarif eder.
// Çift koridor, siper, rıhtım, ada, buz ve sazlık desenleri.
const strips = {
  a: '.b..b..b.',
  b: '.b..g..b.',
  c: '.bb...bb.',
  d: '...bbb...',
  e: '..s...s..',
  f: '..g.g.g..',
  g: '.gg...gg.',
  h: '..ww.ww..',
  i: '..ii.ii..',
  j: '...b.b..s',
  k: '.s..b..s.',
  l: '..bbb...b',
  m: '..b...b..',
  n: '.w..g..w.',
  o: '.w.b.b.w.',
  p: '.b.s.s.b.',
  q: '...ggg..b',
  r: '.ib...bi.',
  s: '..s.b.s..',
  t: '.b..w..b.',
  u: '..gwwwg..',
  v: '...i.i..b',
  w: '.bb.g.bb.',
  x: '.s.b.b.s.',
  y: '..b.g.b.s',
  z: '...sss...',
  '-': '.........',
};
export const levels = [
  'ab-fc-damg',
  'cme-d-gha-',
  'gf-jp-jfgc',
  'nto-c-ekmg',
  'iir-d-rvig',
  'bks-g-hmjc',
  'qmd-n-ocge',
  'l-gxj-xg-l',
  'pah-a-hapf',
  'w-gz-fgmwc',
  'eiv-r-dirm',
  'omb-f-qbmo',
  's-cng-nc-s',
  'uv-ae-avug',
  'gyj-p-jygm',
  'rx-fh-fxri',
  'mld-g-dlmq',
  'kw-nu-nwkg',
  'h-epj-pe-h',
  'vr-gs-grvi',
  'xym-c-myxg',
  'nbt-e-tbng',
  'fgq-z-qgfc',
  'j-pih-ip-j',
  'oe-gw-geof',
  'izm-b-mzig',
  'wy-hk-hywm',
  'tq-sr-sqtc',
  'lvx-u-xvlg',
  'sm-og-omsf',
  'pn-yz-ynpg',
  'xur-k-ruxt',
];
export function layout(stage) {
  let out = '.'.repeat(C.cols);
  const plan = levels[stage - 1];
  for (let y = 0; y < 10; y++) {
    let half;
    if (plan) half = strips[plan[y]];
    else {
      const keys = 'abcdfgijklmpqrvwxy';
      half = strips[keys[Math.floor(Math.random() * keys.length)]];
      const r = Math.random();
      if (y % 2)
        half = r < C.steelChance ? strips.z : r < C.steelChance + C.waterChance ? strips.h : strips['-'];
    }
    out += half + half.slice(0, -1).split('').reverse().join('');
  }
  return out + '.......bbb.......' + '.......bHb.......';
}
