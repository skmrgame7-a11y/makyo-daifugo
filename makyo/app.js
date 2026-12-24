import {defs} from './data.js'
import {step,view,powers} from './engine.js'
import {connect} from './storage.js'
import {version} from './version.js'
const d=defs
const db=connect(),root=document.querySelector('main')
let state={profile:db.profile,match:null},page='title',draft=state.profile.name
let notice=db.blocked?'読込不可・保存停止中':'',offline='確認中'
const titles={lobby:'メインロビー',cpu:'CPU対戦',table:'対戦準備',net:'オンライン対戦',shop:'交換所',room:'個室',book:'収蔵庫',prefs:'設定'}
const esc=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(action,label,cls='')=>`<button class="${cls}" data-action="${action}">${label}</button>`
const go=(id,label=titles[id],cls)=>btn('go/'+id,label,cls)
const emblem=p=>`<div class="seal ${p.skin}"><strong>${p.actor==='moon'?'☾':'♠'}</strong><small>· ${d.skins[p.skin]} ·</small></div>`
const bio=p=>`<section class="bio">${emblem(p)}<div><small>Lv.${p.level}　 /　${p.chips} チップ</small><h2>${esc(p.name)}</h2>${d.actors[p.actor].name}<p>${powers(p).map(x=>d.powers[x.power]).join(' ・ ')}</p></div></section>`
const list=(obj,fn)=>Object.entries(obj).map(([id,o])=>fn(id,o)).join('')
function render(){
 const p=state.profile
 root.dataset.page=page
 if(page==='title'){
  root.innerHTML=`<article><small>♠　 M A K Y O　 C A S I N O　 ♠</small><h1>魔境大富豪</h1><div class="divider">◆</div>${go('lobby','ロビーへ　›','gold')}<footer>DIVE Ⅱ GAME　 /　v${version}</footer></article>`
  return
 }
 const row=(k,label,g)=>`<label>${label}</label><div class="options">${p.owned[g].map(id=>btn(k+'/'+id,d[g][id].name||d[g][id],p[k]===id?'active':'')).join('')}${k==='item'?btn('item/','解除',!p.item?'active':''):''}</div>`
 let html=''
 switch(page){
 case 'lobby':
 html=`<div class="split">${bio(p)}<section><small>対戦卓</small><div class="pair">${go('cpu','♠　CPU対戦','gold')}${go('net','オンライン対戦')}</div><small>施設</small><div class="pair">${go('room','マイページ（個室）')}${go('shop','ショップ（交換所）')}${go('book','図鑑（収蔵庫）')}${go('prefs')}</div></section></div>`
 break
 case 'room':
 html=`<div class="split">${bio(p)}<section class="form"><label for="name">名前</label><div class="options"><input id="name" maxlength="16" value="${esc(draft)}">${btn('name','保存','gold')}</div>
 ${row('actor','キャラ','actors')}${row('item','装備','items')}${row('skin','スキン','skins')}
 <label>戦績</label><small>${p.games} 戦　${p.wins} 勝</small></section></div>`
 break
 case 'cpu':html=`<article><small>対戦設定</small><h2>あなた ＋ CPU 3人</h2><p>今回は着席まで体験できます。</p>${go('table','卓に着く','gold')}</article>`;break
 case 'table':{
 const m=view(state.match,0)
 html=`<div class="table"><b>♠　着席完了　♠</b>${m.seats.map(s=>`<div class="seat ${s.skin}">${esc(s.name)}<small>${d.actors[s.actor].name} · ${d.skins[s.skin]}</small><small>${s.item?d.items[s.item].name+' ／ ':''}${s.abilities.map(a=>d.powers[a.power]).join('・')}</small></div>`).join('')}</div>`;break}
 case 'net':html='<article><small>ONLINE</small><h2>準備中</h2></article>';break
 case 'shop':html=`<section><small>仮商品　／　閲覧のみ</small><div class="pair">${list(d.items,(id,o)=>`<article><h2>${o.name}</h2>${d.powers[o.power]}<p>${p.owned.items.includes(id)?'所持済み':'未所持'}</p></article>`)}</div></section>`;break
 case 'book':html=`<div class="catalog">${[['キャラ固有',d.actors],['装備能力',d.items],['札とスキル',d.kinds]].map(([title,group])=>`<section><small>${title}（仮）</small>${list(group,(_,o)=>`<p>${o.name}　›　${d.powers[o.power]||d.skills[o.skill]}</p>`)}</section>`).join('')}</div>`;break
 case 'prefs':html=`<section class="settings"><label for="vol">音量　<output>${p.volume}</output></label><input type=range id=vol value="${p.volume}">${btn('motion','演出　'+(p.motion?'ON':'OFF'))}<small>音・演出は設定の保存のみ</small><p id="status">${offline}</p><small>魔境大富豪 v${version}　 /　 DIVEⅡCORE 0.2.0</small></section>`
 }
 root.innerHTML=`<header>${page==='lobby'?go('title','‹ タイトル'):go('lobby',page==='table'?'退出':'‹ ロビー')}<h3>${titles[page]}</h3><small role=status>${notice}</small>${page==='table'?go('cpu','対戦設定へ'):''}</header><div class="body">${html}</div>`
}
function edit(key,value){
 const result=step(state,{type:'edit',key,value})
 if(!result.ok)notice='入力を確認してください'
 else if(!db.write(result.state.profile))notice='保存失敗・未反映'
 else {state=result.state;notice='保存済み'}
 render()
}
root.onclick=e=>{
 const button=e.target.closest('button')
 if(!button)return
 const [key,id]=button.dataset.action.split('/')
 if(key==='go'){
  if(state.match)state=step(state,{type:'leave',index:0,id:'me'}).state
  if(id==='table'){
   state=step(state,{type:'open'}).state
   ;['me','cpu1','cpu2','cpu3'].forEach((id,index)=>state=step(state,{type:'join',index,id}).state)
  }
  page=id;draft=state.profile.name;notice=db.blocked?'読込不可・保存停止中':'';render()
 }else if(key==='name'){draft=draft.trim();edit(key,draft)}
 else if(key==='motion')edit(key,!state.profile.motion)
 else edit(key,id||null)
}
root.oninput=e=>{
 if(e.target.id==='name')draft=e.target.value
 if(e.target.id==='vol')root.querySelector('output').textContent=e.target.value
 root.querySelector('[role=status]').textContent=''
}
root.onchange=e=>{if(e.target.id==='vol')edit('volume',+e.target.value)}
render()
function status(msg){
 offline=msg
 const node=document.querySelector('#status')
 if(node)node.textContent=msg
}
async function setup(){
 if(!('serviceWorker' in navigator)||location.protocol==='file:')return status('オフライン非対応の起動方法')
 const sw=navigator.serviceWorker
 const reg=await sw.register('./sw.js',{scope:'./',updateViaCache:'none'})
 const check=()=>reg.active?.postMessage('check')
 sw.addEventListener('message',e=>{
  if(e.source!==reg.active||!e.data.makyo)return
  status(e.data.makyo!==version?'更新あり・全画面を閉じて再起動':e.data.ready?'オフライン準備完了':'オフライン未準備')
 })
 sw.addEventListener('controllerchange',check)
 reg.addEventListener('updatefound',()=>{
  const worker=reg.installing
  worker.onstatechange=()=>{if(worker.state==='installed'&&reg.active)status('更新あり・全画面を閉じて再起動')}
 })
 if(reg.waiting)status('更新あり・全画面を閉じて再起動')
 else if(reg.active)check()
 else {await sw.ready;check()}
 addEventListener('online',()=>reg.update().catch(()=>{}))
}
setup().catch(()=>status('オフライン未準備'))
