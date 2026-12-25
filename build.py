from pathlib import Path
import hashlib,json,re
folder=Path(__file__).parent/'makyo'
version=(folder/'version.js').read_text().split("'")[1]
files={p.relative_to(folder).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(folder.rglob('*')) if p.is_file() and p.name!='sw.js'}
(folder/'sw.js').write_text(f"const version='{version}', assets={json.dumps(files,indent=2)}\n"+"""
const base=self.registration.scope
const prefix='makyo-daifugo:'+base+':'
const key=prefix+version
const url=file=>new URL(file,base).href
self.oninstall=e=>e.waitUntil((async()=>{
 const entries=await Promise.all(Object.entries(assets).map(async ([file,hash])=>{
  const r=await fetch(url(file),{cache:'no-store'})
  const bytes=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer())
  const actual=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')
  if(!r.ok||actual!==hash)throw Error(file)
  return [url(file),r]
 }))
 const cache=await caches.open(key)
 await Promise.all(entries.map(([u,r])=>cache.put(u,r)))
})())
self.onactivate=e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k)
 await self.clients.claim()
})())
self.onmessage=e=>e.waitUntil((async()=>{
 if(e.data!=='check')return
 const cache=await caches.open(key)
 const ready=(await Promise.all(Object.keys(assets).map(f=>cache.match(url(f))))).every(Boolean)
 e.source.postMessage({makyo:version,ready})
})())
self.onfetch=e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(base))return
 const f=u.origin+u.pathname===base?'index.html':(u.origin+u.pathname).slice(base.length)
 if(Object.hasOwn(assets,f))e.respondWith(caches.open(key).then(c=>c.match(url(f))).then(r=>r||fetch(e.request)))
}
""")
html=(folder/'index.html').read_text()
js=''
for f in ['version','core/save','data','engine','storage','round','app']:
 s=(folder/(f+'.js')).read_text()
 js+=re.sub('^import .*$', '',s,flags=re.M).replace('export ','')+'\n'
Path('play.html').write_text(html.split('<link')[0]+'<style>'+(folder/'style.css').read_text()+'</style><body><main></main><aside>↻　端末を横向きにしてください</aside><script type=module>'+js+'</script></body></html>')
