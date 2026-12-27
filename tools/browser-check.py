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
 assert p.locator('#play').is_visible();assert p.locator('#sound canvas').count()==1;passed.append('generated intro and controls')
 p.locator('#play').click();p.wait_for_function("window.__TANK_QA.state==='play'",timeout=15000)
 assert p.locator('#fleet canvas').count()==12;assert p.locator('#pad canvas').count()==4;assert p.locator('#fire svg').count()==0
 p.screenshot(path='/tmp/tank-play-qa.png');passed.append('classic real gameplay and image-only controls')
 p.locator('#boostB').click();assert p.locator('.boost-card').count()==11;assert p.locator('.short-ad').count()==11;assert p.locator('.long-ad').count()==11;p.screenshot(path='/tmp/tank-boost-qa.png')
 p.locator('.boost-card').nth(0).locator('.short-ad').click();p.wait_for_function("window.__TANK_QA.effectiveRank===1");assert p.evaluate("window.__TANK_QA.boostScope('rank')==='stage' && window.__TANK_QA.boostTimers.rank===Infinity")
 p.locator('#boostB').click();p.locator('.boost-card').nth(1).locator('.long-ad').click();p.wait_for_function("window.__TANK_QA.boostTimers.double===Infinity");assert p.evaluate("window.__TANK_QA.boostScope('double')==='life'");passed.append('11 offers, short-stage and long-life rewards via actual UI preview')
 p.evaluate("()=>{let g=window.__TANK_QA;g.next();g.state='play';g.spawn=Infinity;g.hero.shield=0;}");assert p.evaluate("window.__TANK_QA.activeBoost('double')&&!window.__TANK_QA.activeBoost('rank')");p.evaluate("()=>{let g=window.__TANK_QA;g.rank=1;g.hero.shield=0;g.hit(g.hero);}");assert p.evaluate("window.__TANK_QA.effectiveRank===0&&window.__TANK_QA.lives===3&&window.__TANK_QA.activeBoost('double')");p.evaluate("()=>{let g=window.__TANK_QA;g.hero.shield=0;g.hit(g.hero);}");assert p.evaluate("window.__TANK_QA.lives===2&&window.__TANK_QA.hero.active&&!window.__TANK_QA.activeBoost('double')");p.evaluate("()=>{let g=window.__TANK_QA;g.lives=1;g.hero.shield=0;g.hit(g.hero);}");p.wait_for_function("window.__TANK_QA.state==='over'");assert p.locator('#shade').is_visible();passed.append('armor downgrade, immediate respawn, support reset and final game over')
 for stage in (5,10,15):
  p.evaluate("n=>window.__TANK_QA.start(false,n)",stage);p.wait_for_function("window.__TANK_QA.state==='play'");p.wait_for_function("window.__TANK_QA.units.some(t=>t.active&&t.type>=4&&t.type<=6)");
  assert p.evaluate("!window.__TANK_QA.map.type.includes('H')");assert p.locator('#bossInfo').is_visible()
  p.evaluate("()=>{let g=window.__TANK_QA,t=g.units.find(t=>t.active&&t.type>=4&&t.type<=6);t.special=0;}")
  p.wait_for_timeout(300);p.screenshot(path=f'/tmp/tank-boss-{stage}-qa.png')
  passed.append('boss arena '+str(stage))
 p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(250);assert p.locator('#fire').is_visible();p.screenshot(path='/tmp/tank-mobile-qa.png');passed.append('landscape mobile layout')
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
 assert not err,err;assert not bad,bad
 b.close()
s.shutdown()
print(json.dumps({'browser_passed':len(passed),'checks':passed},indent=2))
