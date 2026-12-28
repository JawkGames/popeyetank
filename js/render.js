import { C,tanks } from './config.js';
import { canvas } from './sprites.js';
const S=C.cell,W=S*C.cols,H=S*C.rows;
export function cover(c,art){const img=art.pictures.cover;if(img)c.drawImage(img,0,0,1280,720)}
export class Renderer{
 constructor(ctx,art,scale=1){this.c=ctx;this.art=art;this.scale=scale;this.back=canvas(Math.round(W*scale),Math.round(H*scale));this.grass=canvas(Math.round(W*scale),Math.round(H*scale));this.transform(this.c)}
 transform(c){c.setTransform(this.scale,0,0,this.scale,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'}
 field(m){const c=this.back.getContext('2d'),g=this.grass.getContext('2d');this.transform(c);this.transform(g);this.map=m;this.version=m.revision;g.clearRect(0,0,W,H);
 const floor=this.art.pictures.floor;c.clearRect(0,0,W,H);c.drawImage(floor,0,0,W,H);
 for(let i=0;i<m.type.length;i++){const x=((i%C.cols)+.5)*S,y=(Math.floor(i/C.cols)+.5)*S,t=m.type[i];if(t==='.')continue;
  if(t==='b'||t==='s'&&m.mask[i]!==15){c.save();c.beginPath();for(let q=0;q<4;q++)if(m.mask[i]&(1<<q))c.rect(x-S/2+(q%2)*S/2,y-S/2+(q>>1)*S/2,S/2,S/2);c.clip();this.art.draw(c,'terrain',t==='s'?1:0,x,y,t==='s'?S+1:S);c.restore()}
  else this.art.draw(t==='g'?g:c,'terrain',t==='H'&&m.crushed?6:'bswgiH'.indexOf(t),x,y,t==='g'?S+4:S+1)
 }
 }
 draw(game){let c=this.c,a=this.art,m=game.map;if(this.map!==m||this.version!==m.revision)this.field(m);this.transform(c);c.drawImage(this.back,0,0,W,H);
 const blink=Math.floor(game.time/C.blink)%2;
 for(const h of game.hazards||[]){if(!h.active)continue;c.save();c.globalAlpha=.6+.4*Math.abs(Math.sin(game.time*12));a.draw(c,'terrain',14,(h.x+.5)*S,(h.y+.5)*S,S*1.6);c.restore()}
 for(const f of game.iceFields||[]){c.save();c.globalAlpha=f.delay>0?.42+.27*Math.abs(Math.sin(game.time*12)):.84;a.draw(c,'weather',1,(f.x+.5)*S,(f.y+.5)*S,S*1.36);c.restore()}
 // Existing illustrated sprites compose the new boss telegraphs, never code-drawn substitute art.
 for(const f of game.bossFields||[]){
  if(!f.owner.active)continue;c.save();const warning=f.delay>0,blink=.30+.23*Math.abs(Math.sin(game.time*12));
  c.globalAlpha=warning?blink:.82;
  if(f.kind==='tide'){
   for(let x=0;x<C.cols;x++)if(m.open(x,f.y))a.draw(c,'terrain',2,(x+.5)*S,(f.y+.5)*S,S*.98);
  }else if(f.kind==='pulse'){
   a.draw(c,'fx',7,(f.x+.5)*S,(f.y+.5)*S,S*f.radius*2);
  }else if(f.kind==='ink'){
   c.filter='brightness(.52) saturate(1.6) sepia(.7) hue-rotate(215deg)';
   a.draw(c,'terrain',11,(f.x+.5)*S,(f.y+.5)*S,S*1.12);
  }
  c.restore();
 }
 for(const t of game.units)if(t.active&&t.portal){c.save();c.globalAlpha=.64+.3*Math.abs(Math.sin(game.time*9));a.draw(c,'weather',2,(t.portal.x+.5)*S,(t.portal.y+.5)*S,S*1.7);c.restore()}
 for(let i=0;i<game.units.length;i++){const t=game.units[i];if(!t.active)continue;const x=(t.x+.5)*S,y=(t.y+.5)*S,spec=tanks[t.type],size=S*1.15*(spec.scale||1);
  const frozen=i>0&&game.freeze>0;
  // Active boost auras under player tank from generated fx.webp atlas.
  if(i===0){
   if(game.activeBoost?.('magnet')){c.save();c.globalAlpha=.46+.18*Math.sin(game.time*9);a.draw(c,'fx',14,x,y,size*1.58);c.restore()}
   if(game.activeBoost?.('speed')){c.save();c.translate(x,y);c.rotate(game.time*5);c.globalAlpha=.72;a.draw(c,'fx',12,0,0,size*1.32);c.restore()}
   if(game.activeBoost?.('rapid')||game.activeBoost?.('double')){c.save();c.translate(x,y);c.rotate(-game.time*4);c.globalAlpha=.68;a.draw(c,'fx',13,0,0,size*1.36);c.restore()}
  }
  // Freeze is never represented by the shield sprite. Tint only existing
  // vehicle pixels and composite the separate generated frost swirl.
  if(t.shield>0||t.flash&&blink){c.save();c.globalAlpha=.85;a.draw(c,'terrain',t.flash?13:12,x,y,size*1.22);c.restore()}
  c.save();if(t.hurt>0||t.flash&&blink)c.globalAlpha=.77;
  if(frozen)c.filter='grayscale(.78) sepia(.58) hue-rotate(155deg) saturate(2.1) brightness(1.18)';
  a.unit(c,t,x,y,size,i?0:game.effectiveRank);c.restore();
  if(i===0&&game.flex>0){c.save();const p=Math.min(1,game.flex/C.flex);c.globalAlpha=.55+.35*Math.sin(game.time*18);a.draw(c,'fx',8,x,y-4*(1-p),size*(1.28+.24*(1-p)));c.restore()}
  if(frozen){c.save();c.globalAlpha=.9;a.draw(c,'weather',0,x,y,size*1.68);c.restore()}
  if(t.portal){c.save();c.globalAlpha=.75;a.draw(c,'weather',2,x,y,size*1.32);c.restore()}
  if(t.charge>0)a.draw(c,'terrain',13,x,y,size*1.28);
  if(t.repair){c.save();c.globalAlpha=.7+.25*Math.sin(game.time*10);a.draw(c,'bonus',5,x,y-size*.56,size*.64);c.restore()}
 }
 c.drawImage(this.grass,0,0,W,H);
 for(const b of game.items)if(b.active&&(blink||b.life>C.warning))a.draw(c,'powers',b.id,(b.x+.5)*S,(b.y+.5)*S+Math.sin(game.time*6)*3,47);
 for(const p of game.shots){if(!p.active)continue;c.save();c.translate((p.x+.5)*S,(p.y+.5)*S);c.rotate(p.d*Math.PI/2);if(!p.enemy&&p.steel)a.draw(c,'fx',2,0,0,26);else a.draw(c,'terrain',p.enemy?9:8,0,0,p.steel?21:15);c.restore()}
 // Data-driven effect table: [sheet, cell, baseSize, duration, directional]
 const fxDef={
  1:['terrain',13,74,C.burst,0],2:['fx',3,46,.32,0],3:['weather',3,82,C.burst,0],
  4:['fx',0,42,.15,1],5:['fx',1,50,.17,1],6:['fx',4,42,.26,0],7:['fx',5,60,.32,0],
  8:['fx',6,44,.22,0],9:['fx',7,114,.52,0],10:['fx',8,88,.48,0],11:['fx',9,104,.55,0],
  12:['fx',10,64,.46,0],13:['fx',11,90,.5,0],14:['fx',15,96,.48,0],
 };
 for(const f of game.effects){if(!f.active)continue;
  const spec=fxDef[f.kind];
  const dur=spec?spec[3]:C.burst,k=Math.min(1,f.age/dur);
  if(f.age>=dur)continue;
  c.save();c.globalAlpha=1-k*(spec&&spec[4]?.9:.82);
  const ex=(f.x+.5)*S,ey=(f.y+.5)*S;
  if(spec&&spec[4]){c.translate(ex,ey);c.rotate((f.d||0)*Math.PI/2);a.draw(c,spec[0],spec[1],0,-6,spec[2]*(.85+k*.35));}
  else if(spec)a.draw(c,spec[0],spec[1],ex,ey,spec[2]*(.62+k*.72));
  else a.draw(c,'terrain',k>.52?11:10,ex,ey,78*(.6+k*.8));
  c.restore();
 }
 }
}
