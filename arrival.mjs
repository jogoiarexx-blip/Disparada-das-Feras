import {duelStatus} from './duel.mjs'

export const duration=2600
// Retrato animado pós-prova. Não invoca a simulação nem altera o resultado.
export function arrival(race){
 if(race.practice||!race.p.done)return null
 const who=race.p2?duelStatus(race).winner:race.p
 if(!who)return null
 const p={...who,id:0,x:0,dx:0,s:0,v:0,path:0,jump:0,h:0,boost:0,drift:0,armor:0,
  shield:0,recovery:0,slow:0,slip:0,land:0}
 const pose={p,course:race.course,racers:[p],time:5,boxes:[],movers:[],springs:[],bombs:[],
  look:[...((who===race.p2?race.look2:race.look)||[-1,-1,-1])],photo:true}
 const rival=race.p2?(who===race.p?race.p2:race.p):race.order?.[who.rank===1?1:0]
 const gap=rival?.done?Math.abs(who.done-rival.done):null
 return {pose,who:who.name,rank:who.rank,gap,duel:!!race.p2,solo:!!race.trial}
}
export function photoTime(pose,ms){
 const f=Math.min(1,Math.max(0,ms/duration))
 pose.progress=f
 pose.p.s=3.6*(1-(1-f)**3)
 pose.p.v=4.2*(1-f)**2
 return f
}
