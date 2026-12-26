import { deviceLanguage } from './lang/index.js';
export const DEFAULT_SETTINGS = { lang: deviceLanguage(), musicOff: false, muted: false };
export const AD_CONFIG = {
  appId: 'ca-app-pub-7983529419004158~6514847856',
  interstitialId: 'ca-app-pub-7983529419004158/8903364164',
  rewardedId: 'ca-app-pub-7983529419004158/8949439502',
  rewardedInterstitialId: 'ca-app-pub-7983529419004158/6744104683',
  isTestMode: false,
  interstitialCooldown: 100,
  afterRewardQuiet: 60,
};
export const C = {
  surum: '0.06',
  headScale: 1.6,
  bossEvery: 5,
  twinGap: 0.24,
  anchorBoss: 4,
  cols: 17,
  rows: 13,
  cell: 52,
  step: 1 / 60,
  maxDelta: 0.1,
  lives: 3,
  wave: 20,
  limit: 4,
  ports: [0, 8, 16],
  start: 5,
  base: 8,
  spawn: 2.2,
  minSpawn: 1.1,
  ramp: 0.045,
  intro: 1.65,
  respawn: 1.25,
  grace: 3,
  slide: 0.44,
  snap: 0.31,
  radius: 0.42,
  hit: 0.47,
  shotStep: 0.16,
  fire: 0.34,
  fastShot: 13,
  doubleRate: 0.22,
  fireJitter: 0.55,
  hunt: 0.67,
  heroChance: 0.45,
  aimBonus: 3,
  wallCost: 0.7,
  blockCost: 2,
  waveSpan: 4,
  muzzle: 0.43,
  intercept: 0.26,
  collect: 0.72,
  blink: 0.135,
  warning: 3,
  turn: 0.32,
  dropEvery: 4,
  bonus: 500,
  expiry: 16,
  shield: 10,
  freeze: 9,
  fort: 15,
  spin: 4,
  flex: 1.2,
  burst: 0.42,
  ammo: 28,
  fx: 24,
  flash: 0.11,
  track: 8,
  steelChance: 0.12,
  waterChance: 0.12,
  // Reklam ödülleri (v0.06)
  prepFort: 30, // "Hazırlıklı gir": sonraki bölüm çelik kale süresi
  prepShield: 15, // ve kalkan süresi
  strongRank: 1, // "Güçlü başla": ilk seviye
  strongLives: 1, // ve ek can
  danger: 4, // üsse bu kadar kare yaklaşan düşman "destek" düğmesini yakar
};
// Oyun içi reklamlı destekler: tek tablo. icon = powers atlas karesi, time = saniye.
// Her destek bölümde bir kez alınır (game.boosted). Yeni destek = yeni satır + game.boost() içinde bir case + dil anahtarı b_<id>.
export const BOOSTS = {
  rank: { icon: 0 },
  steel: { icon: 3, time: 30 },
  freeze: { icon: 2, time: 12 },
  shield: { icon: 4, time: 20 },
  bomb: { icon: 1 },
  life: { icon: 5 },
};
// Hızlar kare/sn, süreler saniye
export const tanks = [
  { id: 'player', speed: 3.65, hp: 1, shot: 8, color: '#26b2ca' },
  // Normal: dalgıç tankı
  { id: 'diver', speed: 1.5, hp: 1, shot: 5, delay: 1.8, points: 100, color: '#2f9c8c' },
  // Güçlü: makinist (pilot gözlüklü) tankı, hızlı ve iki vuruşluk
  { id: 'mechanic', speed: 2.4, hp: 2, shot: 6.5, delay: 1.4, points: 200, color: '#9a5b34' },
  // Daha güçlü: viking tankı, dört vuruşluk, çelik delen mermi
  { id: 'viking', speed: 1.2, hp: 4, shot: 6, delay: 1.4, steel: true, points: 300, color: '#8a8f99' },
  // Boss tankları: aynı ekiplerin dev, kızıl-altın hâlleri. Her C.bossEvery bölümde dalganın son tankı.
  { id: 'diverBoss', boss: true, scale: 1.5, speed: 1.35, hp: 10, shot: 7, delay: 1.0, steel: true, twin: true, points: 1500, color: '#d8642c' },
  { id: 'mechanicBoss', boss: true, scale: 1.5, speed: 2.0, hp: 12, shot: 8, delay: 0.85, steel: true, twin: true, points: 2000, color: '#d8642c' },
  { id: 'vikingBoss', boss: true, scale: 1.55, speed: 1.1, hp: 16, shot: 7.5, delay: 0.75, steel: true, twin: true, points: 2500, color: '#d8642c' },
];
// Dalgalarda yalnız normal tanklar (1-3); boss ayrıca gelir.
export const waves = ['1112111211', '1121211213', '1231213212', '2132321233', '3232132323'];
export const powers = ['spinach', 'anchor', 'clock', 'shovel', 'shield', 'life'];
