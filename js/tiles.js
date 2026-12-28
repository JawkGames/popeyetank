import { C } from './config.js';
import { layout } from './levels.js';
const { cols: W, rows: H, base } = C;
export const index = (x, y) => Math.round(y) * W + Math.round(x);
export const HOME = index(base, H - 1);
const ring = [HOME - 1, HOME + 1, HOME - W - 1, HOME - W, HOME - W + 1];
export class Tiles {
  constructor(stage) {
    this.type = layout(stage).split('');
    this.arena=stage%C.bossEvery===0;
    this.jousters=this.arena?[index(2,10),index(3,10),index(13,10),index(14,10)]:ring;
    this.mask = new Uint8Array(W * H).fill(15);
    this.revision = 0;
  }
  fort(on) {
    for (const i of this.jousters) {
      this.type[i] = on ? 's' : this.arena?'.':'b';
      this.mask[i] = 15;
    }
    this.revision++;
  }
  open(x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    const t = this.type[y * W + x];
    return t === '.' || t === 'i' || t === 'g';
  }
  impact(p) {
    const x = Math.round(p.x),
      y = Math.round(p.y),
      i = y * W + x;
    if (x < 0 || y < 0 || x >= W || y >= H) return 'edge';
    const t = this.type[i];
    if (!this.arena && !p.enemy && ring.includes(i) && (t === 'b' || t === 's')) return 'metal';
    if (t === 'b') {
      const bit = 1 << ((p.x >= x ? 1 : 0) + (p.y >= y ? 2 : 0));
      // Merkezden geçen atış kalan yarıya da temas eder.
      let slice = p.d % 2 ? (p.x >= x ? 10 : 5) : p.y >= y ? 12 : 3;
      if (!(this.mask[i] & slice)) return;
      this.mask[i] &= ~(this.mask[i] & bit ? bit : slice);
      if (!this.mask[i]) this.type[i] = '.';
    } else if (t === 's') {
      if (!p.steel) return 'metal';
      // Önce atışın geldiği yüz ve temas ettiği çeyrek; sonra yanındaki
      // çeyrek, ardından arkadaki ikisi. Her isabette tam bir çeyrek eksilir.
      const horizontal = (p.d % 2) === 1;
      const first = horizontal
        ? (p.d === 3 ? 1 : 0) + (p.y >= y ? 2 : 0)
        : (p.d === 0 ? 2 : 0) + (p.x >= x ? 1 : 0);
      const side = horizontal ? 2 : 1, back = horizontal ? 1 : 2;
      for (const q of [first, first ^ side, first ^ back, first ^ side ^ back]) {
        const bit = 1 << q;
        if (this.mask[i] & bit) { this.mask[i] &= ~bit; break; }
      }
      if (!this.mask[i]) this.type[i] = '.';
    } else if (t === 'H') return p.enemy ? 'lost' : 'metal';
    else return;
    this.revision++;
    return 'wall';
  }
}
