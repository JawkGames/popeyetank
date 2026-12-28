import { C, tanks, waves, powers, BOOSTS, bossTypes, bossIndex, powerDrop, rankFire } from './config.js';
import { Tiles, index, HOME } from './tiles.js';
const X = [0, 1, 0, -1],
  Y = [-1, 0, 1, 0],
  abs = Math.abs,
  round = Math.round;
const pool = (n) => Array.from({ length: n }, () => ({ active: false }));
const free = (p) => {
  for (let i = 0; i < p.length; i++) if (!p[i].active) return p[i];
};
const near = (t, x, y, r) => abs(t.x - x) < r && abs(t.y - y) < r;
const { rows: H, cols: W } = C;
export class Game {
  constructor(audio, save, notify) {
    this.audio = audio;
    this.save = save;
    this.notify = notify;
    this.units = pool(1 + C.maxLimit);
    this.hero = this.units[0];
    this.shots = pool(C.ammo);
    this.effects = pool(C.fx);
    this.items = pool(16);
    this.state = 'menu';
  }
  mode(state) {
    this.state = state;
    this.notify(state);
  }
  start(strong=false,stage=1) {
    this.score = 0;
    this.rank = strong ? C.strongRank : 0;
    this.lives = C.lives + (strong ? C.strongLives : 0);
    this.used = this.prep = false;
    this.boostTimers={};this.boostScopes={};
    this.stage=Math.max(0,Math.min(Number.MAX_SAFE_INTEGER-2,Math.floor(stage)-1));
    this.next();
  }
  // Reklam: bu bölümü 3 canla baştan oynat (skor bölüm başındaki değerine döner).
  retry() {
    this.score = this.initial;
    this.lives = C.lives;
    this.rank = 0;
    this.boostTimers={};this.boostScopes={};
    this.stage--;
    this.next();
  }
  // Reklam: bölüm skorunu ikiye katla (bölüm sonunda bir kez).
  double() {
    this.doubled = true;
    this.award(this.score - this.initial);
  }
  get effectiveRank(){return Math.min(3,this.rank+(this.activeBoost('rank')&&this.boostScopes.rank==='stage'?1:0))}
  activeBoost(id){return (this.boostTimers?.[id]||0)>0}
  boostScope(id){return this.activeBoost(id)?this.boostScopes?.[id]:null}
  canBoost(id,long=null){
    return !!BOOSTS[id]&&!this.boosted.has(id)
      &&(id==='rank'?this.effectiveRank<3:!this.activeBoost(id))
      &&(id!=='bomb'||this.units.some(t=>t.active&&t.type&&(long!==false||Math.hypot(t.x-this.hero.x,t.y-this.hero.y)<=5)));
  }
  boost(id,long=false){
    if(!this.canBoost(id,long))return false;
    const b=BOOSTS[id],h=this.hero,
      scope=long?'life':b.shortScope==='stage'?'stage':'time',
      period=scope==='time'?b.time:Infinity;
    this.boosted.add(id);
    if(b.sustained){this.boostTimers[id]=period;this.boostScopes[id]=scope;}
    switch(id){
      case 'rank':
        // Uzun ödül asıl zırh kademesini artırır; kısa sadece mevcut bölüme ekler.
        if(long)this.rank=Math.min(3,this.rank+1);
        this.flex=C.flex;h.shield=Math.max(h.shield,C.spin);this.burst(h.x,h.y,10);break;
      case 'steel': this.fortify(period);break;
      case 'freeze': this.freeze=Math.max(this.freeze,long?12:b.time);if(long)this.freezePulse=24;break;
      case 'shield': if(!h.active&&this.lives>0)this.revive();h.shield=Math.max(h.shield,long?10:b.time);this.shieldRecharge=0;break;
      case 'bomb':
        this.burst(h.x,h.y,11);
        for(const t of this.units){if(!t.active||!t.type)continue;if(!long&&Math.hypot(t.x-h.x,t.y-h.y)>5)continue;
          if(tanks[t.type].boss){t.hp=Math.max(1,t.hp-(long?4:2));t.hurt=C.flash;this.burst(t.x,t.y,7)}else this.kill(t)}
        break;
      case 'life':this.lives+=long?2:1;this.burst(h.x,h.y,13);break;
      default:this.burst(h.x,h.y,10);break;
    }
    const sfx={rank:'upgrade',steel:'fortify',freeze:'freeze',shield:'shield_on',bomb:'anchor',life:'life'}[id]||'boost';
    this.audio.play(sfx,0.82,1,0.02);this.offerUntil=0;return true;
  }
  // Yeni can, eski tankın tüm reklam desteklerini ve zırhını kaybeder.
  resetLife(){
    for(const id of Object.keys(BOOSTS)){
      if(BOOSTS[id].sustained)this.boosted?.delete(id);
    }
    this.boostTimers={};this.boostScopes={};
    this.rank=0;this.freeze=0;this.freezePulse=0;this.shieldRecharge=0;this.flex=0;
    if(this.fort>0){this.fort=0;this.wall(false);}
    for(const p of this.shots)if(p.active&&!p.enemy)p.active=false;
  }
  // Üs tehlikede mi (düşman üsse yakın) ya da son can mı: destek düğmesi yanar.
  danger() {
    if (this.lives <= 1) return true;
    if(this.bossLevel)return this.hazards?.length>0||this.iceFields?.length>0||this.bossFields?.length>0||this.units.some(t=>t.active&&(t.portal||t.repair));
    for (let i = 1; i < this.units.length; i++) {
      const t = this.units[i];
      if (t.active && t.y >= H - 1 - C.danger && abs(t.x - C.base) <= C.danger) return true;
    }
    return false;
  }
  fortify(time) {
    this.wall(true);
    this.fort = Math.max(this.fort, time);
    for (const idx of this.map.jousters) this.burst(idx % W, Math.floor(idx / W), 12);
  }
  next() {
    for (const list of [this.units, this.shots, this.effects, this.items])
      for (const a of list) a.active = false;
    this.map=new Tiles(++this.stage);this.save.unlockStage?.(this.stage);
    this.bossLevel=this.map.arena;this.bossType=bossTypes[bossIndex(this.stage)];
    this.waveGoal=this.bossLevel?1:Math.min(C.maxWave,C.wave+Math.floor((this.stage-1)*.8));
    this.activeLimit=Math.min(C.maxLimit,C.limit+Math.floor((this.stage-1)/8));
    const inherited=Object.keys(this.boostTimers||{}).filter(id=>this.boostScopes[id]==='life'&&this.activeBoost(id));
    this.boostTimers=Object.fromEntries(inherited.map(id=>[id,Infinity]));
    this.boostScopes=Object.fromEntries(inherited.map(id=>[id,'life']));
    this.hazards=[];this.iceFields=[];this.bossFields=[];this.offerNext=C.offerGap;this.offerUntil=0;this.freezePulse=0;this.shieldRecharge=0;
    this.tally = new Uint8Array(tanks.length);
    this.time = this.count = this.sent = this.spawn = this.freeze = this.fort = this.flex = this.respawn = 0;
    this.initial = this.score;
    this.ready = C.intro;
    this.boosted = new Set();
    this.doubled = false;
    this.revive();
    if(this.activeBoost('steel'))this.fortify(Infinity);
    if(this.activeBoost('freeze')){this.freeze=12;this.freezePulse=24;}
    if(this.activeBoost('shield'))this.hero.shield=Math.max(this.hero.shield,10);
    if (this.prep) {
      // Reklam: "hazırlıklı gir" ödülü
      this.prep = false;
      this.fortify(C.prepFort);
      this.hero.shield = Math.max(this.hero.shield,C.prepShield);
    }
    this.mode('intro');
  }
  place(t, type, x, y, d, flash = false) {
    t.type = type;
    t.x = x;
    t.y = y;
    t.d = d;
    t.hp = tanks[type].hp;
    t.active = true;
    t.cool = type ? tanks[type].delay : 0;
    t.shield = type ? 0 : C.grace;
    t.walk = t.slide = t.hurt = 0;
    t.last = -1;
    t.flash = flash;
    t.stuck=false;t.moving=false;t.special= t.type&&tanks[t.type].boss?4:0;t.charge=0;t.callCount=0;t.hitCooldown=0;t.portal=null;t.repair=null;t.repairCount=0;t.cast=null;
  }
  occupied(t, x, y) {
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      if(t!==u&&u.active&&near(u,x,y,C.radius*((t&&tanks[t.type].boss?1.35:1)+(tanks[u.type].boss?1.35:1))))return true;
    }
    return false;
  }
  revive() {
    for (let n = 0; n < W * H; n++) {
      const x = (C.start + n) % W,
        y = H - 1 - Math.floor(n / W);
      if (this.map.open(x, y) && !this.occupied(this.hero, x, y)) {
        this.place(this.hero, 0, x, y, 0);
        if(this.activeBoost('shield')&&Number.isFinite(this.boostTimers.shield))this.hero.shield=Math.max(this.hero.shield,this.boostTimers.shield);
        return;
      }
    }
  }
  continue() {
    this.used = true;
    this.hero.active=false;
    this.resetLife();
    this.lives = 1;
    this.respawn = 0;
    for (const p of this.shots) p.active = false;
    this.fort = 0;
    this.map.crushed = false;
    this.wall(false);
    this.revive();
    this.mode('play');
  }
  wall(on) {
    this.map.fort(on);
    for (const t of this.units)
      if (t.active && !this.map.open(round(t.x), round(t.y))) {
        if (t.type) this.kill(t);
        else this.revive();
      }
  }
  launch(){
    if(this.sent>=this.waveGoal)return;
    if(this.bossLevel){
      if(this.occupied(null,8,1))return;
      const u=free(this.units);if(!u)return;
      this.place(u,this.bossType,8,1,2);u.hp+=Math.min(36,Math.floor(this.stage/C.bossEvery-1)*2);u.maxHp=u.hp;
      this.sent++;this.count++;this.burst(8,1,1);return;
    }
    const j=Math.floor(Math.random()*C.ports.length);
    for(let i=0;i<C.ports.length;i++){
      const x=C.ports[(j+i)%C.ports.length];if(this.occupied(null,x,0))continue;
      const wave=waves[Math.min(waves.length-1,Math.floor((this.stage-1)/C.waveSpan))],type=+wave[this.sent%wave.length],unit=free(this.units);if(!unit)return;
      this.place(unit,type,x,0,2,++this.sent%C.dropEvery===0);unit.maxHp=unit.hp;
      this.count++;this.spawn=Math.max(C.minSpawn,C.spawn-C.ramp*(this.stage-1));this.burst(x,0,1);break;
    }
  }
  bossTick(t,dt){
    if(!t.active||!tanks[t.type].boss)return;
    t.charge=Math.max(0,t.charge-dt);t.hitCooldown=Math.max(0,t.hitCooldown-dt);t.special-=dt;
    const spec=tanks[t.type],phase=t.hp<(t.maxHp||spec.hp)/3?2:t.hp<(t.maxHp||spec.hp)*2/3?1:0;
    if(t.portal){
      t.portal.delay-=dt;
      if(t.portal.delay<=0){
        const {x,y}=t.portal;t.portal=null;
        if(this.map.open(x,y)&&!this.occupied(t,x,y)&&(!this.hero.active||!near(this.hero,x,y,2.1))){
          this.burst(t.x,t.y,3);t.x=x;t.y=y;t.last=-1;t.stuck=false;t.slide=0;this.burst(x,y,3);
          this.audio.play('warp',0.64);
        }
      }
    }
    // The lobster visibly pauses to repair armor; a player hit interrupts the channel.
    if(t.repair){
      t.repair.delay-=dt;
      if(t.repair.delay<=0){
        t.hp=Math.min(t.maxHp,t.hp+t.repair.amount);t.repair=null;
        this.burst(t.x,t.y,12);this.audio.play('life',.6);
      }
      return;
    }
    if(t.cast?.delay>0)return;
    if(t.special<=0){
      t.special=Math.max(3.6,6.8-phase*.7);
      if(spec.special==='summon'){
        let summoned=false;
        for(const x of (phase? [0,16,8]:[0,16])){
          if(t.callCount>=8+phase*2||this.count>=this.activeLimit||this.occupied(null,x,0))continue;
          const u=free(this.units);if(!u)break;this.place(u,phase?7:1,x,0,2);u.maxHp=u.hp;this.count++;t.callCount++;this.burst(x,0,1);summoned=true;
        }
        if(summoned)this.audio.play('boss_horn',0.54,1.06,0.03);
      }else if(spec.special==='meteor'&&this.hero.active){
        const x=round(this.hero.x),y=round(this.hero.y);
        for(const [dx,dy] of [[0,0],[1,0],[-1,phase?1:0]].slice(0,phase?3:2)){
          const cx=Math.max(0,Math.min(W-1,x+dx)),cy=Math.max(0,Math.min(H-1,y+dy));
          if(!this.hazards.some(h=>h.x===cx&&h.y===cy))this.hazards.push({x:cx,y:cy,life:1.65,active:true});
        }
      }else if(spec.special==='charge'){
        t.charge=1.65;t.shield=Math.max(t.shield,1.15);this.audio.play('boss_horn',0.68,0.84,0.02);
      }else if(spec.special==='frost'&&this.hero.active){
        const x=round(this.hero.x),y=round(this.hero.y);
        let cast=false;
        for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]].slice(0,phase?5:3)){
          const cx=x+dx,cy=y+dy;
          if(this.map.open(cx,cy)&&!this.iceFields.some(f=>f.x===cx&&f.y===cy)){
            this.iceFields.push({x:cx,y:cy,delay:.9,life:5.9});cast=true;
          }
        }
        if(cast)this.audio.play('freeze',0.54,0.92);
      }else if(spec.special==='portal'&&!t.portal){
        // The destination is visibly marked before relocation. Never land on
        // the player, another tank, or a blocked cell.
        const choices=[[2,2],[8,2],[14,2],[2,7],[8,6],[14,7],[5,10],[11,10]].filter(([x,y])=>
          this.map.open(x,y)&&!this.occupied(t,x,y)&&!near(t,x,y,3)&&(!this.hero.active||!near(this.hero,x,y,2.1)));
        if(choices.length){const [x,y]=choices[Math.floor(Math.random()*choices.length)];t.portal={x,y,delay:1.15}}
      }else if(spec.special==='tide'&&this.hero.active){
        const y=round(this.hero.y);
        this.bossFields.push({kind:'tide',owner:t,y,delay:1.4,life:1.95});
        if(phase===2){
          const second=y<H-1?y+1:y-1;
          this.bossFields.push({kind:'tide',owner:t,y:second,delay:2,life:2.55});
        }
      }else if(spec.special==='pulse'){
        const field={kind:'pulse',owner:t,x:t.x,y:t.y,radius:2.4+phase*.35,delay:1.55,life:2.1};
        this.bossFields.push(field);t.cast=field;
        this.audio.play('boss_horn',.48,1.14);
      }else if(spec.special==='repair'){
        if(t.hp<=t.maxHp-3&&t.repairCount<3){
          t.repair={delay:2.35,amount:3+phase};t.repairCount++;
          this.audio.play('upgrade',.40,.88);
        }
      }else if(spec.special==='ink'&&this.hero.active){
        const x=round(this.hero.x),y=round(this.hero.y);
        for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]].slice(0,phase?5:3)){
          const cx=x+dx,cy=y+dy;
          if(this.map.open(cx,cy)&&!this.bossFields.some(f=>f.kind==='ink'&&f.x===cx&&f.y===cy))
            this.bossFields.push({kind:'ink',owner:t,x:cx,y:cy,delay:1,life:5.25});
        }
        this.audio.play('warp',.42,.72);
      }
    }
    if(t.charge>0&&t.hitCooldown<=0&&this.hero.active&&near(t,this.hero.x,this.hero.y,1.03)){
      this.hit(this.hero);t.hitCooldown=2;
    }
  }
  ai(t) {
    const x = round(t.x),
      y = round(t.y),
      i = index(x, y);
    // Siper önünde namluyu sabit tut ve geçit aç.
    if (t.stuck) {
      const ax = x + X[t.d],
        ay = y + Y[t.d];
      const front = ax >= 0 && ax < W && ay >= 0 && ay < H ? this.map.type[index(ax, ay)] : null;
      if (front === 'b' || front === 'H' || (front === 's' && tanks[t.type].steel)) return t.d;
    }
    if (!t.stuck && (x !== t.x || y !== t.y || t.last === i)) return t.d;
    t.last = i;
    const goal=this.hero.active&&(this.bossLevel||Math.random()<C.heroChance)?this.hero:null;
    const gx = goal ? round(goal.x) : C.base,
      gy = goal ? round(goal.y) : H - 1;
    let dir = t.d,
      best = -Infinity;
    for (let d = 0; d < 4; d++) {
      const a = x + X[d],
        b = y + Y[d],
        tile = this.map.type[index(a, b)];
      if (a < 0 || b < 0 || a >= W || b >= H) continue;
      let value = Math.random();
      if (this.occupied(t, a, b)) value -= C.blockCost;
      if (!this.map.open(a, b)) {
        if (tile !== 'b' && tile !== 'H' && !(tile === 's' && tanks[t.type].steel)) continue;
        value -= C.wallCost;
      }
      if (d === t.d) value += t.stuck ? -1 : C.turn;
      if ((gx - x) * X[d] + (gy - y) * Y[d] > 0) value += C.hunt;
      if ((a === gx && b === gy) || index(a, b) === HOME) value += C.aimBonus;
      if (value > best) {
        best = value;
        dir = d;
      }
    }
    return dir;
  }
  move(t, d, dt) {
    const chilled=!t.type&&this.iceFields.some(f=>f.delay<=0&&near(t,f.x,f.y,.72));
    const speed=tanks[t.type].speed*dt*(t.type?(t.charge>0?1.8:1):(this.activeBoost('speed')?1.32:1))*(chilled?.5:1);
    t.moving = false;
    if (d < 0) {
      t.slide -= dt;
      if (t.slide <= 0) return;
      d = t.d;
    } else if (this.map.type[index(t.x, t.y)] === 'i') t.slide = C.slide;
    let x = round(t.x),
      y = round(t.y);
    if ((d ^ t.d) & 1) {
      const gap = t.d % 2 ? x - t.x : y - t.y;
      if ((abs(gap) <= C.snap || t.stuck) && !this.occupied(t, x, y)) {
        t.x = x;
        t.y = y;
      } else d = t.d;
    }
    t.d = d;
    const dist = (x - t.x) * X[d] + (y - t.y) * Y[d];
    const step = dist > 0 ? Math.min(speed, dist) : speed;
    const nx = t.x + X[d] * step,
      ny = t.y + Y[d] * step;
    t.stuck = (dist <= 0 && !this.map.open(x + X[d], y + Y[d])) || this.occupied(t, nx, ny);
    if (t.stuck) return;
    t.x = dist > 0 && dist <= speed ? x : nx;
    t.y = dist > 0 && dist <= speed ? y : ny;
    t.walk += step * C.track;
    t.moving = true;
  }
  shoot(t) {
    if (t.cool > 0 || (!t.type && this.bossFields.some(f=>f.kind==='ink'&&f.owner.active&&f.delay<=0&&near(t,f.x,f.y,.60)))) return;
    const enemy = t.type !== 0,
      s = tanks[t.type],
      profile = enemy ? null : rankFire[this.effectiveRank],
      twin = enemy ? !!s.twin : this.activeBoost('double');
    if (!enemy) {
      let n = 0;
      for (let i = 0; i < this.shots.length; i++) if (this.shots[i].active && !this.shots[i].enemy) n++;
      const limit = twin ? Math.max(4, profile.limit * 2) : profile.limit;
      if(n + (twin ? 2 : 1) > limit)return;
    }
    const p = free(this.shots);
    if (!p) return;
    p.active = true;
    p.enemy = enemy;
    p.d = t.d;
    p.steel=enemy?s.steel:this.effectiveRank===3||this.activeBoost('pierce');
    p.speed=enemy?s.shot:profile.speed;
    p.x = t.x + X[t.d] * C.muzzle;
    p.y = t.y + Y[t.d] * C.muzzle;
    if(twin){
      // Boss iki namludan aynı anda ateş eder.
      const q = free(this.shots);
      if (q) {
        Object.assign(q, p);
        const ox = Y[t.d] * C.twinGap,
          oy = X[t.d] * C.twinGap;
        p.x += ox;
        p.y += oy;
        q.x -= ox;
        q.y -= oy;
        this.burst(q.x, q.y, !enemy && p.steel ? 5 : 4, t.d);
      }
    }
    this.burst(p.x, p.y, !enemy && (p.steel || twin) ? 5 : 4, t.d);
    t.cool=enemy?s.delay+Math.random()*C.fireJitter:profile.cooldown*(this.activeBoost('rapid')?.63:1);
    if (enemy) this.audio.play('fire_enemy', s.boss ? 0.44 : 0.24, s.boss ? 0.88 : 1.0);
    else if (this.effectiveRank >= 3) this.audio.play('fire_heavy', 0.9, 0.98, 0.03);
    else if (this.effectiveRank === 2 || p.steel || twin) this.audio.play('fire_max', 0.84, 1.02, 0.03);
    else this.audio.play('fire', 0.74, 1.0);
  }
  burst(x, y, kind = 0, d = 0) {
    const f = free(this.effects);
    if (!f) return;
    f.x = x;
    f.y = y;
    f.kind = kind;
    f.d = d;
    f.dur = kind === 4 || kind === 5 ? 0.18 : kind === 9 || kind === 11 ? 0.56 : kind >= 10 ? 0.52 : C.burst;
    f.age = 0;
    f.active = true;
  }
  award(n) {
    this.score += n;
    this.save.setHiScore(this.score);
  }
  kill(t) {
    t.active = false;
    this.count--;
    this.tally[t.type]++;
    this.award(tanks[t.type].points);
    if (tanks[t.type].boss) {
      this.burst(t.x, t.y, 9);
      this.burst(t.x - 0.4, t.y - 0.3);
      this.burst(t.x + 0.4, t.y + 0.3);
      this.audio.play('boom_boss', 0.9, 1, 0.02);
    } else {
      this.burst(t.x, t.y);
      this.audio.play('boom', 0.68);
    }
    if (t.flash || tanks[t.type].boss) {
      const a = free(this.items);
      if (a) {
        a.active = true;
        a.x = round(t.x);
        a.y = round(t.y);
        a.life = C.expiry;
        a.id = powerDrop();
      }
    }
  }
  hit(t) {
    if(!t.active)return;
    if(!t.type&&this.activeBoost('shield')&&this.boostTimers.shield===Infinity&&t.shield<=0&&this.shieldRecharge<=0){this.shieldRecharge=10;this.burst(t.x,t.y,6);this.audio.play('shield',0.64);return;}
    if (t.shield > 0) {
      this.burst(t.x, t.y, 6);
      this.audio.play('shield', 0.54);
      return;
    }
    t.hurt = C.flash;
    if(t.repair)t.repair=null;
    // Zırhlı oyuncu tek darbede ölmez: önce kısa ad zırhı, sonra asıl rütbe düşer.
    if(!t.type&&this.effectiveRank>0){
      if(this.boostScope('rank')==='stage'){delete this.boostTimers.rank;delete this.boostScopes.rank;}
      else {this.rank--;delete this.boostTimers.rank;delete this.boostScopes.rank;}
      t.shield=C.armorGrace;this.flex=0;this.burst(t.x,t.y,7);this.audio.play('hit_armor',0.74,0.92);return;
    }
    if (--t.hp) {
      this.burst(t.x, t.y, 7);
      this.audio.play('hit_armor', 0.64, tanks[t.type].boss ? 0.86 : 1.04);
      return;
    }
    if (t.type) {
      this.kill(t);
      return;
    }
    this.burst(t.x, t.y, 9);
    t.active = false;
    this.resetLife();
    this.audio.play('die', 0.88, 1, 0.02);
    if (--this.lives <= 0){this.lives=0;this.mode('over');}
    else {this.respawn=0;this.revive();}
  }
  projectile(p, dt) {
    let left = p.speed * dt;
    while (left > 0 && p.active) {
      const step = Math.min(left, C.shotStep);
      left -= step;
      p.x += X[p.d] * step;
      p.y += Y[p.d] * step;
      const gx = round(p.x), gy = round(p.y);
      const prevTile = gx >= 0 && gy >= 0 && gx < W && gy < H ? this.map.type[gy * W + gx] : null;
      const wall = this.map.impact(p);
      if (wall) {
        p.active = false;
        if (wall === 'lost') {
          this.map.crushed = true;
          this.map.revision++;
          this.burst(C.base, H - 1, 9);
          this.audio.play('boom_boss', 0.92, 0.9, 0);
          this.mode('over');
          return;
        }
        if (wall !== 'edge') {
          if (wall === 'metal') {
            this.burst(p.x, p.y, 6);
            this.audio.play('hit_steel', p.enemy ? 0.22 : 0.48);
          } else if (prevTile === 's') {
            this.burst(p.x, p.y, 7);
            this.audio.play('break_steel', p.enemy ? 0.28 : 0.58);
          } else {
            this.burst(p.x, p.y, 2);
            this.audio.play('hit_brick', p.enemy ? 0.22 : 0.48);
          }
        }
        return;
      }
      for (let i = 0; i < this.shots.length; i++) {
        const q = this.shots[i];
        if (q.active && p.enemy !== q.enemy && near(q, p.x, p.y, C.intercept)) {
          p.active = q.active = false;
          this.burst(p.x, p.y, 8);
          this.audio.play('clash', 0.44);
          return;
        }
      }
      for (let i = 0; i < this.units.length; i++) {
        const t = this.units[i];
        if (t.active && p.enemy === (i === 0) && near(t, p.x, p.y, C.hit*(tanks[t.type].boss?1.45:1))) {
          p.active = false;
          this.hit(t);
          return;
        }
      }
    }
  }
  take(a) {
    a.active = false;
    this.award(C.bonus);
    const name = powers[a.id];
    const sfx = { spinach: 'upgrade', anchor: 'anchor', clock: 'freeze', shovel: 'fortify', shield: 'shield_on', life: 'life' }[name] || 'boost';
    this.audio.play(sfx, 0.84, 1, 0.02);
    this.power(name);
  }
  power(name) {
    const h = this.hero;
    switch (name) {
      case 'spinach':
        this.rank = Math.min(3, this.rank + 1);
        if(this.rank===3&&this.boostScope('rank')==='stage'){delete this.boostTimers.rank;delete this.boostScopes.rank;}
        this.flex = C.flex;
        h.shield = Math.max(h.shield, C.spin);
        this.burst(h.x, h.y, 10);
        break;
      case 'anchor':
        this.burst(h.x, h.y, 11);
        for (const t of this.units)
          if (t.type && t.active) {
            // Çapa boss'u tek seferde yok etmez, ağır hasar verir.
            if (tanks[t.type].boss && t.hp > C.anchorBoss) {
              t.hp -= C.anchorBoss;
              t.hurt = C.flash;
              this.burst(t.x, t.y, 7);
            } else this.kill(t);
          }
        break;
      case 'clock':
        this.freeze = Math.max(this.freeze, C.freeze);
        break;
      case 'shovel':
        this.fortify(C.fort);
        break;
      case 'shield':
        h.shield = Math.max(h.shield, C.shield);
        break;
      case 'life':
        this.lives++;
        this.burst(h.x, h.y, 13);
        break;
    }
  }
  tickBossFields(dt) {
    for(const f of this.bossFields){
      if(!f.owner.active)continue;
      // Unreleased enemy specials pause with the enemy; released ink still expires.
      if(this.freeze>0&&f.delay>0)continue;
      const warning=f.delay>0;f.delay-=dt;f.life-=dt;
      if(warning&&f.delay<=0){
        if(f.kind==='tide'){
          this.audio.play('meteor',.42,.88);
          if(this.hero.active&&Math.abs(this.hero.y-f.y)<.50)this.hit(this.hero);
        }else if(f.kind==='pulse'){
          f.owner.cast=null;this.burst(f.x,f.y,9);this.audio.play('boom_boss',.54);
          if(this.hero.active&&Math.hypot(this.hero.x-f.x,this.hero.y-f.y)<=f.radius)this.hit(this.hero);
        }
      }
      if(this.state!=='play')break;
    }
    this.bossFields=this.bossFields.filter(f=>f.owner.active&&f.life>0);
  }
  tick(input) {
    const dt = C.step;
    if (this.state === 'intro') {
      if ((this.ready -= dt) <= 0) this.mode('play');
      return;
    }
    if (this.state !== 'play') return;
    this.time+=dt;
    for(const id of Object.keys(this.boostTimers))if(Number.isFinite(this.boostTimers[id]))this.boostTimers[id]=Math.max(0,this.boostTimers[id]-dt);
    this.shieldRecharge=Math.max(0,this.shieldRecharge-dt);
    if(this.boostTimers.freeze===Infinity&&(this.freezePulse-=dt)<=0){this.freeze=Math.max(this.freeze,4);this.freezePulse=24;this.audio.play('freeze',0.48);}
    if(this.time>=this.offerNext||(this.danger()&&this.time>=this.offerNext-10)){this.offerNext=this.time+C.offerGap;this.offerUntil=this.time+C.offerTime;}
    for(const h of this.hazards){h.life-=dt;if(h.life<=0&&h.active){h.active=false;this.burst(h.x,h.y,14);this.audio.play('meteor',0.74);if(this.hero.active&&near(this.hero,h.x,h.y,.73))this.hit(this.hero);}}
    this.hazards=this.hazards.filter(h=>h.active);
    for(const f of this.iceFields){f.delay-=dt;f.life-=dt}
    this.iceFields=this.iceFields.filter(f=>f.life>0);
    this.tickBossFields(dt);
    if(this.state!=='play')return;
    this.freeze-=dt;
    this.flex -= dt;
    if (this.fort > 0 && (this.fort -= dt) <= 0) this.wall(false);
    if (!this.hero.active && (this.respawn -= dt) <= 0) this.revive();
    if (this.count < this.activeLimit && this.sent < this.waveGoal && (this.spawn -= dt) <= 0)
      this.launch();
    for (let i = 0; i < this.units.length; i++) {
      const t = this.units[i];
      if (!t.active || (i && this.freeze > 0)) continue;
      t.cool -= dt;
      t.shield -= dt;
      t.hurt -= dt;
      if(i&&tanks[t.type].boss)this.bossTick(t,dt);
      if(this.state!=='play')return;
      if(t.portal||t.repair||t.cast?.delay>0)continue;
      this.move(t,i?this.ai(t):input.dir,dt);
      if (i || input.fire) this.shoot(t);
    }
    for (let i = 0; i < this.shots.length; i++) {
      const p = this.shots[i];
      if (p.active) this.projectile(p, dt);
      if (this.state !== 'play') return;
    }
    for (let i = 0; i < this.items.length; i++) {
      const a = this.items[i];
      if (!a.active) continue;
      if ((a.life -= dt) <= 0) a.active = false;
      else if (this.hero.active && near(this.hero,a.x,a.y,this.activeBoost('magnet')?2.3:C.collect)) this.take(a);
    }
    for (let i = 0; i < this.effects.length; i++) {
      const f = this.effects[i];
      if (f.active && (f.age += dt) >= (f.dur || C.burst)) f.active = false;
    }
    if (this.hero.active && this.sent===this.waveGoal&&!this.count) this.mode('clear');
  }
}
