import {circuits,crossings,targets} from './circuits.mjs'
import {award,standings,profile} from './cup.mjs'
import assert from 'node:assert/strict'
import {Race,end,L,pads,obstacles} from './race.mjs'
import {layout,curve} from './scene.js'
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

// Copa Brisa: oito chegadas por prova, mesmo quando o jogador chega primeiro.
const routes=circuits.map(layout)
assert.equal(new Set(routes.map(route=>route.mini(180).join())).size,3)
for(let breed=0;breed<4;breed++){
 let save=profile(null,'145.50')
 assert.equal(save.records[0],145.5)
 if(breed===3)save.bestPlace=3 // Aruá já foi liberado em uma copa anterior.
 let cup={mount:breed,results:[]}
 for(const [i,course] of circuits.entries()){
  const race=new Race(routes[i].curve,()=>{},breed,false,course),p=race.p
  for(let tick=0;tick<15000&&!p.done;tick++){
   const d=p.s%L,marker=crossings.findIndex(s=>s>d)
   const target=marker<0||d<448?Math.sin(tick/95)*2:breed===2?-3:targets[marker]
   const steer=Math.max(-1,Math.min(1,(target-p.x)*.8))
   const jump=marker>=0&&crossings[marker]-d<p.v*.15&&i!==2
   race.tick(step,{gas:true,steer,jump,boost:p.v>19,item:breed%2===1})
  }
  assert.ok(p.done&&p.s>=end,course.name)
  assert.equal(race.laps.length,3)
  race.settle()
  assert.equal(race.finishers.length,8)
  assert.equal(new Set(race.order.map(r=>r.rank)).size,8)
  assert.ok(race.order.every((r,j)=>r.done&&r.rank===j+1&&(!j||r.done>=race.order[j-1].done)))
  const result=award(save,race,i,cup)
  assert.equal(result.rows.reduce((sum,row)=>row.total+sum,0),43*(i+1))
  if(i===2)assert.ok(result.unlock===(breed!==3)&&result.final)
  save=profile(JSON.stringify({...save,version:1}))
  cup=save.cup
  if(i<2){assert.equal(cup.results.length,i+1);assert.equal(cup.mount,breed)}
 }
 assert.ok(save.bestPlace&&save.records.every(t=>t>0)&&!cup&&save.coins>=90)
}
for(let breed=0;breed<4;breed++){
 for(let i=1;i<=2;i++){
  const race=new Race(routes[i].curve,()=>{},breed,false,circuits[i])
  const p=race.p
  race.racers.length=1
  for(let j=0;j<3;j++){
   Object.assign(p,{s:crossings[j]-.1,x:targets[j],v:20,jump:0})
   race.tick(step,{gas:true,jump:i===1})
   assert.equal(p.cleared,j+1)
   assert.equal(p.recovery,0)
  }
  assert.equal(p.shortcuts,1)
 }
}
let water=new Race(routes[2].curve,()=>{},0,false,circuits[2])
Object.assign(water.p,{s:489.9,v:20,x:6})
water.tick(step,{gas:true})
assert.equal(water.p.recovery,1.2)
assert.ok(!water.p.clean)
const stopped=water.p.s
for(let j=0;j<70;j++)water.tick(step,{gas:true})
assert.equal(water.p.s,stopped)
for(let j=0;j<5;j++)water.tick(step,{gas:true})
assert.ok(water.p.s>stopped&&water.p.shield>0)
assert.equal(standings([[0,1,2,3,4,5,6,7],[1,0,2,3,4,5,6,7]])[0].id,1)
assert.equal(profile('inválido').coins,0)
assert.equal(profile('{"version":1,"cup":{"mount":0,"results":[[1,1]]}}').cup,null)
console.log('Copa Brisa • 12 provas, 96 chegadas, quatro montarias, rotas, resgate, desempate e retomada OK.')
