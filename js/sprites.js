// Generated bitmap artwork only. Canvas is used exclusively for compositing image pixels.
export function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export const manifest={roster:[4,3],bosses:[3,3],terrain:[4,4],bonus:[4,4],controls:[4,4]};
const physical=[0,6,3,2,4,7];
export function variant(type,hp=1,max=hp,rank=0){
 if(type===0)return ['roster',Math.min(2,rank)];
 if(type===1)return ['roster',3];
 if(type===7)return ['roster',4];
 if(type===2)return ['roster',Math.min(7,5+Math.max(0,3-hp))];
 if(type===3)return ['roster',Math.min(11,8+Math.max(0,4-hp))];
 if(type>=4&&type<=6){const p=hp<=max/3?2:hp<=max*2/3?1:0;return ['bosses',(type-4)*3+p]}
 return ['roster',3]
}
export class Art{
 constructor(){this.sheets={};this.pictures={};this.loaded=new Set()}
 async image(url){const i=new Image();i.src=url;await i.decode();return i}
 async loadPictures(){this.pictures.cover=await this.image('assets/art/cover.webp');this.pictures.menu=this.pictures.cover;this.pictures.floor=await this.image('assets/art/floor.webp')}
 async load(progress){let done=0;const keys=Object.keys(manifest);await Promise.all(keys.map(async name=>{this.sheets[name]=await this.image('assets/art/'+name+'.webp');this.loaded.add(name);progress(++done/keys.length)}))}
 draw(c,name,i,x,y,size){
   if(name==='powers'){if(i===0){name='terrain';i=5}else{name='bonus';i=physical[i]??0}}
   if(name==='tiles'){name='terrain'}
   const a=this.sheets[name];if(!a)return;let [w,h]=manifest[name],cw=a.width/w,ch=a.height/h;
   if(i<0||i>=w*h)return;
   c.drawImage(a,(i%w)*cw,Math.floor(i/w)*ch,cw,ch,x-size/2,y-size/2,size,size);
 }
 unit(c,t,x,y,size,rank=0){const [name,index]=variant(t.type,t.hp,t.maxHp||t.hp,rank);c.save();c.translate(x,y);c.rotate((t.d||0)*Math.PI/2);this.draw(c,name,index,0,0,size);c.restore()}
 icon(c,type,hp,x,y,size,rank=0){this.unit(c,{type,hp,maxHp:hp,d:0},x,y,size,rank)}
}
