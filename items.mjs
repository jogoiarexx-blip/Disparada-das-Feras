import {lane} from './route.mjs'
export const items=['','Fruta-pavio','Casca de jatobá','Mel de vento','Cipó de mola','Rajada de penas']
export function drawItem(rank,roll){
 const limits=rank<=2?[35,65,75,95]:rank<=5?[35,55,75,85]:[25,40,75,85]
 const i=limits.findIndex(n=>roll<n)
 return i===-1?5:i+1
}
export function defend(race,r){
 if(!r.armor)return false
 r.armor=0;r.shield=1.5
 if(!r.id)race.emit('charge','Casca • Impacto bloqueado!')
 return true
}
export function activate(race,r){
 const item=r.item
 r.item=0
 if(item===2)r.armor=5
 if(item===3)r.energy=Math.min(100,r.energy+40)
 if(item===4)race.springs.push({s:r.s-2,x:r.x,path:r.path,life:5})
 if(item===5){
  for(const q of race.racers){
   const d=q.s-r.s
   if(q.done||q.recovery||q.path!==r.path||d<=0||d>8||Math.abs(q.x-r.x)>1+d*.48||q.shield||defend(race,q))continue
   const [lo,hi]=lane(q.path,q.s%900)
   q.x=Math.max(lo,Math.min(hi,q.x+(q.x>=r.x?1.5:-1.5)))
   if(!q.id)race.emit('hit','Rajada lateral!')
  }
 }
 if(!r.id)race.emit('charge',['','','Casca • 5 s de proteção','Mel • +40 de fôlego','Cipó armado!','Rajada!'][item])
}
export function stepSprings(race,dt){
 for(const c of race.springs){
  c.life-=dt
  if(c.life<=0)continue
  for(const r of race.racers){
   if(r.done||r.recovery||r.jump||r.path!==c.path||Math.abs(r.s-c.s)>.85||Math.abs(r.x-c.x)>1.25)continue
   c.life=0
   if(!r.shield&&!defend(race,r)){
    race.jump(r);r.air=r.jump=.90
    if(!r.id)race.emit('route','Cipó • Salto forçado!')
   }
   break
  }
 }
 if(race.springs.length)race.springs=race.springs.filter(c=>c.life>0)
}
