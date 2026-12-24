import {createSaveStore} from './core/save.js'
import {version} from './version.js'
import {valid,restore} from './engine.js'
export function connect(storage){
 try{
  const db=createSaveStore({gameId:'makyo-daifugo',appVersion:version,schemaVersion:1,validate:valid,storage})
  const r=db.load()
  if(r.ok||r.code==='EMPTY')return {profile:restore(r.record?.payload),write:p=>db.save(p,{critical:true}).ok}
 }catch{}
 return {profile:restore(),blocked:true,write:()=>false}
}
