import {defs,fresh} from './data.js'
const slots={actor:'actors',item:'items',skin:'skins'}
export function valid(p){
 return !!p && typeof p.name==='string' && !!p.name.trim() && p.name.length<=16 &&
 ['level','chips','games','wins','volume'].every(k=>Number.isSafeInteger(p[k])&&p[k]>=0) &&
 p.volume<=100 && p.wins<=p.games && typeof p.motion==='boolean' &&
 Object.entries(slots).every(([k,g])=>(typeof p[k]==='string'||(k==='item'&&p[k]===null))&&
 Array.isArray(p.owned?.[g])&&p.owned[g].every(x=>typeof x==='string'))
}
export function restore(raw){
 const p=fresh()
 if(!valid(raw))return p
 for(const k of Object.keys(p))if(k!=='owned')p[k]=raw[k]
 for(const [k,g] of Object.entries(slots)){
  const ids=raw.owned[g].filter(x=>Object.hasOwn(defs[g],x))
  if(ids.length||k==='item')p.owned[g]=ids
  if(!p.owned[g].includes(p[k]))p[k]=k==='item'?null:p.owned[g][0]
 }
 return p
}
export function powers(p,extra=[],d=defs){
 return ['actor','item'].flatMap(source=>{
  const id=p[source],power=d[slots[source]][id]?.power
  return power?[{source,id,power}]:[]
 }).concat(extra.map(power=>({source:'match',power})))
}
export function card(id,kind,suit,level=1){
 return {id,kind,suit,skill:defs.kinds[kind].skill,level}
}
const seat=i=>Number.isInteger(i)&&i>=0&&i<4
export function transfer(m,from,to,id){
 if(!seat(from)||!seat(to)||from===to)return m
 const c=m.hands[from].find(x=>x.id===id)
 if(!c)return m
 return {...m,hands:m.hands.map((h,i)=>i===from?h.filter(x=>x!==c):i===to?[...h,c]:h)}
}
export function view(m,i){
 if(!seat(i)||!m.seats[i])return null
 return structuredClone({phase:m.phase,turn:m.turn,field:m.field,hand:m.hands[i],
 seats:m.seats.map((s,j)=>s&&({...s,count:m.hands[j].length,abilities:powers(s,m.effects[j])}))})
}
export function step(state,a){
 const {profile:p,match:m}=state
 const fail={state,events:[],ok:false}
 const done=patch=>({state:{...state,...patch},events:[{...a}],ok:true})
 if(!m){
  if(a.type==='edit'){
   const {key,value}=a
   if(![...Object.keys(slots),'name','motion','volume'].includes(key))return fail
   if(slots[key]&&!(key==='item'&&value===null)&&!p.owned[slots[key]].includes(value))return fail
   const profile={...p,[key]:value}
   return valid(profile)?done({profile}):fail
  }
  if(a.type==='open')return done({match:{phase:'seating',turn:null,field:[],
   seats:Array(4).fill(null),hands:[[],[],[],[]],effects:[[],[],[],[]]}})
  return fail
 }
 const {index:i,id}=a
 if(!seat(i))return fail
 if(a.type==='leave'&&m.seats[i]?.id===id&&id==='me')return done({match:null})
 if(a.type!=='join'||m.seats[i]||m.seats.some(s=>s?.id===id)||!['me','cpu1','cpu2','cpu3'].includes(id))return fail
 const {name,actor,item,skin}=id==='me'?p:{...fresh(),name:'CPU '+id.slice(-1),actor:id==='cpu2'?'raven':'moon'}
 const seats=m.seats.slice()
 seats[i]={id,name,actor,item,skin}
 return done({match:{...m,seats,phase:seats.every(Boolean)?'ready':'seating'}})
}
