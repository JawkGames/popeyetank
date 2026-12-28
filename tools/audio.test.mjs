import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.Audio=class {canPlayType(){return 'probably'}};
const {AudioManager}=await import('../js/audio.js');

function mock(){
 const events=[],sources=[],waiting={};
 const node=()=>({gain:{value:1},connect(){},disconnect(){this.disconnected=true}});
 const ctx={currentTime:10,state:'running',createGain:node,
  createBufferSource(){const src={playbackRate:{value:1},connect(n){this.output=n},disconnect(){this.disconnected=true},
    start(when,offset){events.push(['start',this.buffer.name,when,offset]);this.started=true;},
    stop(){events.push(['stop',this.buffer.name]);this.stopped=true;}};sources.push(src);return src},
  decodeAudioData(ab,done){waiting[ab.byteLength]=done;},
  suspend(){this.state='suspended';return Promise.resolve()},resume(){this.state='running';return Promise.resolve()}
 };
 const a=new AudioManager({musicOff:false,muted:false});a.ctx=ctx;a.musicGain=node();a.sfxGain=node();
 for(const name of ['menu','harbor','boss','clear','gameover','click'])a.buffers.set(name,{name});
 a.applyVolumes();
 return {a,ctx,events,sources,waiting};
}
test('menu, battle, boss and result tracks play exclusively and restart at zero',()=>{
 const {a,events,sources}=mock();
 a.setMusic('menu');const menu=a.track;assert.ok(menu.loop);
 a.setMusic('harbor');const harbor=a.track;assert.ok(menu.stopped&&menu.disconnected&&harbor.loop);
 a.setMusic('clear');const victory=a.track;assert.ok(harbor.stopped&&harbor.disconnected&&victory.loop);
 a.setMusic('clear');assert.equal(a.track,victory);
 a.setMusic('boss');const boss=a.track;assert.ok(victory.stopped&&victory.disconnected&&boss.loop);
 a.setMusic('gameover');const loss=a.track;assert.ok(boss.stopped&&loss.loop);
 a.setMusic('menu');const backMenu=a.track;assert.ok(loss.stopped&&backMenu.loop&&backMenu!==menu);
 a.setMusic('harbor');assert.ok(backMenu.stopped);assert.notEqual(a.track,harbor);
 assert.deepEqual(events.map(e=>e.slice(0,2)),[['start','menu'],['stop','menu'],['start','harbor'],['stop','harbor'],['start','clear'],['stop','clear'],['start','boss'],['stop','boss'],['start','gameover'],['stop','gameover'],['start','menu'],['stop','menu'],['start','harbor']]);
 assert.ok(events.filter(e=>e[0]==='start').every(e=>e[3]===0));
 assert.equal(sources.filter(s=>!s.stopped).length,1);
});
test('late decoding cannot revive previous music and waiting for a result immediately stops background',()=>{
 const {a,waiting}=mock();a.setMusic('harbor');const old=a.track;
 a.buffers.delete('clear');a.buffers.delete('boss');a.raw.set('clear',new ArrayBuffer(10));a.raw.set('boss',new ArrayBuffer(11));a._decode();
 a.setMusic('clear');assert.ok(old.stopped);assert.equal(a.track,null);
 a.setMusic('boss');waiting[10]({name:'clear'});assert.equal(a.track,null);
 waiting[11]({name:'boss'});assert.equal(a.track.buffer.name,'boss');
});
test('sound modes, ad/background suspension, restart and SFX keep one independent music track',()=>{
 const {a,ctx,sources}=mock();a.setMusic('gameover');const loss=a.track;
 assert.equal(a.cycleSound(),1);assert.equal(a.musicGain.gain.value,0);assert.ok(a.sfxGain.gain.value>0);
 a.play('gameover');assert.equal(sources.length,1);
 a.play('click',.6,1,0);assert.equal(sources.length,2);assert.equal(sources[1].loop,undefined);
 assert.equal(a.cycleSound(),2);assert.equal(a.sfxGain.gain.value,0);
 assert.equal(a.cycleSound(),0);assert.ok(a.musicGain.gain.value>0);
 a.setBackground(true);assert.equal(ctx.state,'suspended');assert.equal(a.musicGain.gain.value,0);assert.equal(a.sfxGain.gain.value,0);
 a.setBackground(false);assert.equal(ctx.state,'running');assert.ok(a.musicGain.gain.value>0&&a.sfxGain.gain.value>0);assert.equal(a.track,loss);
 a.setMusic('harbor');const first=a.track;a.setMusic('harbor',true);assert.ok(first.stopped);assert.notEqual(a.track,first);
});
