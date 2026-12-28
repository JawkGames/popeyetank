import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../js/game.js';
import {C,tanks,BOOSTS,bossTypes,bossIndex,powerDrop} from '../js/config.js';
import {layout} from '../js/levels.js';
import {Tiles,HOME} from '../js/tiles.js';
import {variant} from '../js/sprites.js';
import {AdsManager} from '../js/ads.js';
const audio={play(){},setBackground(){}}, save={setHiScore(){},unlockStage(){}},input={dir:-1,fire:false};
function run(stage=1){const g=new Game(audio,save,()=>{});g.start(false,stage);g.state='play';return g}
function tick(g,seconds){for(let i=0;i<Math.round(seconds/C.step);i++)g.tick(input)}
function frozenRun(stage=1){let g=run(stage);g.spawn=Infinity;g.count=1;g.hero.shield=Infinity;return g;}
test('classic and deterministic endless stages: all dimensions, boss only on fifth, exact repeat',()=>{
 for(let stage=1;stage<=2500;stage++){const s=layout(stage);assert.equal(s.length,C.cols*C.rows);assert.equal(s,layout(stage));assert.equal(s.includes('H'),stage%5!==0);if(stage>32&&stage%5)for(let y=0;y<11;y++)for(const x of [0,8,16])assert.equal(s[y*C.cols+x],y===1&&x===8?'s':'.')}
});
test('999 far stages have bounded wave size, concurrency, available slots',()=>{for(const n of [1,2,30,33,99,999,1000000,Number.MAX_SAFE_INTEGER-8]){let g=run(n);assert.ok(g.waveGoal<=C.maxWave);assert.ok(g.activeLimit<=C.maxLimit);assert.ok(g.units.length>g.activeLimit);assert.ok(g.hero.active)}});
test('Scout is distinct and quickest; progressive real armor states render separate bitmaps',()=>{assert.ok(tanks[7].speed>tanks[1].speed&&tanks[7].speed>tanks[2].speed);assert.equal(tanks[2].hp,3);assert.equal(tanks[3].hp,4);for(const i of [2,3])assert.equal(new Set(Array.from({length:tanks[i].hp},(_,j)=>variant(i,j+1,tanks[i].hp).join(':'))).size,tanks[i].hp);for(const i of bossTypes)assert.equal(new Set([tanks[i].hp,Math.ceil(tanks[i].hp/2),1].map(h=>variant(i,h,tanks[i].hp).join(':'))).size,3)});
test('short support lasts stage, long support crosses stages but resets on actual death',()=>{
 for(const id of ['rank','double','steel','speed','rapid','pierce','magnet']){
   let g=frozenRun();assert.equal(g.boost(id,false),true);assert.equal(g.boostScope(id),'stage');assert.equal(g.boost(id,true),false);
   tick(g,65);assert.ok(g.activeBoost(id));g.next();assert.equal(g.activeBoost(id),false);assert.equal(g.effectiveRank,0);
   g=frozenRun();assert.ok(g.boost(id,true));assert.equal(g.boostScope(id),'life');tick(g,65);assert.ok(g.activeBoost(id));g.next();assert.ok(g.activeBoost(id));assert.equal(g.boostScope(id),'life');
   if(id==='rank'){assert.equal(g.effectiveRank,1);g.hero.shield=0;g.hit(g.hero);assert.equal(g.effectiveRank,0);assert.equal(g.lives,C.lives);}
   g.hero.shield=0;g.hit(g.hero);assert.ok(!g.activeBoost(id));assert.equal(g.lives,C.lives-1);assert.ok(g.hero.active);
 }
});
test('three armor upgrades require three hits before a fourth hit loses a life, respawns immediately',()=>{
 const g=frozenRun();for(let i=0;i<3;i++)g.power('spinach');assert.equal(g.effectiveRank,3);assert.equal(g.hero.hp,1);
 for(let n=2;n>=0;n--){g.hero.shield=0;g.hit(g.hero);assert.equal(g.effectiveRank,n);assert.equal(g.hero.hp,1);assert.equal(g.lives,C.lives);assert.ok(g.hero.active);}
 g.hero.shield=0;g.hit(g.hero);assert.equal(g.lives,C.lives-1);assert.ok(g.hero.active);assert.equal(g.hero.hp,1);assert.equal(g.hero.shield,C.grace);assert.equal(g.state,'play');
 g.hero.shield=0;g.hit(g.hero);assert.ok(g.hero.active);g.hero.shield=0;g.hit(g.hero);assert.equal(g.lives,0);assert.equal(g.hero.active,false);assert.equal(g.state,'over');
});
test('damage consumes temporary rank before permanent earned armor and retains other supports',()=>{
 const g=frozenRun();g.power('spinach');assert.ok(g.boost('rank',false));g.boost('double',true);
 assert.equal(g.effectiveRank,2);g.hero.shield=0;g.hit(g.hero);assert.equal(g.rank,1);assert.equal(g.effectiveRank,1);assert.equal(g.lives,C.lives);assert.equal(g.activeBoost('rank'),false);assert.ok(g.activeBoost('double'));
 g.hero.shield=0;g.hit(g.hero);assert.equal(g.effectiveRank,0);assert.ok(g.activeBoost('double'));g.hero.shield=0;g.hit(g.hero);assert.equal(g.activeBoost('double'),false);assert.ok(g.hero.active);
});
test('long ranks can be purchased across stages; spinach at max consumes temporary rank safely',()=>{
 let g=frozenRun();g.boost('rank',true);g.next();assert.equal(g.effectiveRank,1);assert.ok(g.boost('rank',true));g.next();assert.equal(g.effectiveRank,2);g.boost('rank',false);assert.equal(g.effectiveRank,3);
 g.power('spinach');assert.equal(g.rank,3);assert.equal(g.activeBoost('rank'),false);g.hero.shield=0;g.hit(g.hero);assert.equal(g.effectiveRank,2);
});
test('actual death and continue remove every support including timed and defensive ones',()=>{
 const g=frozenRun();
 for(const id of ['steel','freeze','shield','double','pierce','speed','rapid','magnet'])assert.ok(g.boost(id,true));
 // Force a legitimate unprotected hit after the recharging shield has already blocked one.
 g.hero.shield=0;g.shieldRecharge=9;g.hit(g.hero);
 assert.equal(g.lives,C.lives-1);assert.ok(g.hero.active);assert.deepEqual(Object.keys(g.boostTimers),[]);assert.equal(g.freeze,0);assert.equal(g.fort,0);assert.equal(g.freezePulse,0);assert.equal(g.shieldRecharge,0);
 assert.ok(g.canBoost('double'));g.boost('double',true);g.continue();assert.equal(g.lives,1);assert.equal(g.activeBoost('double'),false);assert.equal(g.effectiveRank,0);
});
test('short freeze and shield bounded; long renews per stage without permanent invulnerability',()=>{
 let g=frozenRun();g.boost('freeze',false);g.boost('shield',false);tick(g,26);assert.equal(g.activeBoost('freeze'),false);assert.equal(g.activeBoost('shield'),false);assert.ok(g.freeze<=0);
 g=frozenRun();g.boost('freeze',true);g.boost('shield',true);g.next();assert.equal(g.freeze,12);assert.equal(g.hero.shield,10);assert.equal(g.boostScope('freeze'),'life');assert.equal(g.boostScope('shield'),'life');
 g.hero.shield=0;g.hit(g.hero);assert.equal(g.lives,C.lives);assert.equal(g.shieldRecharge,10);g.hit(g.hero);assert.equal(g.lives,C.lives-1);assert.equal(g.activeBoost('freeze'),false);
});
test('rank temporary never changes earned rank; actual twin shots and piercing',()=>{const g=frozenRun();g.boost('rank',false);assert.equal(g.effectiveRank,1);assert.equal(g.rank,0);g.boost('double',true);g.boost('pierce',true);g.shoot(g.hero);const shots=g.shots.filter(s=>s.active&&!s.enemy);assert.equal(shots.length,2);assert.ok(shots.every(s=>s.steel));});
test('freeze long stage reward pulses and does not permanently stop play',()=>{const g=frozenRun();g.boost('freeze',true);assert.ok(g.freeze>0);tick(g,17);assert.ok(g.freeze<0);tick(g,8);assert.ok(g.freeze>0);tick(g,5);assert.ok(g.freeze<0);});
test('normal wave expands gradually with scout available',()=>{const a=run(1),b=run(29),c=run(99);assert.ok(a.waveGoal<b.waveGoal&&b.waveGoal<c.waveGoal);let scouts=0;for(let i=0;i<b.waveGoal;i++){b.launch();for(const u of b.units.slice(1)){if(u.active){if(u.type===7)scouts++;u.active=false;b.count--}}}assert.ok(scouts>0);assert.equal(b.sent,b.waveGoal)});
test('boss arena no base; all five bosses trigger unique abilities and can clear',()=>{for(const stage of [5,10,15,20,25]){const g=run(stage);assert.equal(g.map.type.includes('H'),false);g.launch();assert.equal(g.waveGoal,1);let t=g.units.find(u=>u.active&&u.type===g.bossType);assert.ok(t);t.special=0;g.bossTick(t,.1);if(stage===5)assert.ok(g.count>1);if(stage===10)assert.ok(g.hazards.length>=2);if(stage===15)assert.ok(t.charge>0&&t.shield>0);if(stage===20)assert.ok(g.iceFields.length>=2);if(stage===25)assert.ok(t.portal&&t.portal.delay>0);g.fortify(5);assert.ok(!g.map.type.includes('H'));for(const e of g.units.slice(1))if(e.active)g.kill(e);g.tick(input);assert.equal(g.state,'clear')}});
test('meteor warning permits dodging; no hit if outside warning',()=>{let g=run(10);g.hero.shield=0;const lives=g.lives;g.hazards=[{x:8,y:5,life:.01,active:true}];g.hero.x=1;g.hero.y=11;g.tick(input);assert.equal(g.lives,lives);g.hazards=[{x:1,y:11,life:.01,active:true}];g.hero.shield=0;g.tick(input);assert.equal(g.lives,lives-1)});
test('life and near/all bomb rewards honest one-shot, stage saves preserved',()=>{let g=run();let n=g.lives;g.boost('life',false);assert.equal(g.lives,n+1);g=run();n=g.lives;g.boost('life',true);assert.equal(g.lives,n+2);assert.equal(g.boost('life',true),false)});
function mockAd(consent=true){
 let callbacks={};const p={requestConsentInfo:async()=>({canRequestAds:consent}),initialize:async()=>{},addListener:async(n,cb)=>{callbacks[n]=cb},prepareInterstitial:async()=>{},prepareRewardVideoAd:async()=>{},prepareRewardInterstitialAd:async()=>{},showInterstitial:async()=>({}),showRewardVideoAd:async()=>({amount:1}),showRewardInterstitialAd:async()=>({amount:1})};
 globalThis.window={Capacitor:{isNativePlatform:()=>true,Plugins:{AdMob:p}}};globalThis.document={hidden:false};
 return {p,callbacks,async create(){const a=new AdsManager();await a.init(audio);await new Promise(r=>setTimeout(r,0));return a}};
}
test('reward only on earned event plus dismissal; truthy show result alone has no reward',async()=>{let m=mockAd(),a=await m.create();const p=a.showRewarded();m.callbacks.onRewardedVideoAdDismissed();assert.equal(await p,false);await new Promise(r=>setTimeout(r,0));const q=a.showRewarded();m.callbacks.onRewardedVideoAdReward();m.callbacks.onRewardedVideoAdDismissed();assert.equal(await q,true);const b=a.showRewardedInterstitial();m.callbacks.onRewardedInterstitialAdReward();m.callbacks.onRewardedInterstitialAdDismissed();assert.equal(await b,true);});
test('consent false disables production ads',async()=>{const a=await mockAd(false).create();assert.equal(await a.showRewarded(),false)});

test('endless routes connect every open spawn to the defense area',()=>{
 for(let n=33;n<=2532;n++){if(n%5===0)continue;const board=layout(n),seen=new Set([0]),queue=[0];
 for(let j=0;j<queue.length;j++){const i=queue[j],x=i%C.cols,y=Math.floor(i/C.cols);
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=b*C.cols+a;if(a<0||a>=C.cols||b<0||b>=C.rows||seen.has(k)||'swH'.includes(board[k]))continue;seen.add(k);queue.push(k)}}
 for(const x of [0,8,16])assert.ok(seen.has(x),String(n));
 assert.ok(seen.has(11*C.cols+5),String(n));
 }
});

test('normal-stage central spawn always starts with steel exactly one cell below, not on the spawn',()=>{
 for(let stage=1;stage<5001;stage++){const g=new Tiles(stage);if(g.arena)continue;
  assert.ok(g.open(8,0));assert.equal(g.type[C.cols+8],'s');assert.equal(g.mask[C.cols+8],15);
  assert.equal(g.impact({x:8,y:1,d:2,enemy:true,steel:false}),'metal');assert.equal(g.type[C.cols+8],'s');
 }
});
test('nine boss cycle preserves the first five and adds four distinct arenas',()=>{
 assert.deepEqual(Array.from({length:18},(_,i)=>bossTypes[bossIndex((i+1)*5)]),[4,5,6,8,9,10,11,12,13,4,5,6,8,9,10,11,12,13]);
 assert.notEqual(layout(20),layout(25));
});
test('rank spinach is exactly twice the original probability, other pickups remain available',()=>{
 const counts=Array(6).fill(0);
 for(let i=0;i<15000;i++)counts[powerDrop((i+.5)/15000)]++;
 assert.deepEqual(counts,[5000,2000,2000,2000,2000,2000]);
 const g=run(1);const orig=Math.random;
 try{Math.random=()=>.30;g.place(g.units[1],1,4,4,2,true);g.count=1;g.kill(g.units[1]);assert.equal(g.items.find(x=>x.active).id,0);}
 finally{Math.random=orig}
});
test('icebreaker fields are telegraphed, halve movement and expire',()=>{
 let g=run(20);g.launch();const t=g.units.find(u=>u.active&&u.type===8);
 g.hero.x=8;g.hero.y=11;g.hero.d=0;t.special=0;g.bossTick(t,.1);assert.ok(g.iceFields.some(f=>f.x===8&&f.y===11&&f.delay>0));
 g.iceFields=[{x:8,y:11,delay:0,life:4}];g.move(g.hero,0,.1);const slow=11-g.hero.y;
 g.hero.x=8;g.hero.y=11;g.hero.d=0;g.iceFields=[];g.move(g.hero,0,.1);assert.ok(Math.abs((11-g.hero.y)/slow-2)<1e-8);
 g.iceFields=[{x:8,y:11,delay:0,life:.001}];g.tick(input);assert.equal(g.iceFields.length,0);
});
test('phantom telegraphs a relocation and never arrives onto the player',()=>{
 const g=run(25);g.launch();const t=g.units.find(u=>u.active&&u.type===9);t.special=0;g.bossTick(t,.1);
 assert.ok(t.portal);const {x,y}=t.portal;assert.ok(g.map.open(x,y));const old=[t.x,t.y];
 g.bossTick(t,.5);assert.deepEqual([t.x,t.y],old);
 g.bossTick(t,.7);assert.deepEqual([t.x,t.y],[x,y]);assert.equal(t.portal,null);
 t.portal={x:g.hero.x,y:g.hero.y,delay:.01};g.bossTick(t,.1);assert.deepEqual([t.x,t.y],[x,y]);
});

test('all four player ranks progressively increase real shot speed and cadence; rapid bonus still stacks',()=>{
 const speed=[],cool=[],limits=[];
 for(let rank=0;rank<4;rank++){
  const g=frozenRun();g.rank=rank;g.shoot(g.hero);speed.push(g.shots.find(p=>p.active).speed);cool.push(g.hero.cool);
  for(let i=0;i<6;i++){g.hero.cool=0;g.shoot(g.hero);}
  limits.push(g.shots.filter(p=>p.active&&!p.enemy).length);
  g.shots.forEach(p=>p.active=false);g.hero.cool=0;g.boost('rapid',true);g.shoot(g.hero);
  assert.equal(g.hero.cool,cool[rank]*.63);
 }
 assert.deepEqual(speed,[8,13,14,15]);assert.deepEqual(cool,[.34,.28,.22,.18]);assert.deepEqual(limits,[1,2,3,4]);
 const g=frozenRun();g.boost('rank',false);g.shoot(g.hero);assert.equal(g.shots.find(p=>p.active).speed,13);
 g.next();g.shoot(g.hero);assert.equal(g.shots.find(p=>p.active).speed,8);
});
test('player and all nine boss paired shots are symmetrical, closer and parallel in every heading',()=>{
 for(const type of [0,...bossTypes])for(let d=0;d<4;d++){
  const g=frozenRun(),t=type?g.units[1]:g.hero;
  if(type)g.place(t,type,8,4,d);else{g.boost('double',true);t.d=d;}
  t.cool=0;g.shoot(t);
  const [p,q,...rest]=g.shots.filter(p=>p.active);
  assert.ok(p&&q&&!rest.length);assert.equal(p.d,d);assert.equal(q.d,d);
  assert.equal(p.speed,q.speed);
  assert.ok(Math.abs(Math.hypot(p.x-q.x,p.y-q.y)-.32)<1e-9);
  assert.ok(Math.abs((p.x+q.x)/2-t.x-[0,1,0,-1][d]*C.muzzle)<1e-9);
  assert.ok(Math.abs((p.y+q.y)/2-t.y-[-1,0,1,0][d]*C.muzzle)<1e-9);
  if(type)assert.equal(p.speed,tanks[type].shot);
 }
});

test('only three-life yellow mechanic can break steel among the regular enemies, bosses keep their ability',()=>{
 for(const type of [1,2,3,7,...bossTypes]){
  const g=frozenRun(),t=g.units[1];g.place(t,type,8,4,2);t.cool=0;g.shoot(t);
  const shots=g.shots.filter(p=>p.active);
  assert.ok(shots.length);assert.equal(!!shots[0].steel,type===2||bossTypes.includes(type));
 }
 assert.equal(tanks[2].hp,3);assert.equal(tanks[3].hp,4);
});
test('steel takes four separate quadrant hits in all directions; ordinary shots do not damage it',()=>{
 for(let d=0;d<4;d++)for(const off of [-.21,.21]){
  const m=new Tiles(1),x=8,y=1,i=y*C.cols+x;
  const shot={d,enemy:true,steel:true,x:x+(d%2?0:off),y:y+(d%2?off:0)};
  const ordinary={...shot,steel:false};
  assert.equal(m.impact(ordinary),'metal');assert.equal(m.mask[i],15);assert.equal(m.revision,0);
  const front=(d%2===1)?(d===3?1:0)+(off>0?2:0):(d===0?2:0)+(off>0?1:0);
  const side=d%2?2:1,back=d%2?1:2;
  let expected=15;
  for(const q of [front,front^side,front^back,front^side^back]){
   const rev=m.revision;expected&=~(1<<q);
   assert.equal(m.impact(shot),'wall');assert.equal(m.mask[i],expected);assert.equal(m.revision,rev+1);
   assert.equal(m.type[i],expected?'s':'.');assert.equal(m.open(x,y),!expected);
   if(expected){assert.equal(m.impact(ordinary),'metal');assert.equal(m.mask[i],expected)}
  }
  assert.equal(m.impact(shot),undefined);
 }
});

test('pickup and both rank rewards grant exactly two seconds of protection, preserving longer shield',()=>{
 for(const kind of ['pickup','short','long']){
  const g=frozenRun();
  g.hero.shield=0;
  if(kind==='pickup')g.power('spinach');else g.boost('rank',kind==='long');
  assert.equal(g.effectiveRank,1);assert.equal(g.hero.shield,2);
  tick(g,2.1);assert.ok(g.hero.shield<=0);
 }
 const g=frozenRun();g.hero.shield=7;g.power('spinach');assert.equal(g.hero.shield,7);
});
test('ordinary enemies continue to spawn during freeze and stop instantly without overlap, even when a port frees',()=>{
 const g=run(1);g.power('clock');tick(g,5);
 assert.equal(g.sent,3);assert.equal(g.count,3);assert.ok(g.freeze>0);
 const frozen=g.units.slice(1).filter(t=>t.active);
 assert.deepEqual(frozen.map(t=>t.x).sort((a,b)=>a-b),[0,8,16]);assert.ok(frozen.every(t=>t.y===0&&t.cool===tanks[t.type].delay));
 assert.equal(g.shots.filter(p=>p.active&&p.enemy).length,0);
 g.kill(frozen[0]);tick(g,2.25);assert.equal(g.sent,4);assert.equal(g.count,3);assert.ok(g.units.slice(1).filter(t=>t.active).every(t=>t.y===0));
 g.freeze=0;tick(g,.3);assert.ok(g.units.slice(1).some(t=>t.active&&t.cool<tanks[t.type].delay));
});
test('a boss can also spawn during global freeze and its special cooldown does not advance',()=>{
 const g=run(5);g.boost('freeze',true);tick(g,1);
 const t=g.units.find(t=>t.active&&t.type===g.bossType);
 assert.ok(t);assert.equal(t.x,8);assert.equal(t.y,1);assert.equal(t.special,4);assert.equal(t.cool,tanks[t.type].delay);
 assert.equal(g.shots.filter(p=>p.active&&p.enemy).length,0);
 g.freeze=0;tick(g,.3);assert.ok(t.special<4);
});
test('player shots cannot damage base ring bricks or steel even with steel-piercing, while enemies still can',()=>{
 const m=new Tiles(1);
 const ringCoords=[[7,12],[9,12],[7,11],[8,11],[9,11]];
 for(const fortified of [false,true]){
  m.fort(fortified);
  for(const [x,y] of ringCoords){
   const i=y*C.cols+x,beforeType=m.type[i],beforeMask=m.mask[i];
   assert.equal(m.impact({x,y,d:2,enemy:false,steel:false}),'metal');
   assert.equal(m.impact({x,y,d:2,enemy:false,steel:true}),'metal');
   assert.equal(m.type[i],beforeType);assert.equal(m.mask[i],beforeMask);
  }
 }
 m.fort(false);
 assert.equal(m.impact({x:8,y:11,d:2,enemy:true,steel:false}),'wall');
 assert.notEqual(m.mask[11*C.cols+8],15);
 m.fort(true);
 assert.equal(m.impact({x:8,y:11,d:2,enemy:true,steel:true}),'wall');
 assert.notEqual(m.mask[11*C.cols+8],15);
});

test('four new arenas are distinct, base-free, spawn the assigned boss and clear without lingering fields',()=>{
 const arenas=[30,35,40,45].map(layout);assert.equal(new Set(arenas).size,4);
 for(const [stage,type] of [[30,10],[35,11],[40,12],[45,13]]){
  const g=run(stage);g.launch();const b=g.units.find(u=>u.active&&u.type===type);assert.ok(b);assert.equal(g.bossType,type);assert.ok(!g.map.type.includes('H'));assert.ok(g.map.open(8,1));
  g.kill(b);g.tick(input);assert.equal(g.state,'clear');assert.equal(g.bossFields.length,0);
 }
});
test('tide row is telegraphed, avoidable and deals at most one hit per wave',()=>{
 const g=run(30);g.launch();const b=g.units.find(u=>u.active&&u.type===10);
 g.hero.x=8;g.hero.y=10;g.hero.shield=0;const lives=g.lives;
 b.special=0;g.bossTick(b,.01);let [f]=g.bossFields;assert.equal(f.kind,'tide');assert.equal(f.y,10);assert.ok(f.delay>1);
 g.tickBossFields(.7);assert.equal(g.lives,lives);g.hero.y=9;g.tickBossFields(.8);assert.equal(g.lives,lives);
 g.bossFields=[];g.hero.y=10;b.special=0;g.bossTick(b,.01);g.tickBossFields(1.5);assert.equal(g.lives,lives-1);g.tickBossFields(.4);assert.equal(g.lives,lives-1);
});
test('dynamo pulse has a fixed warning and safe exterior; freeze pauses unreleased cast',()=>{
 const g=run(35);g.launch();const b=g.units.find(u=>u.active&&u.type===11);
 b.special=0;g.bossTick(b,.01);const f=b.cast;assert.equal(f.kind,'pulse');assert.ok(f.radius>=2.4);
 g.freeze=2;const delay=f.delay;g.tickBossFields(1);assert.equal(f.delay,delay);
 g.freeze=0;g.hero.shield=0;g.hero.x=0;g.hero.y=12;let lives=g.lives;g.tickBossFields(1.6);assert.equal(g.lives,lives);assert.equal(b.cast,null);
 b.special=0;g.bossTick(b,.01);g.hero.x=b.x;g.hero.y=b.y;g.tickBossFields(1.6);assert.equal(g.lives,lives-1);
});
test('iron lobster repair is interruptible, capped and never exceeds initial armor',()=>{
 const g=run(40);g.launch();const b=g.units.find(u=>u.active&&u.type===12);
 b.hp-=8;b.special=0;g.bossTick(b,.01);assert.ok(b.repair);const hp=b.hp;g.hit(b);assert.equal(b.repair,null);assert.equal(b.hp,hp-1);
 for(let i=0;i<2;i++){b.hp=b.maxHp-8;b.special=0;g.bossTick(b,.01);assert.ok(b.repair);g.bossTick(b,2.4);assert.ok(b.hp>b.maxHp-8&&b.hp<=b.maxHp);assert.equal(b.repair,null)}
 b.hp-=8;b.special=0;g.bossTick(b,.01);assert.equal(b.repair,null);assert.equal(b.repairCount,3);
});
test('ink blocks only firing inside an activated ink tile and expires',()=>{
 const g=run(45);g.launch();const b=g.units.find(u=>u.active&&u.type===13);g.hero.x=8;g.hero.y=10;g.hero.d=0;
 b.special=0;g.bossTick(b,.01);const f=g.bossFields.find(f=>f.x===8&&f.y===10);assert.ok(f&&f.delay>0);
 g.shoot(g.hero);assert.ok(g.shots.some(p=>p.active&&!p.enemy));g.shots.forEach(p=>p.active=false);g.hero.cool=0;
 g.tickBossFields(1.1);g.shoot(g.hero);assert.ok(!g.shots.some(p=>p.active&&!p.enemy));
 g.hero.x=8;g.hero.y=12;g.shoot(g.hero);assert.ok(g.shots.some(p=>p.active&&!p.enemy));
 g.tickBossFields(5);assert.equal(g.bossFields.length,0);
});
