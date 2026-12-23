import {hazard,hotCrossings,hasEvents,hazardPass,hazardTarget,hazardJump,hazardLoss} from './hazards.mjs'
import {Trial} from './trial.mjs'
import {items,drawItem,activate,defend,stepSprings} from './items.mjs'
import {circuits,crossings,targets,tolerance} from './circuits.mjs'
import {gate,merge,split,windowTime,breeds,advance,lane} from './route.mjs'
export const L=900, end=3*L, clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),mod=s=>((s%L)+L)%L
const horizon=(d,v)=>Math.min(1,Math.max(0,d/Math.max(v,1)))
export const lanes=[-4,0,4]
export const names=['Lina','Dito','Nara','Zeca','Cacau','Sol','Bento','Lua']
export const colors=['#00d6cd','#ff4649','#894def','#ffc030','#7dd53d','#ff76ac','#2370ef','#ff782b']
export const pads=circuits[0].pads
export const baskets=circuits[0].baskets
export const obstacles=circuits[0].obstacles
export function fmt(t){let n=Math.floor(t*100);return [Math.floor(n/6000),Math.floor(n/100)%60,n%100].map((x,i)=>(i===2?'.':i?':':'')+String(x).padStart(2,'0')).join('')}
export class Race{
 constructor(curve=()=>0,emit=()=>{},mount=0,practice=false,course=circuits[0],solo=false,ghost=null,duel=null){
 this.course=course;this.springs=[];this.seed=1987
 this.practice=practice;this.curve=curve;this.emit=emit;this.time=0;this.laps=[];this.last=0;this.bombs=[];this.finishers=[]
 this.racers=names.map((name,id)=>({name,id,breed:id?id%3:mount,clean:true,cleanLaps:0,recovery:0,cleared:0,chain:0,buffer:0,path:0,shortcuts:0,surfs:0,decision:0,land:0,airTime:0,skidLock:0,routeHint:"",s:[0,3,3,6,6,9,9,12][id],x:[0,3.65,-3.65,1.9,-1.9,4.25,-4.25,0][id],v:0,dx:0,h:0,jump:0,boost:0,energy:50,item:0,armor:0,slip:0,shield:0,slow:0,drift:0,target:0,brain:0,off:false,cool:0,plan:0,air:0,rank:8-id}))
 this.p=this.racers[0]
 if(duel&&!solo&&!practice){
  if(!Number.isInteger(duel.mount)||!breeds[duel.mount]||!Number.isInteger(duel.bots)||duel.bots<0||duel.bots>6)throw RangeError('Duelo inválido')
  this.racers.length=2+duel.bots
  this.p2=this.racers[1];this.p2.breed=duel.mount
  this.p.x=-1.95;this.p2.x=1.95;this.p2.s=0
  this.p.name='J1';this.p2.name='J2'
  this.racers.forEach((r,i)=>r.rank=this.racers.length-i)
 }
 if(practice){this.racers.length=1;Object.assign(this.p,{x:3.8,s:438,v:18,rank:1})}
 if(solo){this.racers.length=1;this.p.rank=1;this.trial=new Trial(this.p,ghost)}
 this.boxes=solo||practice?[]:course.baskets.flatMap(s=>(s>=gate&&s<merge?[-4,-1]:lanes).map(x=>({s,x,cd:0})))
 }
 jump(r){if(!r.jump){r.jump=.68;r.air=.68;r.airTime=0;if(!r.id)this.emit('jump')}}
 hit(r){if(r.shield>0||r.h>.35||defend(this,r))return;r.clean=false;r.v*=1-breeds[r.breed].lost;r.shield=1.6;r.slow=.53;if(!r.id)this.emit('hit','Impacto!')}
 use(r,drop=false){
 if(!r.item)return
 if(r.item!==1)return activate(this,r)
 const x=r.x,s=r.s+(drop?-3:Math.max(17,r.v*1.19))
 this.bombs.push({x,s,t:1.2,from:r.s,owner:r.id,path:r.path,drop})
 r.item=0;if(!r.id)this.emit('throw',drop?'Fruta deixada atrás!':'Fruta lançada!')
 }
 boost(r,d=1.15,msg='Disparada!'){r.boost=Math.max(r.boost,d);if(!r.id)this.emit('boost',msg)}
 surf(r){
 if(r.air>.7&&r.jump)return
 r.air=1.02;r.jump=.87;r.surfs++
 this.boost(r,1.1,'Surfou a onda!')
 }
 crossing(r,i){
 const orchard=this.course.id==='pomar'
 if(orchard){
  if(r.jump&&r.airTime<=windowTime){
   r.chain++;r.cleared++;r.air=1.02;r.jump=.87
   r.energy=Math.min(100,r.energy+8)
   this.boost(r,1.44,'Rampa '+r.chain+'×  •  +8 de fôlego')
  }else{
   r.chain=0
   if(!r.id)this.emit('route','Salte no verde na próxima rampa')
  }
 }else if(Math.abs(r.x-targets[i])<=tolerance||r.h>.35){
  r.chain++;r.cleared++
  if(!r.id)this.emit('charge','Balsa '+(i+1)+'/3  •  Travessia!')
 }else{
  r.recovery=1.2;r.clean=false;r.chain=0;r.boost=0;r.v*=.5
  r.x=targets[i];r.dx=0;r.jump=r.h=0
  if(!r.id)this.emit('hit','Água! Voltando à balsa…')
 }
 if(i===2&&r.chain===3)r.shortcuts++
 }
 fork(r){
 const right=r.x>=split
 if(hasEvents(this.course)){
  r.path=right?1:0;r.chain=0
  if(!r.id)this.emit('route',right?this.course.tip:'Rota segura')
  return
 }
 if(this.course.rain){
  r.path=right?1:0
  r.chain=0
  if(!right){if(!r.id)this.emit('route','Rota segura');return}
  if(this.course.id==='queda'){
   if(r.jump&&r.airTime<=windowTime&&r.air<=.7){
    r.air=1.12;r.jump=1;r.shortcuts++
    this.boost(r,1.35,'Coluna de vento!')
   }else{
    r.path=2;r.clean=false
    if(!r.id)this.emit('route','Areia • Salte no verde!')
   }
  }else if(!r.id)this.emit('route',this.course.id==='vila'?'Calha • Centralize na saída':'Raízes • Salte ou desvie!')
  return
 }
 if(this.course.id!=='feira'){
  r.path=right?1:0;r.chain=0
  if(right)this.crossing(r,0)
  else if(!r.id)this.emit('route',this.course.id==='pomar'?'Pomar • Colha uma fruta':'Cais • Caminho seguro')
  return
 }
 const perfect=r.jump>0&&r.airTime<=windowTime&&r.air<=.7
 r.path=right?(perfect?1:2):0
 if(right){
 if(!r.id)this.emit('pop',null,{s:r.s,x:3.7,path:0})
 if(perfect){this.surf(r);r.shortcuts++;r.routeHint='Toldos • Salto perfeito!'}
 else if(r.jump){r.routeHint='Cedo demais • Rua de baixo'}
 else {this.hit(r);r.routeHint='Faltou saltar • Rua de baixo'}
 }else r.routeHint='Ponte • Caminho seguro'
 if(!r.id)this.emit('route',r.routeHint)
 }
 ai(r,dt){
 r.brain-=dt;r.cool-=dt
 if(r.brain<=0){
 r.brain=.2+r.id*.014
 let a=mod(r.s),n=r.id
 r.target=3.8*Math.sin(r.s*.024+n*2.8)
 const pad=this.course.pads.find(([s])=>s>a&&s-a<29)
 if(pad&&Math.sin(n*27+pad[0]+this.laps.length)>.12)r.target=pad[1]
 const ahead=this.racers.find(q=>!q.done&&q!==r&&q.s>r.s&&q.s-r.s<4&&Math.abs(r.x-q.x)<1.6)
 if(ahead&&ahead.path===r.path)r.target=clamp(ahead.x+(r.x>ahead.x?2:-2),-4.8,4.8)
 if(this.course.obstacles.some(([s,x,path=0])=>path===r.path&&s-a>1&&s-a<10&&Math.abs(x-r.x)<1.9)&&Math.cos(n+r.s)>.03)this.jump(r)
 if(a>=449&&a<gate){
 r.decision=(n+Math.floor(r.s/L))%3
 r.target=r.decision?3.75:-3.5
 }
 if(r.path)r.target=a<575?2.3:4
 else if(a>=gate&&a<merge)r.target=a<548?-1.65:-3.1
 if(this.course.id==='vila'&&r.path)r.target=3.5
 if(this.course.id==='mangue'&&r.path)r.target=a<514?5.1:a<556?2.3:5.2
 if(hasEvents(this.course)&&r.path){
  const i=hotCrossings.findIndex(d=>d>a)
  if(i>=0){const h=hazard(this.course.id,i,this.time+(horizon(hotCrossings[i]-a,r.v)));r.target=hazardTarget(h)}
 }
 if(this.course.id==='porto'&&r.path){
  const next=crossings.findIndex(d=>d>a)
  if(next>0)r.target=targets[next]+Math.sin(n*3+a*.04)*(n>4?1.95:.6)
 }
 if(r.item&&r.cool<=0&&Math.sin(r.s*.08+n)>.15){this.use(r);r.cool=6}
 if(r.energy>=35&&r.boost<=0&&r.v>17&&Math.cos(r.s*.08+n)>.6){r.energy-=35;this.boost(r)}
 }
 let d=mod(r.s),next=this.course.id==='pomar'&&r.path?crossings.find(x=>x>d):gate
 if(hasEvents(this.course)&&r.path){
  const i=hotCrossings.findIndex(pos=>pos>d)
  if(i>=0){const eta=(hotCrossings[i]-d)/Math.max(r.v*1.15,1),h=hazard(this.course.id,i,this.time+eta);if(eta<.16&&eta>0&&hazardJump(h))this.jump(r)}
 }
 let left=next-d
 if(r.decision&&left>0&&left<r.v*(r.decision===1?.145:r.id%2?.29:.18)&&!r.jump)this.jump(r)
 return {gas:true,steer:clamp((r.target-r.x)*.55,-1,1)}
 }
 // A pontuação da copa depende também da ordem de chegada dos retardatários.
 settle(){
  if(!this.p.done||this.practice)return
  const emit=this.emit,time=this.time
  this.emit=()=>{};this.settling=true
  for(let i=0;i<60*240&&this.finishers.length<this.racers.length;i++)this.tick(1/60)
  this.settling=false;this.emit=emit;this.time=time
 }
 tick(dt,key={},second={}){
 if(this.p.done&&(!this.p2||this.p2.done)&&!this.settling)return
 this.time+=dt
 for(let b of this.boxes)b.cd=Math.max(0,b.cd-dt)
 for(let r of this.racers){
 if(r.done)continue
 if(r.recovery>0){r.recovery=Math.max(0,r.recovery-dt);if(!r.recovery)r.shield=1.5;continue}
 const human=r===this.p||r===this.p2
 let k=r===this.p?key:r===this.p2?second:this.ai(r,dt)
 const wasAir=r.jump>0,stats=breeds[r.breed]
 for(let prop of ['jump','boost','armor','slip','shield','slow','land','skidLock'])r[prop]=Math.max(0,r[prop]-dt)
 if(wasAir&&!r.jump){r.land=.2;if(!r.id&&r.v>8)this.emit('land')}
 if(r.jump)r.airTime+=dt
 if(k.jump)r.buffer=.10
 if(r.buffer>0&&!r.jump){this.jump(r);r.buffer=0}
 r.buffer=Math.max(0,r.buffer-dt)
 if(k.item)this.use(r,k.drop)
 if(k.boost&&r.energy>=35&&!r.boost){r.energy-=35;this.boost(r)}
 r.h=r.jump?Math.sin(Math.PI*r.jump/r.air)*(r.air>.7?2.85:1.62)*(stats.height||1):0
 let steer=k.steer||0,turn=this.curve(r.s)
 if(k.drift&&Math.abs(steer)>.2&&r.v>10&&!r.jump&&!r.skidLock)r.drift+=dt
 else {if(r.drift>.55){r.energy+=15;r.skidLock=.4;if(!r.id)this.emit('charge','Curva perfeita  +15')}r.drift=0}
 r.energy=clamp(r.energy+dt*(r.boost?0:4),0,100)
 let side=steer*stats.turn*(r.drift?10.8:8.6)*Math.min(1,r.v/6)-turn*(r.v/20)**2*(human?2.5:.85)
 const chute=this.course.id==='vila'&&r.path
 if(chute)side*=.54
 if(this.practice&&!steer&&r.s<gate)side=clamp((3.5-r.x)*2,-2,2)
 r.dx+=(side-r.dx)*Math.min(1,dt*(r.slip?1.6:r.jump?3:9))
 r.x+=r.dx*dt
 const [lo,hi]=lane(r.path,mod(r.s))
 if(r.x>hi||r.x<lo){r.x=clamp(r.x,lo,hi);r.dx=-r.dx*.2}
 r.off=Math.abs(r.x)>5.4&&!r.jump&&(mod(r.s)<459||mod(r.s)>=merge)
 if(r.off)r.clean=false
 let speed=stats.speed*(!human?20.05-r.id*.24+.4*Math.sin(r.id+r.s*.033):20)
 let goal=k.brake?0:k.gas?speed*(r.boost?1.28:chute?1.16:1)*(r.off?.66:1)*(r.slow?.67:1):0
 r.v+=clamp(goal-r.v,-dt*(k.brake?25:k.gas?14:9),dt*stats.accel*(r.boost?21:8))
 const prev=r.s
 const forward=advance(mod(prev),r.path,this.course.id)*r.v*(1+r.x*turn*.005)
 r.s+=dt*forward
 let s=mod(r.s)
 if(mod(prev)<gate&&s>=gate&&s<merge){this.fork(r);r.x=clamp(r.x,...lane(r.path,s))}
 if(r.path&&hasEvents(this.course))for(const [i,d] of hotCrossings.entries()){
  if(mod(prev)<d&&s>=d){
   const h=hazard(this.course.id,i,this.time)
   const ok=hazardPass(h,r)
   if(ok){r.chain++;r.cleared++;r.energy=Math.min(100,r.energy+8);this.boost(r,.65,'Travessia limpa! +8 de fôlego');if(r.chain===3)r.shortcuts++}
   else if(!defend(this,r)){r.chain=0;r.clean=false;r.v*=['float','platform','roof'].includes(h.kind)?.60:.75;r.slow=.65;r.slip=['bellows','wind'].includes(h.kind)?.5:0;if(h.kind==='wind')r.dx=-h.side*6;if(['platform','ferry','roof'].includes(h.kind))r.recovery=.6;if(!r.id)this.emit('hit',hazardLoss(h))}
  }
 }
 if(r.path&&!this.course.cup&&!this.course.rain&&this.course.id!=='feira')for(let i=1;i<crossings.length;i++){
  if(mod(prev)<crossings[i]&&s>=crossings[i])this.crossing(r,i)
 }
 if(mod(prev)<merge&&s>=merge){
  if(r.path&&this.course.id==='vila'){
   if(Math.abs(r.x-3.65)>1.5){
    r.slip=1.2;r.dx=r.x<3.65?-9:9;r.clean=false
    if(!r.id)this.emit('route','Escorregou na saída!')
   }else{r.shortcuts++;this.boost(r,.75,'Saída perfeita!')}
  }
  r.path=0
 }
 if(this.practice&&s>=merge){r.done=this.time;this.finishers.push(r)}
 if(!r.path)for(let [d,x] of this.course.pads)if(s>=d&&s<d+4&&Math.abs(x-r.x)<1.65&&r.h<.6&&r.pad!==d+Math.floor(r.s/L)*L){r.pad=d+Math.floor(r.s/L)*L;this.boost(r,1.28,'Faixa turbo!')}
 for(let b of this.boxes)if(!r.path&&!b.cd&&!r.item&&Math.abs(b.s-s)<1&&Math.abs(b.x-r.x)<1.5&&r.h<1.9){
  this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0
  r.item=drawItem(r.rank,this.seed%100);b.cd=3
  if(!r.id)this.emit('pick',items[r.item]+'!')
 }
 if(this.trial&&mod(prev)<226&&s>=226)this.bombs.push({from:r.s+24,s:r.s+24,x:0,t:1.2,drop:false,path:0})
 if(r.path&&this.course.id==='mangue')for(const [d,x,path] of this.course.obstacles){
  if(path===1&&mod(prev)<d+1&&s>=d+1&&!r.slow){r.cleared++;r.chain++;if(r.chain===3)this.boost(r,.85,'Três raízes!')}
 }
 for(let [d,x,path=0] of this.course.obstacles)if(path===r.path&&Math.abs(d-s)<1&&Math.abs(x-r.x)<1.38)this.hit(r)
 if(Math.floor(prev/L)!==Math.floor(r.s/L)){
 let t=this.time-(r.s-Math.floor(r.s/L)*L)/(forward||1)
 if(this.trial)this.trial.step(this,t-this.last)
 if(r.clean)r.cleanLaps++
 r.clean=true
 if(!r.id){this.laps.push(t-this.last);this.last=t;if(r.s<end)this.emit('lap',this.laps.length===2?'Última volta!':'Volta 2 de 3')}
 if(r.s>=end){r.done=t;this.finishers.push(r)}
 }else if(this.trial)this.trial.step(this)
 }
 stepSprings(this,dt)
 for(let i=0;i<this.racers.length;i++){
 let a=this.racers[i];if(a.done||a.recovery)continue
 for(let b of this.racers.slice(i+1)){
 if(b.done||b.recovery||b.path!==a.path||Math.abs(a.s-b.s)>1.65||Math.abs(a.h-b.h)>.8)continue
 let space=a.x-b.x,push=(1.35-Math.abs(space))*.42
 if(push>0){push*=Math.sign(space)||1;a.x=clamp(a.x+push,...lane(a.path,mod(a.s)));b.x=clamp(b.x-push,...lane(b.path,mod(b.s)))}
 }}
 for(let bomb of this.bombs){
 bomb.t-=dt
 if(bomb.t>0)continue
 if(Math.abs(bomb.s-this.p.s)<42||this.p2&&Math.abs(bomb.s-this.p2.s)<42)this.emit('pop',null,bomb)
 for(let r of this.racers){
 if(r.done||r.recovery||(bomb.path||0)!==r.path||Math.hypot(bomb.s-r.s,bomb.x-r.x)>5)continue
 if(r.jump&&r.airTime<=windowTime)this.surf(r)
 else if(!r.jump)this.hit(r)
 }}
 this.bombs=this.bombs.filter(b=>b.t>0)
 this.finishers.sort((a,b)=>a.done-b.done)
 this.order=[...this.finishers,...this.racers.filter(r=>!r.done).sort((a,b)=>b.s-a.s||a.id-b.id)]
 this.order.forEach((r,i)=>r.rank=i+1)
 }
}
