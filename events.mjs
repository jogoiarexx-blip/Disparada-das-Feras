// Distâncias escolhidas fora dos atalhos, dos cestos e das faixas de turbo.
const stations={
 feira:[310,768],pomar:[204,753],porto:[288,724],vila:[140,723],
 mangue:[263,716],queda:[216,706],fornos:[159,780],mina:[302,745],
 carnaval:[209,706],observatorio:[249,706],lua:[243,706],coroa:[246,706]
}
export function movers(course){
 const family=course.cup==='vendaval'?3:course.cup==='brasa'?2:course.rain?1:0
 return stations[course.id].map((s,i)=>({
  s,family,phase:s*.139+i*2,rate:.72+family*.12+i*.115,span:2.65+.32*family,until:0
 }))
}
export const movingX=(b,time)=>Math.sin(time*b.rate+b.phase)*b.span
export function approach(race,r){
 if(r.path||r.recovery||r.done)return
 const s=r.s%900
 return race.movers.find(b=>b.until<=race.time&&b.s>s&&b.s-s<32)
}
export function promptFor(race,r,b){
 const eta=(b.s-r.s%900)/Math.max(1,r.v)
 if(r.boost>eta)return 'Turbo • Quebre a barreira!'
 if(Math.abs(movingX(b,race.time+eta)-r.x)>1.75)return 'Barreira móvel • Faixa livre'
 return eta<.41?'Salte agora!':'Barreira • Salte ou use turbo'
}
// Cada corredor cruza o plano uma vez por volta. Quem rompe libera o grupo.
export function crossMover(race,r,prev){
 if(r.path||!race.movers.length)return
 for(const b of race.movers){
  if(prev%900>=b.s||r.s%900<b.s||b.until>race.time||Math.abs(movingX(b,race.time)-r.x)>1.55||r.h>.35)continue
  if(r.boost>0){
   b.until=race.time+3
   r.breaks++;r.energy=Math.min(100,r.energy+8)
   if(!r.id)race.emit('charge','Barreira rompida! +8 de fôlego')
   race.emit('break',null,{s:r.s,x:r.x})
  }else race.hit(r)
 }
}
