const MUSIC_TRACKS = new Set(['harbor', 'boss']);
const SOUNDS = [
  'fire', 'fire_heavy', 'fire_enemy',
  'hit_brick', 'hit_steel', 'break_steel', 'hit_armor', 'clash',
  'boom', 'boom_boss',
  'upgrade', 'shield', 'shield_on', 'freeze', 'fortify', 'anchor', 'boost', 'life',
  'boss_horn', 'meteor', 'warp',
  'die', 'clear', 'gameover', 'click',
  'harbor', 'boss',
];
const format = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp3';

export class AudioManager {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    this.raw = new Map();
    this.buffers = new Map();
    this.track = null;
    this.trackName = 'harbor';
    this.trackGain = null;
    this.lastPlayed = new Map();
    this.hidden = false;
  }

  /** Efekt ve müzik dosyalarını indirir; her dosyada onProgress(0..1) çağrılır */
  async preload(onProgress) {
    let done = 0;
    await Promise.all(
      SOUNDS.map(async (name) => {
        try {
          const res = await fetch(`./assets/audio/${name}.${format}`);
          if (res.ok) this.raw.set(name, await res.arrayBuffer());
        } catch (_) {
          /* ses inemezse oyun sessiz devam eder */
        }
        done++;
        if (onProgress) onProgress(done / SOUNDS.length);
      }),
    );
    if (this.ctx) this._decode();
  }

  _decode() {
    for (const [name, ab] of this.raw) {
      if (this.buffers.has(name)) continue;
      this.buffers.set(name, null);
      try {
        this.ctx.decodeAudioData(
          ab.slice(0),
          (buf) => {
            this.buffers.set(name, buf);
            if (name === this.trackName && !this.track) this._startTrack(name, buf);
          },
          () => {},
        );
      } catch (_) {
        /* yok say */
      }
    }
  }

  /** İlk dokunuşta ses motorunu açar; dinamik sıkıştırıcı cızırtı ve kırpmayı önler */
  unlock() {
    if (this.hidden) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createDynamicsCompressor();
      this.master.threshold.value = -10;
      this.master.knee.value = 14;
      this.master.ratio.value = 6;
      this.master.attack.value = 0.003;
      this.master.release.value = 0.14;
      this.master.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain.connect(this.master);
      this.musicGain.connect(this.master);
      this.applyVolumes();
      this._decode();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  applyVolumes() {
    if (!this.ctx) return;
    this.sfxGain.gain.value = this.settings.muted ? 0 : 0.92;
    this.musicGain.gain.value = this.settings.muted || this.settings.musicOff ? 0 : 0.30;
  }

  /** 0 = hepsi açık, 1 = müzik kapalı, 2 = hepsi kapalı */
  get soundState() {
    return this.settings.muted ? 2 : this.settings.musicOff ? 1 : 0;
  }

  cycleSound() {
    const s = (this.soundState + 1) % 3;
    this.settings.musicOff = s >= 1;
    this.settings.muted = s === 2;
    this.applyVolumes();
    return s;
  }

  setBackground(hidden) {
    this.hidden = hidden;
    if (!this.ctx) return;
    try {
      if (hidden) this.ctx.suspend();
      else this.ctx.resume();
    } catch (_) {
      /* yok say */
    }
  }

  /** Normal bölüm / menü ile boss arenası müziği arasında yumuşak geçiş yapar */
  setMusic(name = 'harbor') {
    if (!MUSIC_TRACKS.has(name)) return;
    if (this.trackName === name && this.track) return;
    this.trackName = name;
    if (!this.ctx) return;
    const buf = this.buffers.get(name);
    if (buf) this._startTrack(name, buf);
  }

  _startTrack(name, buf) {
    const now = this.ctx.currentTime;
    if (this.track && this.trackGain) {
      const oldSrc = this.track, oldGain = this.trackGain;
      try {
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueAtTime(oldGain.gain.value, now);
        oldGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
        oldSrc.stop(now + 0.48);
      } catch (_) {}
    }
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(1, now + 0.45);
    g.connect(this.musicGain);

    const s = this.ctx.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    s.connect(g);
    s.start(now);
    this.track = s;
    this.trackGain = g;
    this.trackName = name;
  }

  play(name, vol = 1, rate = 1, jitter = 0.04) {
    if (!this.ctx || this.settings.muted || this.hidden) return;
    const buf = this.buffers.get(name);
    if (!buf) return;
    const now = performance.now();
    const prev = this.lastPlayed.get(name) || 0;
    if (now - prev < 32) return;
    this.lastPlayed.set(name, now);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const spread = jitter ? 1 + (Math.random() * 2 - 1) * jitter : 1;
    src.playbackRate.value = Math.max(0.5, Math.min(2.0, rate * spread));
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(g);
    g.connect(this.sfxGain);
    src.start();
  }
}
