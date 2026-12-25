import assert from 'node:assert/strict'
import {deal,move,choose,legal} from '../makyo/round.js'
let seed=1225
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32)
let total=0
for(let g=0;g<500;g++){
 let m=deal({phase:'ready',seats:[0,1,2,3].map(i=>({name:'P'+i}))},random)
 assert.equal(new Set(m.hands.flat().map(c=>c.id)).size,52)
 assert.equal(m.hands[m.turn][0].id,0)
 assert(!legal(m,m.turn,[]))
 assert(!legal(m,m.turn,[0,0]))
 let count=0
 while(m.phase==='playing'){
  assert(++count<=210)
  const i=m.turn,h=m.hands[i]
  assert(h.length&&!m.passed.includes(i)&&i!==m.owner)
  let ids=choose(h,m.field)
  if(g%2&&m.field.length&&random()<.25)ids=[]
  assert(legal(m,i,ids))
  const n=move(m,i,ids)
  assert.equal(n.hands.flat().length,m.hands.flat().length-ids.length)
  if(!n.field.length)assert.equal(n.passed.length,0)
  m=n
 }
 assert.equal(new Set(m.order).size,4)
 assert(m.order.slice(0,3).every(i=>!m.hands[i].length))
 total+=count
}
console.log('PASS seed 1225, 500 rounds,',total,'moves')
