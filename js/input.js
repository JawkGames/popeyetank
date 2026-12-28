import { platform } from './platform.js';
const keys = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'KeyW', 'KeyD', 'KeyS', 'KeyA'];
export async function fullscreen() {
  if (platform.isNativeApp()) return;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      screen.orientation?.unlock?.();
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      const root = document.documentElement;
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
      await screen.orientation?.lock?.('landscape');
    }
  } catch {}
}
// Both controls use the same four cardinal game directions. Dead zone prevents
// accidental moves around the center; opposing diagonal drags choose the dominant axis.
export function direction(x,y,dead) {
  return Math.max(Math.abs(x),Math.abs(y))<dead?-1:Math.abs(x)>Math.abs(y)?(x>0?1:3):(y>0?2:0);
}
export class Input {
  constructor(pad, fire, back, unlock, canFullscreen=()=>true) {
    this.pad=pad;
    this.arrows=[...pad.querySelectorAll('.arrow')];
    this.stick=pad.querySelector('#stickBase');
    this.thumb=pad.querySelector('#stickThumb');
    this.button=fire;
    this.keys=[];
    this.shooting=new Set();
    this.controlMode='joystick';
    this.reset();
    const steer=e=>{
      if(this.pointer!==e.pointerId)return;
      const b=pad.getBoundingClientRect();
      if(this.controlMode==='joystick'){
        // Measure in CSS coordinates, not backing-canvas pixels or screen scale.
        const scale=b.width/pad.offsetWidth || 1;
        const dx=(e.clientX-this.originX)/scale,dy=(e.clientY-this.originY)/scale;
        this.touch=direction(dx,dy,10);
        const radius=48,len=Math.hypot(dx,dy),f=len>radius?radius/len:1;
        this.thumb.style.transform=`translate(-50%,-50%) translate(${dx*f}px,${dy*f}px)`;
      }else{
        this.touch=direction(e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2,b.width*.09);
      }
      this.sync();
    };
    pad.onpointerdown=e=>{
      if(this.pointer!==null || e.button!==0)return;
      this.pointer=e.pointerId;
      const b=pad.getBoundingClientRect(),scale=b.width/pad.offsetWidth||1;
      this.originX=e.clientX;this.originY=e.clientY;
      if(this.controlMode==='joystick'){
        this.stick.style.left=(e.clientX-b.x)/scale+'px';
        this.stick.style.top=(e.clientY-b.y)/scale+'px';
        this.pad.classList.add('dragging');
      }
      pad.setPointerCapture(e.pointerId);
      steer(e);
    };
    pad.onpointermove=steer;
    fire.onpointerdown=e=>{
      if(this.shot!==null || e.button!==0)return;
      this.shot=e.pointerId;
      fire.setPointerCapture(e.pointerId);
      this.sync();
    };
    const up=e=>{
      if(this.pointer===e.pointerId)this.releaseSteering();
      if(this.shot===e.pointerId)this.shot=null;
      this.sync();
    };
    window.addEventListener('pointerdown',unlock,true);
    for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,up);
    window.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey)return;
      const k=e.code;
      if(keys.includes(k)||k==='Space'||k==='KeyJ')e.preventDefault();
      if(e.repeat)return;
      unlock();
      if(k==='KeyO'&&canFullscreen())fullscreen();
      if(k==='Escape'||k==='KeyP')back();
      if(keys.includes(k))this.keys.push(k);
      if(k==='Space'||k==='KeyJ')this.shooting.add(k);
      this.sync();
    });
    window.addEventListener('keyup',e=>{
      const i=this.keys.indexOf(e.code);
      if(i>=0)this.keys.splice(i,1);
      this.shooting.delete(e.code);
      this.sync();
    });
  }
  releaseSteering(){
    const pointer=this.pointer;this.pointer=null;this.touch=-1;
    this.pad.classList.remove('dragging');
    this.stick.style.left=this.stick.style.top='';
    this.thumb.style.transform='';
    if(pointer!=null&&this.pad.hasPointerCapture(pointer))this.pad.releasePointerCapture(pointer);
  }
  setMode(mode){
    this.reset();
    this.controlMode=mode==='arrows'?'arrows':'joystick';
    this.pad.dataset.control=this.controlMode;
  }
  reset(){
    this.releaseSteering();
    const shot=this.shot;this.shot=null;
    if(shot!=null&&this.button.hasPointerCapture(shot))this.button.releasePointerCapture(shot);
    this.keys.length=0;
    this.shooting.clear();
    this.sync();
  }
  sync(){
    this.dir=this.touch>=0?this.touch:keys.indexOf(this.keys.at(-1))%4;
    this.fire=this.shot!==null||this.shooting.size>0;
    for(let i=0;i<4;i++)this.arrows[i].classList.toggle('on',i===this.dir);
    this.pad.dataset.direction=String(this.dir);
    this.button.classList.toggle('pressed',this.fire);
  }
}
