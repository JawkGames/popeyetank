import { deviceLanguage } from './lang/index.js';
export const DEFAULT_SETTINGS = { lang: deviceLanguage(), musicOff: false, muted: false, controlMode: 'joystick' };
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
  surum: '0.26',
  headScale: 1.6,
  bossEvery: 5,
  twinGap: 0.16, // Çift sprite merkezleri arası 0.32 kare (önce 0.48).
  anchorBoss: 4,
  cols: 17,
  rows: 13,
  cell: 52,
  step: 1 / 60,
  maxDelta: 0.1,
  lives: 3,
  wave: 20,
  limit: 4,
  maxLimit: 8,
  maxWave: 56,
  offerGap: 35,
  offerTime: 12,
  ports: [0, 8, 16],
  start: 5,
  base: 8,
  spawn: 2.2,
  minSpawn: 1.1,
  ramp: 0.045,
  intro: 1.65,
  respawn: 0, // Can varsa aynı karede yeniden doğar.
  grace: 3,
  armorGrace: 0.75, // Bir çift mermi aynı anda iki zırh kademesini düşürmesin.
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
  spin: 2, // Tank rütbesi yükselince verilen kısa kalkan.
  flex: 1.2,
  burst: 0.42,
  ammo: 64,
  fx: 64,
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
// Kısa ödüllü geçiş: bölüm sonuna (veya can kaybına) kadar; uzun ödüllü: can kaybına kadar.
// Zırh rütbesi her darbede bir kademe düşer. Anlık ve zamanlı etkiler istisnadır.
export const BOOSTS = {
  rank: { icon:0, sustained:true, shortScope:'stage' },
  double: { icon:1, sustained:true, shortScope:'stage' },
  steel: { icon:2, sustained:true, shortScope:'stage' },
  freeze: { icon:3, time:9, sustained:true },
  shield: { icon:4, time:25, sustained:true },
  pierce: { icon:5, sustained:true, shortScope:'stage' },
  bomb: { icon:6, instant:true },
  life: { icon:7, instant:true },
  speed: { icon:8, sustained:true, shortScope:'stage' },
  rapid: { icon:9, sustained:true, shortScope:'stage' },
  magnet: { icon:10, sustained:true, shortScope:'stage' },
};
// Hızlar kare/sn, süreler saniye
export const tanks = [
  { id: 'player', speed: 3.65, hp: 1, shot: 8, color: '#26b2ca' },
  // Normal: dalgıç tankı
  { id: 'diver', speed: 1.5, hp: 1, shot: 5, delay: 1.8, points: 100, color: '#2f9c8c' },
  // Güçlü: sarı makinist, üç vuruşluk ve çelik kırabilen normal tank.
  { id: 'mechanic', speed: 1.9, hp: 3, shot: 6.5, delay: 1.4, steel: true, points: 200, color: '#9a5b34' },
  // Daha güçlü: viking tankı, dört vuruşluk; çeliği kıramaz.
  { id: 'viking', speed: 1.2, hp: 4, shot: 6, delay: 1.4, points: 300, color: '#8a8f99' },
  // Boss tankları: aynı ekiplerin dev, kızıl-altın hâlleri. Her C.bossEvery bölümde dalganın son tankı.
  { id: 'diverBoss', boss: true, special:'summon', scale: 1.65, speed: 1.2, hp: 14, shot: 7, delay: 1.0, steel: true, twin: true, points: 1500, color: '#d8642c' },
  { id: 'mechanicBoss', boss: true, special:'meteor', scale: 1.65, speed: 1.7, hp: 18, shot: 8, delay: 0.85, steel: true, twin: true, points: 2000, color: '#d8642c' },
  { id: 'vikingBoss', boss: true, special:'charge', scale: 1.7, speed: 1.1, hp: 22, shot: 7.5, delay: 0.75, steel: true, twin: true, points: 2500, color: '#d8642c' },
  {id:'scout',speed:3.05,hp:1,shot:6.1,delay:1.65,points:150,color:'#df5030'},
  {id:'frostBoss',boss:true,special:'frost',scale:1.68,speed:1.25,hp:22,shot:6.5,delay:1.05,steel:true,twin:true,points:2800,color:'#65c9e9'},
  {id:'phantomBoss',boss:true,special:'portal',scale:1.68,speed:1.8,hp:22,shot:7,delay:.95,steel:true,twin:true,points:3000,color:'#8760be'},
  {id:'tideBoss',boss:true,special:'tide',scale:1.68,speed:1.55,hp:26,shot:7,delay:1.02,steel:true,twin:true,points:3200,color:'#16a9b0'},
  {id:'dynamoBoss',boss:true,special:'pulse',scale:1.70,speed:1.4,hp:28,shot:7.3,delay:1.05,steel:true,twin:true,points:3400,color:'#e99b24'},
  {id:'repairBoss',boss:true,special:'repair',scale:1.72,speed:1.15,hp:30,shot:7.1,delay:.97,steel:true,twin:true,points:3600,color:'#e65232'},
  {id:'inkBoss',boss:true,special:'ink',scale:1.67,speed:1.9,hp:32,shot:7.4,delay:.95,steel:true,twin:true,points:3800,color:'#344f80'},
];
// Oyuncu rütbesi I–IV: önceki yükseltmelerden daha belirgin, kademeli arcade atış temposu.
// Hız kare/sn, bekleme saniye, sınır tekli atışların eşzamanlı sayısı.
export const rankFire = Object.freeze([
  Object.freeze({speed:tanks[0].shot, cooldown:C.fire, limit:1}),
  Object.freeze({speed:C.fastShot, cooldown:.28, limit:2}),
  Object.freeze({speed:14, cooldown:C.doubleRate, limit:3}),
  Object.freeze({speed:15, cooldown:.18, limit:4}),
]);
// Dalgalarda yalnız normal tanklar (1-3); boss ayrıca gelir.
export const waves = ['1117111211', '1171217213', '1731213272', '2172321733', '3272137323'];
export const powers = ['spinach','anchor','clock','shovel','shield','life'];
// Every fifth stage rotates the nine bosses. Original tank type IDs are stable.
export const bossTypes = Object.freeze([4,5,6,8,9,10,11,12,13]);
export function bossIndex(stage){
  return Math.max(0,Math.floor(stage/C.bossEvery)-1)%bossTypes.length;
}
// Rank spinach used to be 1/6 of drops; now exactly 1/3.
export function powerDrop(r=Math.random()){
  return r<1/3?0:1+Math.min(powers.length-2,Math.floor((r-1/3)*1.5*(powers.length-1)));
}
