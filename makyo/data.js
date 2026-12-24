export const defs={
 actors:{raven:{name:'鴉の伯爵',power:'revolt'},moon:{name:'月の占師',power:'bind'}},
 powers:{revolt:'革命',bind:'しばり',slash:'辻斬り'},
 items:{blade:{name:'妖刀',power:'slash'},seal:{name:'王印',power:'revolt'}},
 skins:{wine:'紅玉',jade:'翡翠'},
 kinds:{five:{name:'5',skill:'skip'},eight:{name:'8',skill:'cut'},king:{name:'K',skill:'tax'}},
 skills:{skip:'5スキップ',cut:'8斬り',tax:'Kの徴税'}
}
export function fresh(){
 return {name:'旅人',level:1,chips:0,games:0,wins:0,
 owned:{actors:['raven','moon'],items:['blade'],skins:['wine','jade']},
 actor:'raven',item:null,skin:'wine',volume:40,motion:true}
}
