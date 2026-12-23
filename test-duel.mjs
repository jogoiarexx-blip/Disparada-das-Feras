import assert from 'node:assert/strict'
import {Race,end} from './race.mjs'
import {circuits} from './circuits.mjs'
import {layout} from './scene.js'
import {Controls,duelStatus} from './duel.mjs'
const step=1/60
function make(i,bots=6){
 const c=circuits[i]
 return new Race(layout(c).curve,()=>{},i%9,false,c,false,null,{mount:(i+1)%9,bots})
}
assert.throws(()=>make(0,7),RangeError)
let r=make(0,0)
const device=new Controls()
device.key('KeyW',true);device.key('ArrowRight',true);device.key('Enter',true)
function update(){r.tick(step,device.read(0,r.p,step,0),device.read(1,r.p2,step,0))}
update();assert(r.p.v>0&&r.p2.v===0&&r.p2.jump>0&&!r.p.jump)
device.key('ArrowUp',true);device.key('KeyQ',true);update();assert(r.p.boost&&!r.p2.boost&&r.p2.v>0)
r.p.item=r.p2.item=1;device.key('KeyE',true);device.key('Period',true);update()
device.key('Period',false);update()
assert.equal(r.bombs[0].owner,1);assert(!r.bombs[0].drop)
for(let i=0;i<24;i++)update()
device.key('KeyE',false);update()
assert.equal(r.bombs[1].owner,0);assert(r.bombs[1].drop)
const pad=(index,buttons)=>({index,buttons:Array.from({length:16},(_,i)=>({pressed:buttons.includes(i)})),axes:[0]})
const input=new Controls()
input.poll([pad(0,[7])]);assert(input.read(1,r.p2,step,0).gas);assert(!input.read(0,r.p,step,0).gas)
input.poll([pad(0,[7]),pad(2,[0])]);assert(input.read(0,r.p,step,0).jump)
assert(input.poll([pad(2,[])]).lost);assert(!input.read(1,r.p2,step,0).gas)
input.poll([pad(2,[]),pad(3,[7])]);assert(input.read(1,r.p2,step,0).gas)
assert(input.poll([pad(2,[9]),pad(3,[])]).pause);input.reset();assert(!input.poll([pad(2,[9]),pad(3,[])]).pause)
r=make(0,0)
Object.assign(r.p,{s:end-.1,v:20});Object.assign(r.p2,{s:end-5,v:20})
r.tick(step,{gas:true},{gas:true});assert(r.p.done&&!duelStatus(r).complete)
for(let i=0;i<60;i++)r.tick(step,{},{gas:true})
assert(duelStatus(r).complete&&duelStatus(r).winner===r.p)
const t=r.time;r.tick(step);assert.equal(r.time,t)
r=make(0,0)
Object.assign(r.p,{s:end-.25,v:20});Object.assign(r.p2,{s:end-.1,v:20})
r.tick(step,{gas:true},{gas:true});assert.equal(duelStatus(r).winner.id,1)
for(let i=0;i<12;i++){
 r=make(i,i%7)
 const racers=[r.p,r.p2]
 const ai=r.ai.bind(r)
 r.ai=(racer,dt)=>{assert(racer.id>=2);return ai(racer,dt)}
 for(let j=0;j<60*360&&!duelStatus(r).complete;j++){
  const inputs=racers.map((p,k)=>({gas:true,steer:Math.max(-1,Math.min(1,((k?-.95:-3.7)-p.x)*.8)),jump:j%91===0,item:!!p.item,boost:p.energy>45}))
  r.tick(step,...inputs)
 }
 assert(duelStatus(r).complete,r.course.name)
 assert(r.p.done>0&&r.p2.done>0)
 assert.equal(new Set(r.order.map(q=>q.id)).size,r.racers.length)
}
console.log('CP11 • 12 duelos completos, 0–6 bots, chegada em ordem inversa, comandos, itens, pausa e reconexão simulada OK.')
