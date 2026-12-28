import { bossTypes } from './config.js';
// Generated bitmap artwork only. Canvas is used exclusively for compositing image pixels.
export function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// Four independent directions in every vehicle row: Up, Right, Down, Left.
export const manifest={player:[4,4],diver:[4,1],scoutmech:[4,4],viking:[4,4],bossSummoner:[4,3],bossMeteor:[4,3],bossCrusher:[4,3],bossFrost:[4,3],bossPhantom:[4,3],bossTide:[4,3],bossDynamo:[4,3],bossRepair:[4,3],bossInk:[4,3],weather:[2,2],terrain:[4,4],fx:[4,4],bonus:[4,4],controls:[4,4]};
const bossSheets=['bossSummoner','bossMeteor','bossCrusher','bossFrost','bossPhantom','bossTide','bossDynamo','bossRepair','bossInk'];
const physical=[0,6,3,2,4,7];
export function variant(type,hp=1,max=hp,rank=0){
 if(type===0)return ['player',Math.max(0,Math.min(3,Math.trunc(rank)||0))];
 if(type===1)return ['diver',0];
 if(type===7)return ['scoutmech',0];
 if(type===2)return ['scoutmech',Math.min(3,1+Math.max(0,3-hp))];
 if(type===3)return ['viking',Math.min(3,Math.max(0,4-hp))];
 if(bossTypes.includes(type)){const phase=hp<=max/3?2:hp<=max*2/3?1:0;return [bossSheets[bossTypes.indexOf(type)],phase]}
 return ['diver',0]
}
/** Row selection and heading are distinct; the illustrator supplied all four headings. */
export function directionalVariant(type,hp=1,max=hp,rank=0,heading=0){
 const [name,row]=variant(type,hp,max,rank),d=((Math.trunc(heading)||0)%4+4)%4;
 return [name,row*4+d]
}
export class Art{
 constructor(){this.sheets={};this.pictures={};this.loaded=new Set()}
 async image(url){const i=new Image();i.src=url;await i.decode();return i}
 async loadPictures(){this.pictures.cover=await this.image('assets/art/cover.webp');this.pictures.menu=this.pictures.cover;this.pictures.floor=await this.image('assets/art/floor.webp')}
 async load(progress){let done=0;const keys=Object.keys(manifest);await Promise.all(keys.map(async name=>{this.sheets[name]=await this.image('assets/art/'+name+'.webp');this.loaded.add(name);progress(++done/keys.length)}))}
 draw(c,name,i,x,y,size){
   if(name==='powers'){if(i===0){name='terrain';i=5}else{name='bonus';i=physical[i]??0}}
   if(name==='tiles'){name='terrain'}
   // Stage introduction shows the up-facing first view of each boss phase.
   if(name==='bosses'){const phase=i%3;name=bossSheets[Math.floor(i/3)];i=phase*4}
   const a=this.sheets[name];if(!a)return;let [w,h]=manifest[name],cw=a.width/w,ch=a.height/h;
   if(i<0||i>=w*h)return;
   c.drawImage(a,(i%w)*cw,Math.floor(i/w)*ch,cw,ch,x-size/2,y-size/2,size,size);
 }
 unit(c,t,x,y,size,rank=0){const [name,index]=directionalVariant(t.type,t.hp,t.maxHp||t.hp,rank,t.d);this.draw(c,name,index,x,y,size)}
 icon(c,type,hp,x,y,size,rank=0){this.unit(c,{type,hp,maxHp:hp,d:0},x,y,size,rank)}
}
