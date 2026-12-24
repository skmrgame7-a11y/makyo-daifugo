"""Restart the browser with the HTTP server stopped."""
from pathlib import Path
import tempfile,threading,http.server,os
from functools import partial
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 url=f'http://127.0.0.1:{server.server_port}/makyo/'
 for offline in (False,True):
  ctx=pw.chromium.launch_persistent_context(tmp,executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
  ctx.set_offline(offline)
  p=ctx.new_page()
  p.set_default_timeout(7000)
  p.goto(url)
  def click(a):p.locator('[data-action="'+a+'"]').click()
  click('go/lobby')
  if not offline:
   click('go/room')
   p.fill('#name','栞')
   for action in ('name','actor/moon','item/blade','skin/jade','go/lobby'):click(action)
  for word in ('栞','月の占師','辻斬り','翡翠'):p.get_by_text(word).first.wait_for()
  click('go/prefs')
  p.get_by_text('オフライン準備完了').wait_for()
  ctx.close()
  if not offline:
   server.shutdown()
   server.server_close()
 print('PASS Chromium full process restart, same profile, offline, server stopped')
