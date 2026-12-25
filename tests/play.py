from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for w,h in [(667,375),(844,390),(1366,768)]:
  p=b.new_page(viewport={'width':w,'height':h})
  p.set_default_timeout(3000)
  p.add_init_script('''const native=window.setTimeout;window.setTimeout=(f,t,...args)=>native(f,t===750?18:t,...args);let k=517;Math.random=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/2**32)''')
  p.goto(Path('play.html').resolve().as_uri())
  for k in ['go/lobby','go/cpu','go/table','deal']:p.locator('[data-action="'+k+'"]').click()
  p.screenshot(path=f'tests/screens/{w}-round.png')
  print(w,p.evaluate('document.querySelector("main").scrollHeight-innerHeight'))
  assert p.evaluate('document.querySelector(".actions").getBoundingClientRect().bottom<=innerHeight')
  p.evaluate('''()=>{window.loop=setInterval(()=>{
    if(!document.querySelector('.myhand'))return clearInterval(loop)
    if(!document.querySelector('header small').textContent.includes('あなたの番'))return
    const first=document.querySelector('.myhand button')
    const pass=document.querySelector('[data-action=pass]')
    if(!pass.disabled)pass.click()
    else{first.click();document.querySelector('[data-action=submit]').click()}
  },10)}''')
  p.get_by_text('もう一局').wait_for(timeout=8000)
  p.get_by_text('もう一局').click()
  assert p.locator('.myhand button').count()==13
  p.on('dialog',lambda d:d.accept())
  p.locator('[data-action=quit]').click()
  p.wait_for_timeout(100)
  assert p.locator('[data-action="go/cpu"]').count()==1
  print('PASS complete + replay + exit')
  p.close()
