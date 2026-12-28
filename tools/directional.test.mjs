import test from 'node:test';
import assert from 'node:assert/strict';
import {Art,manifest,variant,directionalVariant} from '../js/sprites.js';
const variants=[...Array.from({length:4},(_,rank)=>[0,1,1,rank]),[1,1,1,0],[7,1,1,0],
 ...[3,2,1].map(h=>[2,h,3,0]),...[4,3,2,1].map(h=>[3,h,4,0]),
 ...[4,5,6,8,9,10,11,12,13].flatMap(t=>[9,5,1].map(h=>[t,h,9,0]))];
test('all 40 independent tank variants have four separate headings, no canvas rotate',()=>{
 const art=new Art(),used=new Set();
 for(const [name,[cols,rows]] of Object.entries(manifest))art.sheets[name]={width:cols*512,height:rows*512,name};
 for(const [type,hp,maxHp,rank] of variants){
  const [sheet,row]=variant(type,hp,maxHp,rank);
  for(let d=0;d<4;d++){
   const [name,index]=directionalVariant(type,hp,maxHp,rank,d);
   assert.equal(name,sheet);assert.equal(index,row*4+d);
   const key=name+':'+index;assert.ok(!used.has(key),key);used.add(key);
   let draw;
   art.unit({drawImage(...args){draw=args},rotate(){assert.fail('vehicle pixels must not rotate')}},{type,hp,maxHp,d},30,40,50,rank);
   assert.deepEqual(draw,[art.sheets[name],d*512,row*512,512,512,5,15,50,50]);
  }
 }
 assert.equal(used.size,160);
});
test('boss stage intro selects first separately painted up-facing view',()=>{
 const art=new Art();
 for(const name of ['bossSummoner','bossMeteor','bossCrusher','bossFrost','bossPhantom','bossTide','bossDynamo','bossRepair','bossInk'])art.sheets[name]={width:1536,height:1152,name};
 for(let i=0;i<27;i++){
  let draw;art.draw({drawImage(...args){draw=args}},'bosses',i,40,40,80);
  assert.equal(draw[0].name,['bossSummoner','bossMeteor','bossCrusher','bossFrost','bossPhantom','bossTide','bossDynamo','bossRepair','bossInk'][Math.floor(i/3)]);
  assert.equal(draw[1],0);assert.equal(draw[2],(i%3)*384);
 }
});
test('2× board caches have 2× backing resolution with logical map coordinates and one seamless floor',async()=>{
 const {Renderer}=await import('../js/render.js'),{C}=await import('../js/config.js');
 const W=C.cols*C.cell,H=C.rows*C.cell;
 const calls=[];const makeCtx=()=>({setTransform(...a){calls.push(['scale',...a])},drawImage(...a){calls.push(['draw',...a])},clearRect(){},imageSmoothingEnabled:false,imageSmoothingQuality:'low'});
 const old=globalThis.document;
 globalThis.document={createElement(){return {width:0,height:0,ctx:makeCtx(),getContext(){return this.ctx}}}};
 try{
   const floor={name:'floor'},r=new Renderer(makeCtx(),{pictures:{floor},draw(){assert.fail('empty floor should not draw other tiles')}},2);
   assert.equal(r.back.width,W*2);assert.equal(r.back.height,H*2);assert.equal(r.grass.width,W*2);assert.equal(r.grass.height,H*2);
   r.field({revision:0,type:Array(C.cols*C.rows).fill('.')});
   assert.deepEqual(calls.filter(a=>a[0]==='draw'),[['draw',floor,0,0,W,H]]);
   assert.ok(calls.filter(a=>a[0]==='scale').every(a=>JSON.stringify(a)===JSON.stringify(['scale',2,0,0,2,0,0])));
 }finally{globalThis.document=old}
});
