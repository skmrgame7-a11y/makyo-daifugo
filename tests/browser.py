import http.server,tempfile,threading,shutil,subprocess,sys,os
from pathlib import Path
from functools import partial
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
screens=root/'tests/screens'
class Server(http.server.SimpleHTTPRequestHandler):
 def do_GET(self):
  # Synthetic releases can be built within the same HTTP timestamp second.
  if "If-Modified-Since" in self.headers:del self.headers["If-Modified-Since"]
  super().do_GET()
 def log_message(self,*args):pass
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 t=Path(tmp)
 for file in ['makyo','build.py']:
  (shutil.copytree if file=='makyo' else shutil.copy)(root/file,t/file)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(Server,directory=tmp))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 url=f'http://127.0.0.1:{server.server_port}/makyo/'
 exe=os.getenv('CHROME')
 b=pw.chromium.launch(executable_path=exe,args=['--no-sandbox'])
 print(b.version)
 errors=[]
 def start(c,link=url):
  global p
  p=c.new_page();p.set_default_timeout(5000)
  p.on('pageerror',lambda err:errors.append(str(err)))
  p.goto(link);p.locator('h1').wait_for()
 def shot():
  name=p.locator('main').get_attribute('data-page')
  issue=p.evaluate("""()=>[...document.querySelectorAll('button,input')].filter(e=>{
  const r=e.getBoundingClientRect()
  return r.x<0||r.y<0||r.right>innerWidth+1||r.bottom>innerHeight+1||!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||e.scrollWidth>e.clientWidth+1}).map(e=>e.outerHTML)""")
  assert not issue,(name,issue)
  if save:p.screenshot(path=screens/f'{w}-{name}.png')
 def click(a):
  e=p.locator('[data-action="'+a+'"]')
  if touch:e.tap()
  else:e.click()
  shot()
 def has(s):p.get_by_text(s,exact=False).first.wait_for()
 def tour():
  shot();click('go/lobby');click('go/room')
  p.fill('#name','栞')
  p.set_viewport_size({'width':390,'height':844});p.locator('aside').wait_for()
  if save:p.screenshot(path=screens/f'{w}-rotate.png')
  p.set_viewport_size({'width':w,'height':h});assert p.input_value('#name')=='栞'
  click('name');has('保存済み')
  for a in ['actor/moon','item/blade','item/','item/blade','skin/jade']:click(a)
  click('go/lobby');has('月の占師');has('栞');has('辻斬り')
  for page in ['net','shop','book','cpu']:
   click('go/'+page);click('go/lobby')
  click('go/cpu');click('go/table');has('妖刀');has('栞');assert p.locator('.seat').count()==4
  click('go/cpu');click('go/table');click('go/lobby');click('go/prefs')
  click('motion');p.locator('#vol').press('ArrowRight');has('41');has('オフライン準備完了');shot()
  click('go/lobby');click('go/title')
 for w,h,save in [(844,390,True),(667,375,True),(1366,768,True),(844,390,False)]:
  touch=w<1000
  c=b.new_context(viewport=dict(width=w,height=h),has_touch=touch)
  if not save:c.add_init_script("""addEventListener('DOMContentLoaded',()=>{let s=document.createElement('style');s.textContent=':root{--panel:#102030;--gold:#8fffff;--ink:white;--felt:#124}button{border-radius:20px}';document.head.append(s)})""")
  start(c);tour();p.close()
  for offline in [False,True]:
   c.set_offline(offline);start(c);click('go/lobby');has('栞');has('翡翠');has('辻斬り');has('月の占師')
   click('go/prefs');has('OFF');has('41');has('オフライン準備完了');p.close()
  c.close();print('PASS',w,h,'original' if save else 'alternate','tour rotation restart offline')
 save=touch=False
 c=b.new_context()
 start(c,(root/'play.html').as_uri());click('go/lobby');click('go/room');click('actor/moon');has('保存済み');p.reload();click('go/lobby');has('月の占師');c.close()
 print('PASS standalone')
 def build(v):
  (t/'makyo/version.js').write_text("export const version='"+v+"'\n")
  subprocess.check_call([sys.executable,'build.py'],cwd=t)
 build('0.1.0')
 c=b.new_context();start(c);click('go/lobby');click('go/room');click('actor/moon');click('go/lobby');click('go/prefs');has('0.1.0');has('オフライン準備完了')
 build('0.2.0')
 p.evaluate('async()=>await (await navigator.serviceWorker.ready).update()')
 has('更新あり');p.close()
 start(c)
 p.evaluate('async()=>{const r=await navigator.serviceWorker.ready;for(let i=0;i<100&&(r.waiting||r.installing);i++)await new Promise(resolve=>setTimeout(resolve,50))}')
 p.reload();click('go/lobby');has('月の占師');click('go/prefs');has('0.2.0');has('オフライン準備完了')
 c.close();print('PASS simulated upgrade 0.1.0 -> 0.2.0')
 assert not errors,errors
 b.close();server.shutdown()
