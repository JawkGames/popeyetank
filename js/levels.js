import { C,bossIndex } from './config.js';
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
// Deterministic original-classic arenas: no base in every fifth boss encounter.
export function bossLayout(stage) {
  const cells=Array(C.cols*C.rows).fill('.');
  const kind=bossIndex(stage);
  const put=(x,y,t)=>{cells[y*C.cols+x]=t};
  for(const [x,y] of [[3,3],[4,3],[12,3],[13,3],[3,8],[4,8],[12,8],[13,8]])put(x,y,'s');
  for(const [x,y] of [[6,5],[10,5],[6,9],[10,9]])put(x,y,kind===2?'s':'b');
  if(kind===1){for(const x of [2,14])for(const y of [5,6])put(x,y,'b')}
  if(kind===0){for(const x of [1,15])for(const y of [9,10])put(x,y,'g')}
  if(kind===2){for(const x of [5,11])put(x,6,'i')}
  if(kind===3){for(const x of [2,5,11,14])for(const y of [5,7])put(x,y,'i');for(const x of [6,10])put(x,3,'b')}
  if(kind===4){for(const x of [2,14])for(const y of [6,7])put(x,y,'g');for(const x of [7,9])put(x,9,'s')}
  if(kind===5){for(const x of [2,14])for(const y of [4,7,10])put(x,y,'w');for(const x of [5,11])put(x,6,'b')}
  if(kind===6){for(const x of [4,12])for(const y of [5,7])put(x,y,'s');for(const x of [2,14])put(x,9,'i')}
  if(kind===7){for(const x of [5,11])for(const y of [4,7])put(x,y,'b');for(const x of [2,14])put(x,10,'s')}
  if(kind===8){for(const x of [2,5,11,14])for(const y of [5,8])put(x,y,'g');for(const x of [6,10])put(x,2,'b')}
  return cells.join('');
}
function rand(stage,y,salt){let n=(Math.imul(stage>>>0,0x9e3779b1)^Math.imul(y+1,0x85ebca6b)^salt)>>>0;n^=n>>>16;n=Math.imul(n,0x7feb352d)>>>0;n^=n>>>15;return (n>>>0)/4294967296}
export function layout(stage) {
  if(stage%C.bossEvery===0)return bossLayout(stage);
  let out='.'.repeat(C.cols);
  const plan=levels[stage-1];
  for(let y=0;y<10;y++){
    let half;
    if(plan)half=strips[plan[y]];
    else{
      const keys='abcdfgijklmpqrvwxy';
      half=strips[keys[Math.floor(rand(stage,y,17)*keys.length)]];
      const r=rand(stage,y,63);
      if(y%2)half=r<C.steelChance?strips.z:r<C.steelChance+C.waterChance?strips.h:strips['-'];
    }
    let row=half+half.slice(0,-1).split('').reverse().join('');
    if(!plan){let a=row.split('');for(const x of [0,8,16])a[x]='.';row=a.join('')}
    // Central enemy entry: steel directly beneath the spawn on every
    // normal stage, preventing an immediate straight shot at the base.
    if(y===0){const a=row.split('');a[C.ports[1]]='s';row=a.join('')}
    out+=row;
  }
  return out+'.......bbb.......'+'.......bHb.......';
}
