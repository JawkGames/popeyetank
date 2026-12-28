#!/usr/bin/env python3
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,functools,os,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def copyfile(self,source,out):
  try:super().copyfile(source,out)
  except (BrokenPipeError,ConnectionResetError):pass
s=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{s.server_port}/?qa=1'
passed=[]
with sync_playwright() as pw:
 launch=dict(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 if os.environ.get('CHROME_PATH'):launch['executable_path']=os.environ['CHROME_PATH']
 b=pw.chromium.launch(**launch);p=b.new_page(viewport={'width':1280,'height':720},has_touch=True,locale='tr-TR');err=[];bad=[]
 p.on('pageerror',lambda e:err.append(str(e)));p.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 else None)
 p.goto(url);p.locator('#actions').wait_for(state='visible',timeout=30000);p.screenshot(path='/tmp/tank-cover-qa.png')
 assert p.locator('#play').is_visible();assert p.locator('#sound canvas').count()==1;assert p.locator('#full').is_visible() and not p.locator('#pause').is_visible();passed.append('generated intro and controls')
 p.locator('#play').click();p.wait_for_function("window.__TANK_QA.state==='play'",timeout=15000)
 assert p.locator('#fleet canvas').count()==12;assert p.locator('#pad canvas').count()==4;assert p.locator('#fire svg').count()==0
 assert not p.locator('#full').is_visible() and p.locator('#pause').is_visible()
 p.screenshot(path='/tmp/tank-play-qa.png');passed.append('classic real gameplay and image-only controls')
 # Compare actual board pixels after each of four separate steel impacts.
 steel=p.evaluate("""async()=>{const g=window.__TANK_QA,m=g.map,i=25;
 const {Renderer}=await import('/js/render.js'),original=Renderer.prototype.field;
 const saved={type:m.type[i],mask:m.mask[i],freeze:g.freeze,active:g.units.slice(1).map(t=>t.active)};
 g.freeze=10;g.units.slice(1).forEach(t=>t.active=false);
 let captured;
 Renderer.prototype.field=function(map){original.call(this,map);if(map!==m)return;
 const ctx=this.back.getContext('2d'),scale=this.scale;
 captured={revision:map.revision,pixels:[0,1,2,3].map(q=>Array.from(ctx.getImageData(Math.floor((8+(q%2)*.5+.25)*52*scale),Math.floor((1+(q>>1)*.5+.25)*52*scale),1,1).data).join(','))};};
 const sample=async()=>{const rev=m.revision;for(let n=0;n<120;n++){if(captured?.revision===rev)return captured.pixels;await new Promise(r=>requestAnimationFrame(r));}throw Error('terrain revision not rendered '+rev)};
 const stages=[];try{
 m.type[i]='s';m.mask[i]=15;m.revision++;stages.push(await sample());
 for(let k=0;k<4;k++){m.impact({x:8,y:1,d:2,enemy:true,steel:true});stages.push(await sample());}
 }finally{Renderer.prototype.field=original;m.type[i]=saved.type;m.mask[i]=saved.mask;m.revision++;g.freeze=saved.freeze;g.units.slice(1).forEach((t,j)=>t.active=saved.active[j]);}
 return stages.map(row=>row.filter((px,j)=>px===stages[4][j]).length)}""")
 assert steel==[0,1,2,3,4],steel
 passed.append('four steel quadrants disappear one by one on actual game canvas')
 # Real pointer/keyboard paths: change control in pause, arrows, floating
 # origin and thumb movement, both fingers (direction and fire), release.
 p.locator('#pause').click();p.locator('#controlModePause').click();assert p.locator('#pad').get_attribute('data-control')=='arrows'
 p.locator('#panel button.primary').click();p.wait_for_function("window.__TANK_QA.state==='play'")
 box=p.locator('#pad .arrow').nth(0).bounding_box()
 p.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);p.mouse.down()
 assert p.locator('#pad').get_attribute('data-direction')=='0';assert p.evaluate("window.__TANK_QA.state==='play'");p.mouse.up()
 assert p.locator('#pad').get_attribute('data-direction')=='-1'
 p.locator('#pause').click();p.locator('#controlModePause').click();assert p.locator('#pad').get_attribute('data-control')=='joystick'
 p.locator('#panel button.primary').click();p.wait_for_function("window.__TANK_QA.state==='play'")
 box=p.locator('#pad').bounding_box();fire=p.locator('#fire').bounding_box()
 x=box['x']+box['width']*.35;y=box['y']+box['height']*.52
 fx=fire['x']+fire['width']/2;fy=fire['y']+fire['height']/2
 cdp=p.context.new_cdp_session(p)
 def touch(etype,points):cdp.send('Input.dispatchTouchEvent',{'type':etype,'touchPoints':[{'x':a,'y':b,'id':i} for a,b,i in points]})
 touch('touchStart',[(x,y,0)]);assert p.locator('#pad').get_attribute('data-direction')=='-1'
 touch('touchMove',[(x,y-45,0)]);assert p.locator('#pad').get_attribute('data-direction')=='0'
 touch('touchStart',[(x,y-45,0),(fx,fy,1)]);assert 'pressed' in p.locator('#fire').get_attribute('class')
 assert p.locator('#pad').get_attribute('data-direction')=='0';assert p.evaluate("window.__TANK_QA.state==='play'")
 touch('touchEnd',[]);assert p.locator('#pad').get_attribute('data-direction')=='-1'
 assert 'pressed' not in p.locator('#fire').get_attribute('class')
 assert p.evaluate("JSON.parse(localStorage.getItem('popeyetank.v1')).settings.controlMode==='joystick'")
 passed.append('separate pause, classic arrows, floating joystick, simultaneous two-finger fire and movement')
 # Freeze draws the tinted original tank and the separate generated ice aura.
 p.evaluate("""()=>{const g=window.__TANK_QA;g.units.slice(1).forEach(t=>t.active=false);g.place(g.units[1],1,8,4,2,false);g.count=1;g.sent=1;g.spawn=.01;g.freeze=4;window.__freezeDraws=[];const orig=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(img.src?.includes('diver.webp')||img.src?.includes('weather.webp'))window.__freezeDraws.push({src:img.src,sx:args[0],sy:args[1],filter:this.filter});return orig.call(this,img,...args)}}""")
 p.wait_for_function("window.__freezeDraws.some(d=>d.src.includes('diver.webp')&&d.filter.includes('hue-rotate'))&&window.__freezeDraws.some(d=>d.src.includes('weather.webp')&&d.sx===0&&d.sy===0)")
 p.wait_for_function("window.__TANK_QA.sent>=2&&window.__TANK_QA.units.slice(2).some(t=>t.active&&t.y===0)")
 p.wait_for_timeout(200)
 assert p.evaluate("window.__TANK_QA.freeze>0&&window.__TANK_QA.units.slice(2).filter(t=>t.active).every(t=>t.y===0)")
 passed.append('new enemy appears frozen while existing enemies remain frozen')
 p.screenshot(path='/tmp/tank-freeze-qa.png');p.evaluate("window.__TANK_QA.freeze=0");passed.append('freeze tint and separate frost effect in actual canvas')
 p.locator('#boostB').click();assert p.locator('.boost-card').count()==11;assert p.locator('.short-ad').count()==11;assert p.locator('.long-ad').count()==11;p.screenshot(path='/tmp/tank-boost-qa.png')
 p.locator('.boost-card').nth(0).locator('.short-ad').click();p.wait_for_function("window.__TANK_QA.effectiveRank===1");assert p.evaluate("window.__TANK_QA.boostScope('rank')==='stage' && window.__TANK_QA.boostTimers.rank===Infinity")
 p.locator('#boostB').click();p.locator('.boost-card').nth(1).locator('.long-ad').click();p.wait_for_function("window.__TANK_QA.boostTimers.double===Infinity");assert p.evaluate("window.__TANK_QA.boostScope('double')==='life'");passed.append('11 offers, short-stage and long-life rewards via actual UI preview')
 # Inspect actual paired projectiles in the running game after earning the reward.
 result=p.evaluate("""()=>{const g=window.__TANK_QA;const prev=g.rank,oldCool=g.hero.cool,rankTimer=g.boostTimers.rank;delete g.boostTimers.rank;g.shots.forEach(p=>p.active=false);
 const rows=[];for(let r=0;r<4;r++){g.rank=r;g.shots.forEach(p=>p.active=false);g.hero.cool=0;g.shoot(g.hero);const [a,b]=g.shots.filter(p=>p.active&&!p.enemy);rows.push([a.speed,g.hero.cool,Math.hypot(a.x-b.x,a.y-b.y)]);}
 g.rank=prev;if(rankTimer!==undefined)g.boostTimers.rank=rankTimer;g.hero.cool=oldCool;g.shots.forEach(p=>p.active=false);return rows}""")
 assert all(abs(row[2]-.32)<1e-8 for row in result),result
 assert all(result[i][0]>result[i-1][0] and result[i][1]<result[i-1][1] for i in range(1,4)),result
 passed.append('real game rank cadence and compact twin projectiles')
 p.evaluate("()=>{let g=window.__TANK_QA;g.next();g.state='play';g.spawn=Infinity;g.hero.shield=0;}");assert p.evaluate("window.__TANK_QA.activeBoost('double')&&!window.__TANK_QA.activeBoost('rank')");p.evaluate("()=>{let g=window.__TANK_QA;g.rank=1;g.hero.shield=0;g.hit(g.hero);}");assert p.evaluate("window.__TANK_QA.effectiveRank===0&&window.__TANK_QA.lives===3&&window.__TANK_QA.activeBoost('double')");p.evaluate("()=>{let g=window.__TANK_QA;g.hero.shield=0;g.hit(g.hero);}");assert p.evaluate("window.__TANK_QA.lives===2&&window.__TANK_QA.hero.active&&!window.__TANK_QA.activeBoost('double')");p.evaluate("()=>{let g=window.__TANK_QA;g.lives=1;g.hero.shield=0;g.hit(g.hero);}");p.wait_for_function("window.__TANK_QA.state==='over'");assert p.locator('#shade').is_visible();passed.append('armor downgrade, immediate respawn, support reset and final game over')
 for stage in (5,10,15,20,25,30,35,40,45):
  p.evaluate("n=>window.__TANK_QA.start(false,n)",stage);p.wait_for_function("window.__TANK_QA.state==='play'");p.wait_for_function("window.__TANK_QA.units.some(t=>t.active&&t.type===window.__TANK_QA.bossType)");
  assert p.evaluate("!window.__TANK_QA.map.type.includes('H')");assert p.locator('#bossInfo').is_visible()
  p.evaluate("()=>{let g=window.__TANK_QA,t=g.units.find(t=>t.active&&t.type===g.bossType);if(g.stage===40)t.hp-=8;t.special=0;}")
  if stage==20:p.wait_for_function("window.__TANK_QA.iceFields.length>0")
  if stage==25:p.wait_for_function("window.__TANK_QA.units.some(t=>t.active&&t.portal)")
  if stage==30:p.wait_for_function("window.__TANK_QA.bossFields.some(f=>f.kind==='tide')")
  if stage==35:p.wait_for_function("window.__TANK_QA.bossFields.some(f=>f.kind==='pulse')")
  if stage==40:p.wait_for_function("window.__TANK_QA.units.some(t=>t.active&&t.repair)")
  if stage==45:p.wait_for_function("window.__TANK_QA.bossFields.some(f=>f.kind==='ink')")
  p.wait_for_timeout(300);p.screenshot(path=f'/tmp/tank-boss-{stage}-qa.png')
  passed.append('boss arena '+str(stage))
 # Reproduce the owner's 2048×945 screenshot plus common landscape phones.
 for width,height in [(2048,945),(844,390),(932,430),(1280,720),(1024,768),(667,375)]:
  p.set_viewport_size({'width':width,'height':height});p.wait_for_timeout(100)
  bxs=p.evaluate("""()=>Object.fromEntries(['screen','board','left','right','pad','fire','pause','sound'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return [id,{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}]}))""")
  sc=bxs['screen'];assert abs(sc['x'])<1 and abs(sc['right']-width)<1 and abs(sc['bottom']-height)<1,bxs
  board=bxs['board'];assert abs(board['w']/board['h']-884/676)<.002,bxs
  assert bxs['pad']['right']<board['x'] and bxs['fire']['x']>board['right'],bxs
  assert bxs['pause']['x']>board['right'] and bxs['sound']['x']>board['right'],bxs
  assert bxs['fire']['bottom']<=bxs['sound']['y'] and bxs['fire']['bottom']<=bxs['pause']['y'],bxs
  assert bxs['left']['right']<=board['x'] and bxs['right']['x']>=board['right'],bxs
  assert p.locator('#fire').is_visible();assert not p.locator('#full').is_visible()
  if width==2048:p.screenshot(path='/tmp/tank-wide-qa.png')
 passed.append('six responsive landscape sizes, full-width rails, board aspect and isolated buttons')
 p.locator('#pause').click();p.locator('#panel button').last.click();assert p.locator('#home').is_visible() and p.locator('#full').is_visible() and not p.locator('#pause').is_visible()
 p.locator('#controlModeHome').click();assert p.locator('#pad').get_attribute('data-control')=='arrows'
 p.reload();p.locator('#actions').wait_for(state='visible',timeout=30000);assert p.locator('#pad').get_attribute('data-control')=='arrows';passed.append('home-only fullscreen and persisted selectable control modes')
 assert not err,err;assert not bad,bad
 p.close()
 # Desktop high-density board draws actual 2× backing pixels instead of scaling a low-res canvas.
 q=b.new_page(viewport={'width':2560,'height':1440},has_touch=False,device_scale_factor=1,locale='tr-TR')
 q.on('pageerror',lambda e:err.append(str(e)));q.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 else None)
 q.goto(url);q.locator('#actions').wait_for(state='visible',timeout=30000);q.locator('#play').click();q.wait_for_function("window.__TANK_QA.state==='play'",timeout=15000)
 cv=q.locator('#board canvas');d=cv.evaluate("(c)=>({w:c.width,h:c.height,sw:getComputedStyle(c).width,sh:getComputedStyle(c).height})")
 assert d=={'w':1768,'h':1352,'sw':'884px','sh':'676px'},d
 for heading in range(4):
  q.evaluate("d=>{let g=window.__TANK_QA;g.hero.d=d;g.hero.shield=0;g.rank=d;g.spawn=Infinity}",heading)
  q.wait_for_timeout(80)
  q.screenshot(path=f'/tmp/tank-2k-direction-{heading}-qa.png')
 passed.append('2K high-density board and four independent player directions')
 # Real AudioContext and actual result UI transitions, using the existing audio files.
 q.wait_for_function("['menu','harbor','boss','clear','gameover'].every(n=>window.__TANK_QA.audio.buffers.get(n))&&window.__TANK_QA.audio.track",timeout=20000)
 q.evaluate("""()=>{const g=window.__TANK_QA,a=g.audio,proto=AudioBufferSourceNode.prototype;
 window.__musicEvents=[];window.__oldTrack=a.track;
 const oldStop=proto.stop,oldStart=proto.start;
 proto.stop=function(...args){if(this.loop)window.__musicEvents.push(['stop']);return oldStop.apply(this,args)};
 proto.start=function(...args){if(this.loop)window.__musicEvents.push(['start',args[1]]);return oldStart.apply(this,args)};
 g.mode('clear');}""")
 assert q.evaluate("()=>{const a=window.__TANK_QA.audio;return a.trackName==='clear'&&a.track.loop&&a.track.buffer===a.buffers.get('clear')&&a.track!==window.__oldTrack}")
 assert q.evaluate("JSON.stringify(window.__musicEvents.slice(-2))===JSON.stringify([['stop'],['start',0]])")
 q.wait_for_timeout(200);q.locator('#panel button.primary').click();q.wait_for_function("window.__TANK_QA.state==='play'")
 assert q.evaluate("()=>{const a=window.__TANK_QA.audio;return a.trackName==='harbor'&&a.track.buffer===a.buffers.get('harbor')}")
 assert q.evaluate("JSON.stringify(window.__musicEvents.slice(-2))===JSON.stringify([['stop'],['start',0]])")
 q.evaluate("window.__TANK_QA.mode('over')")
 assert q.evaluate("()=>{const a=window.__TANK_QA.audio;return a.trackName==='gameover'&&a.track.loop&&a.track.buffer===a.buffers.get('gameover')}")
 assert q.evaluate("JSON.stringify(window.__musicEvents.slice(-2))===JSON.stringify([['stop'],['start',0]])")
 q.locator('#panel button.primary').click();q.wait_for_function("window.__TANK_QA.state==='play'")
 assert q.evaluate("()=>{const a=window.__TANK_QA.audio;return a.trackName==='harbor'&&a.track.buffer===a.buffers.get('harbor')}")
 assert q.evaluate("JSON.stringify(window.__musicEvents.slice(-2))===JSON.stringify([['stop'],['start',0]])")
 q.evaluate("window.__TANK_QA.mode('menu')")
 assert q.evaluate("()=>{const a=window.__TANK_QA.audio;return a.trackName==='menu'&&a.track.loop&&a.track.buffer===a.buffers.get('menu')}")
 assert q.evaluate("JSON.stringify(window.__musicEvents.slice(-2))===JSON.stringify([['stop'],['start',0]])")
 passed.append('real audio menu, battle and result tracks play exclusively and restart at zero')

 assert not err,err;assert not bad,bad
 b.close()
s.shutdown()
print(json.dumps({'browser_passed':len(passed),'checks':passed},indent=2))
