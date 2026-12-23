import {movingX} from './events.mjs'
import {gate,merge,breeds} from './route.mjs'
export const modes=[
 {name:'Passeio',reaction:.55,surf:.10,pace:.91,attempt:.19},
 {name:'Festival',reaction:.32,surf:.40,pace:.97,attempt:.55},
 {name:'Lenda',reaction:.18,surf:.75,pace:1,attempt:.86}
]
export const difficulty=v=>Number.isInteger(v)&&modes[v]?v:1
// Aleatoriedade local reproduzível, sem consumir o gerador de itens.
function roll(r,salt){
 const n=Math.sin(17.13*r.id+32.1*Math.floor(r.s/900)+salt*1.61)*43758.54
 return n-Math.floor(n)
}
export function plan(race,r,mode){
 const s=r.s%900,style=r.id%3,turn=Math.abs(race.curve(r.s+12))
 const nearby=race.racers.filter(q=>!q.done&&!q.recovery&&q!==r&&q.path===r.path&&Math.abs(q.s-r.s)<11)
 const ahead=nearby.find(q=>q.s>r.s&&Math.abs(q.x-r.x)<1.65)
 const behind=nearby.some(q=>q.s<r.s&&Math.abs(q.x-r.x)<2)
 const inside=s>=gate&&s<merge
 // Defensores priorizam cestos, exploradores buscam atalhos, velocistas miram turbos.
 const pad=race.course.pads.find(([d])=>d>s&&d-s<29)
 const box=!r.item&&race.boxes.filter(b=>!b.cd&&b.s>s&&b.s-s<25).sort((a,b)=>Math.abs(a.x-r.x)-Math.abs(b.x-r.x))[0]
 r.target=2.85*Math.sin(r.s*.024+r.id*2.8)
 if(pad&&(style===2||roll(r,pad[0])>.49))r.target=pad[1]
 if(box&&(!pad||style===0))r.target=box.x
 if(ahead&&!inside&&ahead.s-r.s<6){
  const open=x=>Math.abs(x)<=5&&!nearby.some(q=>Math.abs(q.x-x)<1.4)
  const side=[ahead.x-2.25,ahead.x+2.25].filter(open).sort((a,b)=>Math.abs(a-r.x)-Math.abs(b-r.x))
  if(side.length)r.target=side[0]
 }
 if(s>=440&&s<gate){
  const blocked=nearby.some(q=>q.s>=r.s&&q.x>1&&q.x<5.5&&q.v<r.v-1)
  const reach=(gate-s)/Math.max(1,r.v)*6.4*breeds[r.breed].turn
  if(r.forkLap!==Math.floor(r.s/900)){
   r.forkLap=Math.floor(r.s/900)
   const chance=mode.attempt+(style===1?.16:style===0?-.15:0)+(r.energy>=35?.04:-.05)
   r.decision=Number(roll(r,gate)<chance&&r.v>=13&&r.x+reach>=2)
  }
  if(gate-s>18&&(blocked||r.x+reach<1.2))r.decision=0
  r.target=r.decision?3.75:-3.3
 }
 const mover=race.movers.find(b=>b.until<=race.time&&b.s>s&&b.s-s<27)
 const eta=mover?(mover.s-s)/Math.max(1,r.v):Infinity
 const danger=mover&&Math.abs(movingX(mover,race.time+eta)-r.x)<2
 if(danger&&!r.boost&&eta>.38&&style!==2){
  r.target=movingX(mover,race.time+eta)<0?3.3:-3.3
 }
 const threat=race.course.obstacles.some(([d,x,path=0])=>path===r.path&&d-s>0&&d-s<16&&Math.abs(x-r.x)<1.95)
 const bomb=race.bombs.find(b=>b.path===r.path&&b.t>0&&Math.hypot(r.s+r.v*b.t-b.s,r.x-b.x)<5)
 if(bomb&&r.notice!==bomb){
  r.notice=bomb;r.surfPlan=roll(r,bomb.s+13)<mode.surf
 }
 if(!bomb)r.notice=null
 if(r.item&&r.cool<=0){
  const use=[false,behind||!!ahead||style===1,!!(threat||danger||bomb||inside),r.energy<=60,behind,!!ahead][r.item]
  if(use){race.use(r,!!(r.item===1&&behind));r.cool=2}
 }
 const clear=turn<.65&&!(s>430&&s<gate)&&!inside
 const exit=r.lastTurn>.68&&turn<.48
 const spend=style===2||r.energy>=65||exit||roll(r,Math.floor(s/50))>.62
 if(r.energy>=35&&!r.boost&&r.v>16&&((clear&&spend&&!threat)||(danger&&eta<.91&&style===2))){
  r.energy-=35;race.boost(r)
 }
 r.lastTurn=turn
 r.pace=mode.pace-(r.id%4)*.007-(turn>.82?(mode===modes[0]?.095:mode===modes[1]?.045:.015):0)
}
export function react(race,r,mode){
 const s=r.s%900
 if(r.jump)return
 if(r.notice&&r.surfPlan&&r.notice.t>0&&r.notice.t<=.155&&r.notice.path===r.path&&Math.hypot(r.s+r.v*r.notice.t-r.notice.s,r.x-r.notice.x)<5)return race.jump(r)
 for(const b of race.movers){
  const eta=(b.s-s)/Math.max(1,r.v)
  if(eta>0&&eta<.32&&b.until<=race.time&&r.boost<=eta&&Math.abs(movingX(b,race.time+eta)-r.x)<1.78&&roll(r,b.s)<.48+mode.surf*.63)return race.jump(r)
 }
 for(const [d,x,path=0] of race.course.obstacles){
  if(path===r.path&&d>s&&d-s<r.v*.32&&Math.abs(x-r.x)<1.85&&roll(r,d)<.33+mode.surf*.78)return race.jump(r)
 }
}
