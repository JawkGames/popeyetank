// Kayıt (localStorage): ayarlar ve rekor.

import { DEFAULT_SETTINGS } from './config.js';

const KEY = 'popeyetank.v1';

export class Save {
  constructor() {
    this.data = { settings: { ...DEFAULT_SETTINGS }, hiScore: 0, highestStage:1 };
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && typeof raw === 'object') {
        Object.assign(this.data, raw);
        this.data.settings = { ...DEFAULT_SETTINGS, ...(raw.settings || {}) };
      }
    } catch (_) {
      /* bozuk kayıt: varsayılanlarla devam */
    }
    this._timer = null;
  }

  get settings() {
    return this.data.settings;
  }
  get highestStage(){return Math.max(1,Math.min(Number.MAX_SAFE_INTEGER-1,Number.isSafeInteger(this.data.highestStage)?this.data.highestStage:1))}
  unlockStage(n){if(n>this.highestStage){this.data.highestStage=n;this.touch()}}

  get hiScore() {
    return this.data.hiScore;
  }

  /** Diske yazmayı kısa süre erteler (sık çağrılsa da tek yazım) */
  touch() {
    if (this._timer) return;
    this._timer = setTimeout(() => {
      this._timer = null;
      this.flush();
    }, 400);
  }

  flush() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch (_) {
      /* depolama kapalıysa kayıtsız oynanır */
    }
  }

  setHiScore(score) {
    if (score > this.data.hiScore) {
      this.data.hiScore = score;
      this.touch();
    }
  }
}
