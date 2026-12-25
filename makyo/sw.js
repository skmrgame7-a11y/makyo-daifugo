const version='0.2.0', assets={
  "192.png": "ce580e592007f911577e774832e28681b7d78c0c81d761bd35fccb36c230a855",
  "512.png": "96d678184c512c770419062c881980dc99d4a2d171e90da0c79c79d7fdc9b098",
  "app.js": "699a3f9e13add068d902b8ac8d06147ae9402b685160057b3ddab61743078e21",
  "core/save.js": "b42d563663a8b7283cf20ab4345e6aa08ef73084fc9abbc1929a9a7f5e3ab311",
  "data.js": "8ac0e772f953e902fff70c6269eacaede0d5b4b3a18d4c2eedbaa846444e7bc9",
  "engine.js": "e85ec51fb27dcb0928a52cbd0cc54cc5843a5992829496091adc189e96cc63fc",
  "index.html": "52f68967bbc8c2d04635b596286e1451f33e9a4a203e2b360b3469b95ecb8781",
  "manifest.webmanifest": "f934dbba303e3eaf99816545b045ae945003910d8432ef7c13bb234610f2f2a5",
  "round.js": "62fa35403bdc6ebf3cb1782e4666be26cbeaaba784d0957e2e3900042ce9d2ce",
  "storage.js": "3f69dd0160ade49963886b6d4a2f6fce859463267eb15a331e266101597f9b94",
  "style.css": "af667f326396b8984fd542c32df69769d2f5ce80e55efeeb705e5d66132ce0c9",
  "version.js": "412d4b96bca23a5e38ac476140880e65f34d65fdbf25ac89dabb391e128aee85"
}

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
