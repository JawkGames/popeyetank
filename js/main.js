import { platform } from './platform.js';
import { ads } from './ads.js';
import { Save } from './save.js';
import { Localization } from './i18n.js';
import { LANGUAGES } from './lang/index.js';
import { AudioManager } from './audio.js';
import { C, tanks, BOOSTS, bossTypes } from './config.js';
import { Art, canvas, variant } from './sprites.js';
import { Renderer, cover } from './render.js';
import { Game } from './game.js';
import { Input, fullscreen } from './input.js';

platform.applyBodyClass();
const $ = (id) => document.getElementById(id),
  native = platform.isNativeApp();
function resize() {
  // Keep the board's geometry square while expanding the side rails to the
  // usable viewport; CSS safe-area paddings reserve notches and gesture edges.
  const inset = getComputedStyle(document.body);
  const l = parseFloat(inset.paddingLeft)||0, r = parseFloat(inset.paddingRight)||0;
  const top = parseFloat(inset.paddingTop)||0, bottom = parseFloat(inset.paddingBottom)||0;
  const w = Math.max(1, innerWidth-l-r), h = Math.max(1, innerHeight-top-bottom);
  const zoom = Math.min(w/1280,h/720);
  const screen = $('screen');
  screen.style.setProperty('--zoom',zoom);
  screen.style.setProperty('--layout-w',w/zoom+'px');
  screen.style.setProperty('--layout-h',h/zoom+'px');
  screen.style.left=l+w/2+'px';
  screen.style.top=top+h/2+'px';
}
resize();
window.addEventListener('resize', resize);
// Render the board at up to 2× backing resolution, independent of logical hitboxes.
// A desktop window can enter fullscreen after boot; keep its sprites crisp then too.
const renderScale=matchMedia('(pointer:fine)').matches?2:Math.max(1,Math.min(2,Math.ceil((window.devicePixelRatio||1)*Math.min(innerWidth/1280,innerHeight/720))));
const save = new Save(),
  loc = new Localization(save.settings.lang),
  audio = new AudioManager(save.settings);
const art = new Art(),
  t = (k,v) => loc.t(k,v),
  game = new Game(audio, save, display);
if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__TANK_QA=game;
const input = new Input($('pad'), $('fire'), back, () => audio.unlock(), () => game.state === 'menu');
input.setMode(save.settings.controlMode);
function controlLabel(){return t(input.controlMode==='arrows'?'controlArrows':'controlJoystick')}
function toggleControl(){input.setMode(input.controlMode==='arrows'?'joystick':'arrows');save.settings.controlMode=input.controlMode;save.flush();$('controlModeHome').textContent=controlLabel();return controlLabel()}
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
const ad = text => (native ? '' : 'TEST · ') + text;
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
function hidpiCanvas(size){const cv=canvas(size*renderScale,size*renderScale);cv.style.width=size+'px';cv.style.height=size+'px';cv.getContext('2d').setTransform(renderScale,0,0,renderScale,0,0);return cv}
function icon(name, index, size) {
  const cv = hidpiCanvas(size);
  art.draw(cv.getContext('2d'), name, index, size / 2, size / 2, size);
  return cv;
}
function soundIcon(){const n=audio.soundState;$('sound').replaceChildren(icon('controls',[6,7,8][n],60));$('sound').setAttribute('aria-label',t(['soundAll','soundFX','soundOff'][n]));}
function unitIcon(type,hp,size,rank=0){const cv=hidpiCanvas(size);art.icon(cv.getContext('2d'),type,hp,size/2,size/2,size,rank);return cv}
function bossName(type){return t(['bossSummoner','bossMeteor','bossCrusher','bossFrost','bossPhantom','bossTide','bossDynamo','bossRepair','bossInk'][bossTypes.indexOf(type)]||'boss')}
function words() {
  for (const el of document.querySelectorAll('[data-word]')) el.textContent = t(el.dataset.word);
  $('best').textContent='★ '+t('best')+' '+save.hiScore; $('play').textContent=save.highestStage>1?t('continueStage',{n:save.highestStage}):t('play');$('restartCampaign').hidden=save.highestStage===1;$('restartCampaign').textContent=t('play');
  $('language').textContent = loc.info().flag + '  ' + loc.info().name;
  $('strong').textContent=ad(t('strong'));$('boostOffer').replaceChildren(icon('bonus',12,34),document.createTextNode(t('offer')));
  soundIcon();
  $('controlModeHome').textContent=controlLabel();
  $('pad').setAttribute('aria-label',t('movement'));
}
function hud(){
 if(lastScore!==game.score)$('score').textContent=String((lastScore=game.score)).padStart(6,'0');
 if(lastLives!==game.lives)$('lives').textContent=lastLives=game.lives;
 if(lastRank!==game.effectiveRank){lastRank=game.effectiveRank;$('rank').replaceChildren(unitIcon(0,1,66,lastRank),document.createTextNode(' '+['I','II','III','IV'][lastRank]));}
 const n=game.waveGoal-game.sent+game.count;
 if(lastCount!==n){lastCount=n;$('fleetCount').textContent=t('remaining')+' '+n;for(let i=0;i<$('fleet').children.length;i++)$('fleet').children[i].style.opacity=i<Math.min(n,12)?1:.12}
 const left=Object.keys(BOOSTS).some(id=>game.canBoost(id)),hot=!left?0:game.offerUntil>game.time?2:1;
 if(hot!==lastHot){lastHot=hot;$('boostB').classList.toggle('none',!hot);$('boostB').classList.toggle('hot',hot===2);$('boostOffer').hidden=hot!==2;}
 const boss=game.units.find(x=>x.active&&tanks[x.type].boss);$('bossInfo').hidden=!game.bossLevel||!boss;
 if(boss){$('bossName').textContent=bossName(boss.type);$('bossHp').style.width=Math.ceil(100*boss.hp/(boss.maxHp||tanks[boss.type].hp))+'%';$('bossPhase').textContent=t('phase')+' '+(boss.hp>(boss.maxHp||1)*2/3?1:boss.hp>(boss.maxHp||1)/3?2:3);}
 for(const a of indicators){let v=a.id==='freeze'?game.freeze:a.id==='steel'?game.fort:a.id==='shield'?Math.max(game.hero.shield,game.boostTimers?.shield||0):game.boostTimers?.[a.id]||0;v=v===Infinity?(game.boostScope(a.id)==='stage'?'•':'∞'):Math.max(0,Math.ceil(v));if(v!==a.last){a.last=v;a.el.hidden=!v;a.num.textContent=v;}}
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
  panel.classList.remove('boost-panel');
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
let lastDisplayState = null;
function display(state) {
  const previous = lastDisplayState;
  lastDisplayState = state;
  const home = state === 'menu';
  $('match').hidden = home;
  $('home').hidden = !home;
  $('full').hidden = !home || native;
  $('pause').hidden = home;
  shade.hidden = true;
  if (state !== 'play') input.reset();
  if (home) {
    audio.setMusic?.('menu');
    words();
    return;
  }
  $('stage').textContent = game.stage;
  hud();
  const menu = () => game.mode('menu');
  switch (state) {
    case 'intro':
      audio.setMusic?.(game.bossLevel ? 'boss' : 'harbor', previous === 'menu');
      if (game.bossLevel) audio.play('boss_horn', 0.68, 0.92, 0);
      title(t('stage') + ' ' + game.stage);
      panel.append(game.bossLevel?icon('bosses',bossTypes.indexOf(game.bossType)*3,125):icon('terrain',5,106));
      line(game.bossLevel?bossName(game.bossType)+' · '+t('bossArena'):t('ready'));
      if(game.bossLevel&&bossTypes.indexOf(game.bossType)>=5)line(t('bossAbility'+tanks[game.bossType].special));
      break;
    case 'play':
      // Ödüllü canla devam etmek intro ekranını atlar; sonuç müziğini kes.
      audio.setMusic?.(game.bossLevel ? 'boss' : 'harbor');
      break;
    case 'boost': {
      title(t('boost'));panel.classList.add('boost-panel');button('×',back).className='close';
      const msg=line(t('boostInfoV12')),grid=document.createElement('div');grid.className='boosts';panel.append(grid);
      for(const id in BOOSTS){
        const b=BOOSTS[id],available=game.canBoost(id),card=document.createElement('div');card.className='boost-card';grid.append(card);
        const head=document.createElement('div');head.className='boost-title';head.append(icon('bonus',b.icon,52),document.createTextNode(t('b_'+id)));card.append(head);
        const actions=document.createElement('div');actions.className='boost-actions';card.append(actions);
        for(const long of [false,true]){
          const el=document.createElement('button');el.className=long?'long-ad':'short-ad';const desc=id==='life'?t(long?'twoLives':'oneLife'):id==='bomb'?t(long?'bombAll':'bombNear'):id==='rank'?t(long?'armorLong':'armorShort'):id==='freeze'&&long?t('freezeLife'):id==='shield'&&long?t('shieldLife'):long?t('untilDeath'):b.shortScope==='stage'?t('stageOrDeath'):b.time+' '+t('seconds');
          const txt=document.createElement('span');txt.innerHTML='';txt.append(document.createTextNode(native?t(long?'longAd':'shortAd'):'TEST · '+t(long?'longAd':'shortAd')),document.createElement('br'),document.createTextNode(desc));
          el.append(icon('bonus',long?14:13,30),txt);el.disabled=!game.canBoost(id,long);actions.append(el);
          el.onclick=()=>{if(busy||!game.canBoost(id,long))return;reward(()=>{if(game.boost(id,long))game.mode(boostFrom)},msg,long?'showRewarded':'showRewardedInterstitial')};
        }
        if(!available){card.classList.add('claimed');}
      }
      break;
    }
    case 'pause':
      title(t('paused'));
      button(t('resume'), back, true);
      const control=button(controlLabel(),()=>{control.textContent=toggleControl()});
      control.id='controlModePause';
      button(t('menu'), menu);
      break;
    case 'clear': {
      audio.setMusic('clear');
      title(t('clear'));
      const row = document.createElement('div');
      row.className = 'tally';
      panel.append(row);
      for (let i = 1; i < tanks.length; i++) {
        if (tanks[i].boss && !game.tally[i]) continue;
        const el = document.createElement('span');
        row.append(el);
        el.append(unitIcon(i,tanks[i].hp,75),game.tally[i]+' × '+tanks[i].points);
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
      audio.setMusic('gameover');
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
window.addEventListener('blur', () => background(true));
window.addEventListener('focus', () => {
  if (!document.hidden) background(false);
});
window.addEventListener('tankback', back);
window.addEventListener('pagehide', () => background(true));
window.addEventListener('pageshow', () => background(document.hidden));
document.addEventListener('visibilitychange', () => background(document.hidden));
document.addEventListener('freeze', () => background(true));
document.addEventListener('pause', () => background(true));
document.addEventListener('resume', () => background(false));
window.Capacitor?.Plugins?.App?.addListener?.('appStateChange', ({ isActive }) => background(!isActive));
$('pause').onclick = pause;
$('boostOffer').onclick=$('boostB').onclick = () => {
  if (busy || (game.state !== 'play' && game.state !== 'intro')) return;
  input.reset();
  boostFrom = game.state;
  game.mode('boost');
};
// Ana menü: reklam izle, ★ seviye ve ek canla başla.
$('strong').onclick = () => {
  if(!busy)reward(()=>game.start(true,save.highestStage),null);
};
$('full').onclick = () => {if(game.state==='menu')fullscreen()};
$('controlModeHome').onclick = () => {if(!busy)toggleControl()};
$('play').onclick=()=>{if(!busy)game.start(false,save.highestStage)};$('restartCampaign').onclick=()=>{if(!busy)game.start(false,1)};
$('language').onclick = () => {if(!busy)languages()};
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
    const tex = this.textures.createCanvas('sea', C.cols * C.cell*renderScale, C.rows * C.cell*renderScale);
    this.add.image(0, 0, 'sea').setOrigin(0);
    this.view = new Renderer(tex.context, art, renderScale);
    this.acc = 0;
    $('actions').hidden = $('tools').hidden = $('controlModeHome').hidden = false;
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
  const portrait=$('portrait');portrait.width=68*renderScale;portrait.height=68*renderScale;portrait.style.width='68px';portrait.style.height='68px';portrait.getContext('2d').setTransform(renderScale,0,0,renderScale,0,0);art.icon(portrait.getContext('2d'),0,1,34,34,64);
  for(let i=0;i<12;i++)$('fleet').append(unitIcon([1,7,2,3][i%4],tanks[[1,7,2,3][i%4]].hp,37));
  $('boostB').prepend(icon('bonus',12,52));$('pause').append(icon('controls',5,62));$('fire').append(icon('controls',4,125));$('full').append(icon('controls',9,60));
  [...$('pad').querySelectorAll('.arrow')].forEach((e,i)=>e.append(icon('controls',[2,1,3,0][i],66)));soundIcon();
  for(const id of Object.keys(BOOSTS).filter(k=>BOOSTS[k].sustained)){
    const el=document.createElement('div'),num=document.createElement('b');el.append(icon('bonus',BOOSTS[id].icon,34),num);el.hidden=true;$('timers').append(el);indicators.push({id,el,num,last:-1});
  }
  new Phaser.Game({
    type: Phaser.CANVAS,
    parent: 'board',
    width: C.cols * C.cell*renderScale,
    height: C.rows * C.cell*renderScale,
    scene: Harbor,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    banner: false,
  });
}
boot();
