import { platform } from './platform.js';
import { ads } from './ads.js';
import { Save } from './save.js';
import { Localization } from './i18n.js';
import { LANGUAGES } from './lang/index.js';
import { AudioManager } from './audio.js';
import { C, tanks, BOOSTS } from './config.js';
import { Art, canvas } from './sprites.js';
import { Renderer, cover } from './render.js';
import { Game } from './game.js';
import { Input, fullscreen } from './input.js';

platform.applyBodyClass();
const $ = (id) => document.getElementById(id),
  native = platform.isNativeApp();
function resize() {
  const x = innerWidth / 1280,
    y = innerHeight / 720;
  $('screen').style.setProperty('--zoom', native ? x + ',' + y : Math.min(x, y));
}
resize();
window.addEventListener('resize', resize);
const save = new Save(),
  loc = new Localization(save.settings.lang),
  audio = new AudioManager(save.settings);
const art = new Art(),
  t = (k) => loc.t(k),
  game = new Game(audio, save, display);
const input = new Input($('pad'), $('fire'), back, () => audio.unlock());
const panel = $('panel'),
  shade = $('shade');
let selecting = false,
  busy = false,
  lastScore = -1,
  lastLives = -1,
  lastRank = -1,
  lastCount = -1,
  lastHot = null,
  boostFrom = 'play';
const indicators = [];
const ad = (text) => (native ? '▶  ' : '') + text;
// Ödüllü reklam: izlenirse fn çalışır, olmazsa msg'ye "reklam hazır değil" yazılır.
async function reward(fn, msg, kind = 'showRewarded') {
  busy = true;
  const ok = await ads[kind]();
  busy = false;
  if (ok) {
    fn();
    if (document.hidden) pause();
  } else if (msg) msg.textContent = t('adFail');
  return ok;
}
function icon(name, index, size) {
  const cv = canvas(size, size);
  art.draw(cv.getContext('2d'), name, index, size / 2, size / 2, size);
  return cv;
}
function soundIcon() {
  const n = audio.soundState;
  $('sound').innerHTML =
    '<svg viewBox="0 0 50 50"><path d="M3 18H12L25 7V43L12 32H3Z" fill="currentColor"/><path d="' +
    (n === 2
      ? 'M31 17L46 33 M31 33L46 17'
      : n
        ? 'M32 18Q39 25 32 32'
        : 'M31 17Q40 25 31 33 M39 10Q54 25 39 40') +
    '" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
}
function words() {
  for (const el of document.querySelectorAll('[data-word]')) el.textContent = t(el.dataset.word);
  $('best').textContent = '★  ' + t('best') + '  ' + save.hiScore;
  $('language').textContent = loc.info().flag + '  ' + loc.info().name;
  $('strong').textContent = ad(t('strong'));
  soundIcon();
}
function hud() {
  if (lastScore !== game.score) $('score').textContent = String((lastScore = game.score)).padStart(6, '0');
  if (lastLives !== game.lives) $('lives').textContent = lastLives = game.lives;
  if (lastRank !== game.rank) {
    lastRank = game.rank;
    $('rank').textContent = '★'.repeat(lastRank) + '☆'.repeat(3 - lastRank);
  }
  const n = C.wave - game.sent + game.count;
  if (lastCount !== n) {
    lastCount = n;
    for (let i = 0; i < C.wave; i++) $('fleet').children[i].style.opacity = i < n ? 1 : 0.16;
  }
  // Destek düğmesi: alınabilecek destek yoksa sönük, üs tehlikedeyse yanıp söner.
  const left = Object.keys(BOOSTS).some((id) => game.canBoost(id)),
    hot = !left ? 0 : game.danger() ? 2 : 1;
  if (hot !== lastHot) {
    lastHot = hot;
    $('boostB').classList.toggle('none', !hot);
    $('boostB').classList.toggle('hot', hot === 2);
  }
  for (let i = 0; i < 3; i++) {
    const a = indicators[i],
      v = Math.max(0, Math.ceil(i === 0 ? game.freeze : i === 1 ? game.fort : game.hero.shield));
    if (v !== a.last) {
      a.last = v;
      a.el.hidden = !v;
      a.num.textContent = v;
    }
  }
}
function button(label, fn, primary = false) {
  const el = document.createElement('button');
  el.textContent = label;
  if (primary) el.className = 'primary';
  el.onclick = () => {
    if (!busy) fn();
  };
  panel.append(el);
  return el;
}
function line(text) {
  const p = document.createElement('p');
  p.textContent = text;
  panel.append(p);
  return p;
}
function title(text) {
  const h = document.createElement('h1');
  h.textContent = text;
  panel.replaceChildren(h);
  shade.hidden = false;
}
function languages() {
  selecting = true;
  title(t('language'));
  button('×', back).className = 'close';
  const group = document.createElement('div');
  group.className = 'langs';
  panel.append(group);
  for (const l of LANGUAGES) {
    const el = button(l.flag + ' ' + l.name, async () => {
      busy = true;
      if (await loc.setLanguage(l.code)) {
        save.settings.lang = l.code;
        save.flush();
        words();
      }
      busy = false;
      back();
    });
    if (l.code === loc.lang) el.className = 'cur';
    group.append(el);
  }
}
function display(state) {
  const home = state === 'menu';
  $('match').hidden = home;
  $('home').hidden = !home;
  shade.hidden = true;
  if (state !== 'play') input.reset();
  if (home) {
    words();
    return;
  }
  $('stage').textContent = game.stage;
  hud();
  const menu = () => game.mode('menu');
  switch (state) {
    case 'intro':
      title(t('stage') + ' ' + game.stage);
      panel.append(icon('tiles', 5, 106));
      line(t('ready'));
      break;
    case 'boost': {
      title(t('boost'));
      button('×', back).className = 'close';
      const msg = line(t('boostInfo')),
        grid = document.createElement('div');
      grid.className = 'boosts';
      panel.append(grid);
      for (const id in BOOSTS) {
        const b = BOOSTS[id],
          free = game.canBoost(id),
          name = t('b_' + id, { n: b.time }),
          el = button(free ? ad(name) : '✓  ' + name, () =>
            reward(() => {
              game.boost(id);
              game.mode(boostFrom);
            }, msg),
          );
        el.prepend(icon('powers', b.icon, 58));
        el.disabled = !free;
        grid.append(el);
      }
      break;
    }
    case 'pause':
      title(t('paused'));
      button(t('resume'), back, true);
      button(t('menu'), menu);
      break;
    case 'clear': {
      audio.play('clear');
      title(t('clear'));
      const row = document.createElement('div');
      row.className = 'tally';
      panel.append(row);
      for (let i = 1; i < tanks.length; i++) {
        if (tanks[i].boss && !game.tally[i]) continue;
        const el = document.createElement('span');
        row.append(el);
        el.append(icon('enemies', (i - 1) * 16 + 8, 75), game.tally[i] + ' × ' + tanks[i].points);
      }
      const sum = line(t('stageScore') + '  ' + (game.score - game.initial)),
        msg = line('');
      // Reklam: bölüm skorunu 2 katına çıkar / sonraki bölüme çelik kale + kalkanla gir.
      const twice = button(ad(t('double')), () =>
        reward(
          () => {
            game.double();
            sum.textContent = t('doubled') + '  ' + (game.score - game.initial);
            twice.remove();
            hud();
          },
          msg,
          'showRewardedInterstitial',
        ),
      );
      const ready = button(ad(t('prep', { n: C.prepFort })), () =>
        reward(() => {
          game.prep = true;
          ready.remove();
        }, msg),
      );
      panel.append(document.createElement('br'));
      button(
        t('next'),
        async () => {
          busy = true;
          await ads.maybeInterstitial();
          busy = false;
          game.next();
          if (document.hidden) pause();
        },
        true,
      );
      break;
    }
    case 'over':
      audio.play('gameover');
      title(t('gameover'));
      line(t('score') + '  ' + game.score + '   ★  ' + t('best') + '  ' + save.hiScore);
      const msg = line(game.used ? '' : t('extraLife'));
      if (!game.used) button(ad(t('continue')), () => reward(() => game.continue(), msg), true);
      // Reklam: bu bölümü 3 canla baştan oyna (her oyun bitişinde).
      button(ad(t('retry', { n: game.stage })), () => reward(() => game.retry(), msg), game.used);
      panel.append(document.createElement('br'));
      button(t('play'), () => game.start());
      button(t('menu'), menu);
      break;
  }
}
let prior;
function pause() {
  input.reset();
  if (game.state === 'play' || game.state === 'intro') {
    prior = game.state;
    game.mode('pause');
  }
}
function back() {
  if (busy) return;
  if (selecting) {
    selecting = false;
    shade.hidden = true;
  } else if (game.state === 'pause') game.mode(prior);
  else if (game.state === 'boost') game.mode(boostFrom);
  else if (game.state === 'over' || game.state === 'clear') game.mode('menu');
  else pause();
}
function background(hidden) {
  if (hidden) {
    pause();
    save.flush();
  }
  audio.setBackground(hidden || ads.busy);
}
window.addEventListener('blur', pause);
window.addEventListener('tankback', back);
window.addEventListener('pagehide', () => background(true));
window.addEventListener('pageshow', () => background(document.hidden));
document.addEventListener('visibilitychange', () => background(document.hidden));
document.addEventListener('pause', () => background(true));
document.addEventListener('resume', () => background(false));
$('pause').onclick = pause;
$('boostB').onclick = () => {
  if (busy || (game.state !== 'play' && game.state !== 'intro')) return;
  input.reset();
  boostFrom = game.state;
  game.mode('boost');
};
// Ana menü: reklam izle, ★ seviye ve ek canla başla.
$('strong').onclick = () => {
  if (!busy) reward(() => game.start(true), null);
};
$('full').onclick = fullscreen;
$('play').onclick = () => game.start();
$('language').onclick = languages;
$('sound').onclick = () => {
  audio.cycleSound();
  save.flush();
  soundIcon();
};
document.addEventListener('click', (e) => {
  if (e.target.closest('button') && !e.target.closest('#fire')) audio.play('click', 0.6);
});
document.addEventListener('contextmenu', (e) => e.preventDefault());

class Harbor extends Phaser.Scene {
  create() {
    const tex = this.textures.createCanvas('sea', C.cols * C.cell, C.rows * C.cell);
    this.add.image(0, 0, 'sea').setOrigin(0);
    this.view = new Renderer(tex.context, art);
    this.acc = 0;
    $('actions').hidden = $('tools').hidden = false;
    display('menu');
    ads.init(audio);
  }
  update(_, delta) {
    if (!game.map || game.state === 'menu') return;
    if (game.state !== 'play' && game.state !== 'intro' && this.last === game.state) return;
    this.acc += Math.min(delta * 0.001, C.maxDelta);
    while (this.acc >= C.step) {
      game.tick(input);
      this.acc -= C.step;
    }
    this.view.draw(game);
    hud();
    this.last = game.state;
  }
}
async function boot() {
  await Promise.all([art.loadPictures(), document.fonts.load('100px Lilita').catch(() => {})]);
  for (const id of ['cover', 'tint']) cover($(id).getContext('2d'), art, 'cover');
  $('version').textContent = 'v' + C.surum;
  let sprites = 0,
    sounds = 0,
    pos = 0;
  const paint = () => {
    $('tint').style.clipPath = 'inset(0 ' + (100 - pos * 100) + '% 0 0)';
  };
  const fill = new Promise((resolve) => {
    let last = performance.now();
    function frame(now) {
      pos = Math.min((sprites + sounds) / 2, pos + (now - last) / 650);
      last = now;
      paint();
      if (pos < 1) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });
  await Promise.all([fill, loc.init(), art.load((v) => (sprites = v)), audio.preload((v) => (sounds = v))]);
  cover($('tint').getContext('2d'), art);
  if (art.pictures.lives) $('portrait').getContext('2d').drawImage(art.pictures.lives, 0, 0, 68, 68);
  else art.draw($('portrait').getContext('2d'), 'head', 2, 34, 34, 63);
  for (let i = 0; i < C.wave; i++) $('fleet').append(document.createElement('i'));
  $('boostB').prepend(icon('powers', 0, 64));
  for (const id of [2, 3, 4]) {
    const el = document.createElement('div'),
      num = document.createElement('b');
    el.append(icon('powers', id, 52), num);
    $('timers').append(el);
    indicators.push({ el, num, last: -1 });
  }
  new Phaser.Game({
    type: Phaser.CANVAS,
    parent: 'board',
    width: C.cols * C.cell,
    height: C.rows * C.cell,
    scene: Harbor,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    banner: false,
  });
}
boot();
