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
 for(const t of game.units)if(t.active&&t.portal){c.save();c.globalAlpha=.64+.3*Math.abs(Math.sin(game.time*9));a.draw(c,'weather',2,(t.portal.x+.5)*S,(t.portal.y+.5)*S,S*1.7);c.restore()}
 for(let i=0;i<game.units.length;i++){const t=game.units[i];if(!t.active)continue;const x=(t.x+.5)*S,y=(t.y+.5)*S,spec=tanks[t.type],size=S*1.15*(spec.scale||1);
  const frozen=i>0&&game.freeze>0;
  // Freeze is never represented by the shield sprite. Tint only existing
  // vehicle pixels and composite the separate generated frost swirl.
  if(t.shield>0||t.flash&&blink){c.save();c.globalAlpha=.85;a.draw(c,'terrain',t.flash?13:12,x,y,size*1.22);c.restore()}
  c.save();if(t.hurt>0||t.flash&&blink)c.globalAlpha=.77;
  if(frozen)c.filter='grayscale(.78) sepia(.58) hue-rotate(155deg) saturate(2.1) brightness(1.18)';
  a.unit(c,t,x,y,size,i?0:game.effectiveRank);c.restore();
  if(frozen){c.save();c.globalAlpha=.9;a.draw(c,'weather',0,x,y,size*1.68);c.restore()}
  if(t.portal){c.save();c.globalAlpha=.75;a.draw(c,'weather',2,x,y,size*1.32);c.restore()}
  if(t.charge>0)a.draw(c,'terrain',13,x,y,size*1.28);
 }
 c.drawImage(this.grass,0,0,W,H);
 for(const b of game.items)if(b.active&&(blink||b.life>C.warning))a.draw(c,'powers',b.id,(b.x+.5)*S,(b.y+.5)*S+Math.sin(game.time*6)*3,47);
 for(const p of game.shots){if(!p.active)continue;c.save();c.translate((p.x+.5)*S,(p.y+.5)*S);c.rotate(p.d*Math.PI/2);a.draw(c,'terrain',p.enemy?9:8,0,0,p.steel?21:15);c.restore()}
 for(const f of game.effects){if(!f.active)continue;const k=Math.min(1,f.age/C.burst);c.save();c.globalAlpha=1-k*.8;a.draw(c,f.kind===3?'weather':'terrain',f.kind===3?3:f.kind===1?13:f.kind===2?15:k>.52?11:10,(f.x+.5)*S,(f.y+.5)*S,(f.kind===2?32:78)*(.6+k*.8));c.restore()}
 }
}
