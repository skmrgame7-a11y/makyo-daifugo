import assert from 'node:assert/strict'
import {defs,fresh} from '../makyo/data.js'
import {step,powers,card,view,transfer,restore} from '../makyo/engine.js'
import {connect} from '../makyo/storage.js'
const p=fresh(),base={profile:p,match:null}
function edit(s,key,value){
 const r=step(s,{type:'edit',key,value})
 assert(r.ok)
 return r.state
}
assert(!step(base,{type:'edit',key:'item',value:'seal'}).ok)
let s=edit(edit(edit(base,'item','blade'),'actor','moon'),'name','旅人Ⅱ')
assert.deepEqual(powers(s.profile,['revolt']).map(x=>[x.source,x.power]),[['actor','bind'],['item','slash'],['match','revolt']])
assert.equal(powers(edit(s,'item',null).profile).length,1)
const skin=edit(s,'skin','jade')
assert.deepEqual({...skin.profile,skin:'wine'},s.profile)
assert.deepEqual(powers(skin.profile),powers(s.profile))
const d=structuredClone(defs)
delete d.actors.moon.power
d.items.blade.power='bind'
assert.deepEqual(powers(s.profile,[],d),[{source:'item',id:'blade',power:'bind'}])
console.log('PASS profile / ownership / independent sources / skin')
function run(){
 let x=skin,events=[]
 function send(a){
  const r=step(x,a);assert(r.ok);x=r.state;events.push(...r.events)
 }
 send({type:'open'})
 assert.deepEqual(x.match.effects,[[],[],[],[]])
 for(const [index,id] of ['me','cpu1','cpu2','cpu3'].entries()){
  send({type:'join',index,id})
  for(const bad of [{index:9,id},{index,id:'cpu3'},{index:index+1,id}]){
   const r=step(x,{type:'join',...bad})
   assert(!r.ok);assert.equal(r.state,x)
  }
 }
 assert.equal(x.match.phase,'ready')
 assert.equal(x.match.seats[0].actor,'moon')
 assert.equal(x.match.seats[0].item,'blade')
 const a=card('A','five','heart',3),b=card('B','five','spade')
 x.match.hands[1]=[a,b];x.match.effects[1]=['slash']
 assert(!JSON.stringify(view(x.match,0)).includes('heart'))
 assert.equal(view(x.match,0).seats[1].count,2)
 assert.equal(view(x.match,-1),null)
 x={...x,match:transfer(x.match,1,2,'A')}
 assert.deepEqual(view(x.match,2).hand,[{id:'A',kind:'five',suit:'heart',skill:'skip',level:3}])
 assert.deepEqual(x.match.hands[1],[b]);assert.equal(b.level,1)
 const snap=structuredClone(x)
 send({type:'leave',index:0,id:'me'})
 assert.deepEqual(x,skin)
 send({type:'open'})
 assert.deepEqual(x.match,step(skin,{type:'open'}).state.match)
 return {snap,events,x}
}
const first=run()
for(let i=0;i<100;i++)assert.deepEqual(run(),first)
console.log('PASS 101 deterministic preparation sequences / seats / privacy / transfer / exit')
const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
const db=connect(storage)
assert(db.write(skin.profile))
assert.deepEqual(connect(storage).profile,skin.profile)
assert(db.write({...skin.profile,actor:'missing',item:'missing',skin:'missing'}))
const recovered=connect(storage).profile
assert.equal(recovered.actor,'raven');assert.equal(recovered.item,null);assert.equal(recovered.skin,'wine')
assert(!connect({...storage,setItem(){throw Error()}}).write(p))
map.set('diveiigame:makyo-daifugo:main','{')
const broken=connect(storage)
assert(broken.blocked);assert.deepEqual(broken.profile,p);assert(!broken.write(p))
assert.deepEqual(restore(null),p)
console.log('PASS save / unknown IDs / failed write / corruption preserved')
