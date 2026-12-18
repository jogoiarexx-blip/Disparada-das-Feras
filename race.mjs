import {gate,merge,split,windowTime,breeds,advance,lane} from './route.mjs'
export const L=900, end=3*L, clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),mod=s=>((s%L)+L)%L
export const lanes=[-4,0,4]
export const names=['Lina','Dito','Nara','Zeca','Cacau','Sol','Bento','Lua']
export const colors=['#00d6cd','#ff4649','#894def','#ffc030','#7dd53d','#ff76ac','#2370ef','#ff782b']
export const pads=[[64,-3],[166,3],[237,-3],[325,2.8],[409,-3.4],[496,-3],[585,-2.5],[676,3],[751,-3],[834,2.8]]
export const baskets=[112,290,450,628,785]
export const obstacles=[[143,0],[201,3],[265,-3],[375,0],[428,3],[558,4.7,1],[532,-4.8],[653,0],[718,3],[814,-3],[865,0]]
export function fmt(t){let n=Math.floor(t*100);return [Math.floor(n/6000),Math.floor(n/100)%60,n%100].map((x,i)=>(i===2?'.':i?':':'')+String(x).padStart(2,'0')).join('')}
export class Race{
 constructor(curve=()=>0,emit=()=>{},mount=0,practice=false){
 this.practice=practice;this.curve=curve;this.emit=emit;this.time=0;this.laps=[];this.last=0;this.bombs=[];this.finishers=[]
 this.racers=names.map((name,id)=>({name,id,breed:id?id%3:mount,path:0,shortcuts:0,surfs:0,decision:0,land:0,airTime:0,skidLock:0,routeHint:"",s:id?2.8*Math.floor((id+1)/2):0,x:id===0?0:(id%2?1:-1)*(id===7?0:2.5),v:0,dx:0,h:0,jump:0,boost:0,energy:50,item:0,shield:0,slow:0,drift:0,target:0,brain:0,off:false,cool:0,plan:0,air:0,rank:8-id}))
 this.p=this.racers[0]
 if(practice){this.racers.length=1;Object.assign(this.p,{x:3.8,s:438,v:18,rank:1})}
 this.boxes=baskets.flatMap(s=>lanes.map(x=>({s,x,cd:0})))
 }
 jump(r){if(!r.jump){r.jump=.68;r.air=.68;r.airTime=0;if(!r.id)this.emit('jump')}}
 hit(r){if(r.shield>0||r.h>.35)return;r.v*=1-breeds[r.breed].lost;r.shield=1.6;r.slow=.53;if(!r.id)this.emit('hit','Impacto!')}
 use(r,drop=false){
 if(!r.item)return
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
 fork(r){
 const right=r.x>=split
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
 const pad=pads.find(([s])=>s>a&&s-a<29)
 if(pad&&Math.sin(n*27+pad[0]+this.laps.length)>.12)r.target=pad[1]
 const ahead=this.racers.find(q=>q!==r&&q.s>r.s&&q.s-r.s<4&&Math.abs(r.x-q.x)<1.6)
 if(ahead&&ahead.path===r.path)r.target=clamp(ahead.x+(r.x>ahead.x?2:-2),-4.8,4.8)
 if(obstacles.some(([s,x,path=0])=>path===r.path&&s-a>1&&s-a<10&&Math.abs(x-r.x)<1.9)&&Math.cos(n+r.s)>.03)this.jump(r)
 if(a>=449&&a<gate){
 r.decision=(n+Math.floor(r.s/L))%3
 r.target=r.decision?3.75:-3.5
 }
 if(r.path)r.target=a<575?2.3:4
 else if(a>=gate&&a<merge)r.target=a<548?-1.65:-3.1
 if(r.item&&r.cool<=0&&Math.sin(r.s*.08+n)>.15){this.use(r);r.cool=6}
 if(r.energy>=35&&r.boost<=0&&r.v>17&&Math.cos(r.s*.08+n)>.6){r.energy-=35;this.boost(r)}
 }
 let left=gate-mod(r.s)
 if(r.decision&&left>0&&left<r.v*(r.decision===1?.145:r.id%2?.29:.18)&&!r.jump)this.jump(r)
 return {gas:true,steer:clamp((r.target-r.x)*.55,-1,1)}
 }
 tick(dt,key={}){
 if(this.p.done)return
 this.time+=dt
 for(let b of this.boxes)b.cd=Math.max(0,b.cd-dt)
 for(let r of this.racers){
 if(r.done)continue
 let k=r.id?this.ai(r,dt):key
 const wasAir=r.jump>0,stats=breeds[r.breed]
 for(let prop of ['jump','boost','shield','slow','land','skidLock'])r[prop]=Math.max(0,r[prop]-dt)
 if(wasAir&&!r.jump){r.land=.2;if(!r.id&&r.v>8)this.emit('land')}
 if(r.jump)r.airTime+=dt
 if(k.jump)this.jump(r)
 if(k.item)this.use(r,k.drop)
 if(k.boost&&r.energy>=35&&!r.boost){r.energy-=35;this.boost(r)}
 r.h=r.jump?Math.sin(Math.PI*r.jump/r.air)*(r.air>.7?2.85:1.62):0
 let steer=k.steer||0,turn=this.curve(r.s)
 if(k.drift&&Math.abs(steer)>.2&&r.v>10&&!r.jump&&!r.skidLock)r.drift+=dt
 else {if(r.drift>.55){r.energy+=15;r.skidLock=.4;if(!r.id)this.emit('charge','Curva perfeita  +15')}r.drift=0}
 r.energy=clamp(r.energy+dt*(r.boost?0:4),0,100)
 let side=steer*stats.turn*(r.drift?10.8:8.6)*Math.min(1,r.v/6)-turn*(r.v/20)**2*(r.id?.85:2.5)
 if(this.practice&&!steer&&r.s<gate)side=clamp((3.5-r.x)*2,-2,2)
 r.dx+=(side-r.dx)*Math.min(1,dt*(r.jump?3:9))
 r.x+=r.dx*dt
 const [lo,hi]=lane(r.path,mod(r.s))
 if(r.x>hi||r.x<lo){r.x=clamp(r.x,lo,hi);r.dx=-r.dx*.2}
 r.off=Math.abs(r.x)>5.4&&!r.jump&&(mod(r.s)<459||mod(r.s)>=merge)
 let speed=stats.speed*(r.id?20.05-r.id*.24+.4*Math.sin(r.id+r.s*.033):20)
 let goal=k.brake?0:k.gas?speed*(r.boost?1.28:1)*(r.off?.66:1)*(r.slow?.67:1):0
 r.v+=clamp(goal-r.v,-dt*(k.brake?25:k.gas?14:9),dt*stats.accel*(r.boost?21:8))
 const prev=r.s
 const forward=advance(mod(prev),r.path)*r.v*(1+r.x*turn*.005)
 r.s+=dt*forward
 let s=mod(r.s)
 if(mod(prev)<gate&&s>=gate&&s<merge){this.fork(r);r.x=clamp(r.x,...lane(r.path,s))}
 if(mod(prev)<merge&&s>=merge)r.path=0
 if(this.practice&&s>=merge){r.done=this.time;this.finishers.push(r)}
 if(!r.path)for(let [d,x] of pads)if(s>=d&&s<d+4&&Math.abs(x-r.x)<1.65&&r.h<.6&&r.pad!==d+Math.floor(r.s/L)*L){r.pad=d+Math.floor(r.s/L)*L;this.boost(r,1.28,'Faixa turbo!')}
 for(let b of this.boxes)if(!r.path&&!b.cd&&!r.item&&Math.abs(b.s-s)<1&&Math.abs(b.x-r.x)<1.5&&r.h<1.9){r.item=1;b.cd=2.6;if(!r.id)this.emit('pick','Fruta-pavio pronta!')}
 for(let [d,x,path=0] of obstacles)if(path===r.path&&Math.abs(d-s)<1&&Math.abs(x-r.x)<1.38)this.hit(r)
 if(Math.floor(prev/L)!==Math.floor(r.s/L)){
 let t=this.time-(r.s-Math.floor(r.s/L)*L)/(forward||1)
 if(!r.id){this.laps.push(t-this.last);this.last=t;if(r.s<end)this.emit('lap',this.laps.length===2?'Última volta!':'Volta 2 de 3')}
 if(r.s>=end){r.done=t;this.finishers.push(r)}
 }
 }
 for(let i=0;i<this.racers.length;i++){
 let a=this.racers[i];if(a.done)continue
 for(let b of this.racers.slice(i+1)){
 if(b.done||b.path!==a.path||Math.abs(a.s-b.s)>1.65||Math.abs(a.h-b.h)>.8)continue
 let space=a.x-b.x,push=(1.35-Math.abs(space))*.42
 if(push>0){push*=Math.sign(space)||1;a.x=clamp(a.x+push,...lane(a.path,mod(a.s)));b.x=clamp(b.x-push,...lane(b.path,mod(b.s)))}
 }}
 for(let bomb of this.bombs){
 bomb.t-=dt
 if(bomb.t>0)continue
 if(Math.abs(bomb.s-this.p.s)<42)this.emit('pop',null,bomb)
 for(let r of this.racers){
 if(r.done||(bomb.path||0)!==r.path||Math.hypot(bomb.s-r.s,bomb.x-r.x)>5)continue
 if(r.jump&&r.airTime<=windowTime)this.surf(r)
 else if(!r.jump)this.hit(r)
 }}
 this.bombs=this.bombs.filter(b=>b.t>0)
 this.finishers.sort((a,b)=>a.done-b.done)
 this.order=[...this.finishers,...this.racers.filter(r=>!r.done).sort((a,b)=>b.s-a.s||a.id-b.id)]
 this.order.forEach((r,i)=>r.rank=i+1)
 }
}
