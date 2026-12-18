import assert from 'node:assert/strict'
import {Race,end,L,pads,obstacles} from './race.mjs'
import {curve} from './scene.js'
let step=1/60
let r=new Race(curve)
for(let i=0;i<360;i++)r.tick(step,{brake:true})
assert.equal(r.p.s,0);assert.equal(r.laps.length,0)
const energy=r.p.energy; r.tick(step,{gas:true,jump:true,boost:true});assert.ok(r.p.boost>0&&r.p.jump>0&&Math.abs(energy-r.p.energy-35)<.001)
r.p.item=1;r.tick(step,{item:true});assert.equal(r.bombs.length,1)
r=new Race();r.p.s=55;r.p.v=20;r.bombs=[{s:55,x:0,t:.01}];r.tick(step,{gas:true,jump:true});assert.ok(r.p.boost>0)
r=new Race();r.p.s=55;r.p.v=20;r.bombs=[{s:55,x:0,t:.01}];r.tick(step,{gas:true});assert.ok(r.p.slow>0)
let wins=0
for(let j=0;j<20;j++){
 let race=new Race(curve),p=race.p
 for(let i=0;i<15000&&!p.done;i++){
 let s=p.s%L
 let pad=pads.find(([d])=>d-s>0&&d-s<16+j)
 let target=pad?pad[1]:Math.sin(i/95)*1.5
 let steer=Math.max(-1,Math.min(1,(target-p.x)*.7))
 let jump=obstacles.some(([d,x])=>d-s>4&&d-s<7&&Math.abs(x-p.x)<2)||race.bombs.some(b=>b.t<.15&&Math.abs(p.s-b.s)<6)
 race.tick(step,{gas:true,steer,jump,boost:p.v>=19,item:j%2===0})
 }
 assert.ok(p.done&&p.s>=end)
 assert.equal(race.laps.length,3)
 assert.ok(Math.abs(race.laps.reduce((a,b)=>a+b,0)-p.done)<.0001)
 assert.equal(new Set(race.order.map(r=>r.rank)).size,8)
 assert.ok(race.racers.every(r=>Number.isFinite(r.s)&&Math.abs(r.x)<=6.56))
 if(p.rank===1)wins++
}
console.log('20 corridas concluídas, '+wins+' vitórias. Saltos, impacto, turbo, classificação e voltas OK.')
assert.ok(wins>0)

// CP02. Timing and route isolation for every playable animal.
for(let breed=0;breed<3;breed++){
 for(const plan of ['bridge','roof','miss','early']){
  const training=new Race(curve,()=>{},breed,true),player=training.p
  let decided=false
  for(let i=0;i<1800&&!player.done;i++){
   const d=490-player.s
   const jump=(plan==='roof'&&d>0&&d/player.v<.15)||(plan==='early'&&d>0&&d/player.v<.42)
   const steer=plan==='bridge'?Math.max(-1,Math.min(1,(-2.5-player.x)*.7)):0
   training.tick(step,{gas:true,jump,steer})
   if(player.s>=490&&!decided){
    decided=true
    assert.equal(player.path,plan==='bridge'?0:plan==='roof'?1:2,plan)
    assert.equal(player.shortcuts,plan==='roof'?1:0)
    assert.equal(!!player.slow,plan==='miss')
   }
  }
  assert.ok(decided&&player.done&&player.path===0&&training.laps.length===0)
 }
}
const isolated=new Race()
isolated.p.path=1;isolated.p.s=533;isolated.p.x=3.1
isolated.bombs=[{s:533,x:3.1,path:2,t:.01}]
isolated.tick(step);assert.equal(isolated.p.slow,0)
isolated.p.item=1;isolated.tick(step,{item:true,drop:true})
assert.ok(isolated.bombs[0].s<isolated.p.s)
let drift=new Race()
drift.p.v=20
for(let t=0;t<37;t++)drift.tick(step,{steer:1,drift:true,gas:true})
drift.tick(step,{gas:true})
assert.ok(drift.p.energy>65)
console.log('CP02 • 12 treinos, três feras, retorno, dano, esquiva, onda, fruta traseira e derrapagem OK.')
