import { platform } from './platform.js';
const keys = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'KeyW', 'KeyD', 'KeyS', 'KeyA'];
export async function fullscreen() {
  if (platform.isNativeApp()) return;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      screen.orientation?.unlock?.();
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      const root = document.documentElement;
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
      await screen.orientation?.lock?.('landscape');
    }
  } catch {}
}
export class Input {
  constructor(pad, fire, back, unlock) {
    this.pad = pad;
    this.button = fire;
    this.keys = [];
    this.shooting = new Set();
    this.reset();
    const steer = (e) => {
      if (this.pointer !== e.pointerId) return;
      const b = pad.getBoundingClientRect(),
        x = e.clientX - b.x - b.width / 2,
        y = e.clientY - b.y - b.height / 2;
      this.touch =
        Math.max(Math.abs(x), Math.abs(y)) < b.width * 0.09
          ? -1
          : Math.abs(x) > Math.abs(y)
            ? x > 0
              ? 1
              : 3
            : y > 0
              ? 2
              : 0;
      this.sync();
    };
    pad.onpointerdown = (e) => {
      this.pointer = e.pointerId;
      pad.setPointerCapture(e.pointerId);
      steer(e);
    };
    pad.onpointermove = steer;
    fire.onpointerdown = (e) => {
      this.shot = e.pointerId;
      fire.setPointerCapture(e.pointerId);
      this.sync();
    };
    const up = (e) => {
      if (this.pointer === e.pointerId) {
        this.pointer = null;
        this.touch = -1;
      }
      if (this.shot === e.pointerId) this.shot = null;
      this.sync();
    };
    window.addEventListener('pointerdown', unlock, true);
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
      window.addEventListener(name, up);
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const k = e.code;
      if (keys.includes(k) || k === 'Space' || k === 'KeyJ') e.preventDefault();
      if (e.repeat) return;
      unlock();
      if (k === 'KeyO') fullscreen();
      if (k === 'Escape' || k === 'KeyP') back();
      if (keys.includes(k)) this.keys.push(k);
      if (k === 'Space' || k === 'KeyJ') this.shooting.add(k);
      this.sync();
    });
    window.addEventListener('keyup', (e) => {
      const i = this.keys.indexOf(e.code);
      if (i >= 0) this.keys.splice(i, 1);
      this.shooting.delete(e.code);
      this.sync();
    });
  }
  reset() {
    this.shot = this.pointer = null;
    this.touch = -1;
    this.keys.length = 0;
    this.shooting.clear();
    this.sync();
  }
  sync() {
    this.dir = this.touch >= 0 ? this.touch : keys.indexOf(this.keys.at(-1)) % 4;
    this.fire = this.shot !== null || this.shooting.size > 0;
    for (let i = 0; i < 4; i++) this.pad.children[i].classList.toggle('on', i === this.dir);
    this.button.classList.toggle('pressed', this.fire);
  }
}
