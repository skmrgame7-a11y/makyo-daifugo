// Cards are physical IDs. A decision only needs the active hand and public field.
export const faces='3 4 5 6 7 8 9 10 J Q K A 2'.split(' ')
export const suits='♦♣♥♠'
export function deal(m,random=Math.random){
 if(m.phase!=='ready'&&m.phase!=='finished')return m
 const deck=Array.from({length:52},(_,id)=>({id,rank:id>>2,suit:suits[id%4],level:1,skill:null}))
 for(let i=51;i;i--){
  const j=Math.floor(random()*(i+1))
  ;[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 const hands=m.seats.map((_,i)=>deck.slice(i*13,i*13+13).sort((a,b)=>a.id-b.id))
 return {...m,hands,phase:'playing',field:[],passed:[],order:[],opening:true,turn:hands.findIndex(h=>h.some(c=>!c.id)),note:'♦3 からスタート',owner:null}
}
export function legal(m,i,ids){
 if(m.phase!=='playing'||m.turn!==i||!Array.isArray(ids))return false
 if(!ids.length)return !!m.field.length
 const cards=m.hands[i].filter(c=>ids.includes(c.id))
 return cards.length===ids.length&&cards.every(c=>c.rank===cards[0].rank)&&
 (!m.opening||ids.includes(0))&&(!m.field.length||ids.length===m.field.length&&cards[0].rank>m.field[0].rank)
}
export function move(m,i,ids){
 if(!legal(m,i,ids))return m
 const n={...m,opening:false,hands:m.hands.slice(),order:m.order.slice(),passed:m.passed.slice()}
 if(ids.length){
  n.hands[i]=m.hands[i].filter(c=>!ids.includes(c.id))
  n.field=m.hands[i].filter(c=>ids.includes(c.id))
  n.owner=i
  if(!n.hands[i].length)n.order.push(i)
 }else n.passed.push(i)
 const around=[1,2,3,4].map(k=>(i+k)%4).filter(j=>n.hands[j].length)
 if(around.length===1)return {...n,phase:'finished',turn:null,order:n.order.concat(around)}
 n.turn=around.find(j=>j!==n.owner&&!n.passed.includes(j))
 const clear=n.turn===undefined
 if(clear){
  n.turn=n.hands[n.owner].length?n.owner:[1,2,3].map(k=>(n.owner+k)%4).find(j=>n.hands[j].length)
  n.passed=[];n.field=[];n.owner=null
 }
 n.note=m.seats[i].name+'　'+(ids.length?describeCards(m.hands[i],ids):'パス')+(clear?'　／　場流し':'')
 return n
}
function describeCards(hand,ids){return hand.filter(c=>ids.includes(c.id)).map(c=>c.suit+faces[c.rank]).join(' ')}
export function choose(hand,field){
 for(const c of hand){
  if(field.length&&c.rank<=field[0].rank)continue
  const group=hand.filter(x=>x.rank===c.rank)
  if(group.length>=field.length)return group.slice(0,field.length||group.length).map(x=>x.id)
 }
 return []
}
