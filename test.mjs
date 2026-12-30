import {payForStart,pricesStart,portrait,badge} from './badges.mjs'
import {readGhost} from './trial.mjs'
import {drawItem} from './items.mjs'
import {circuits,crossings,targets} from './circuits.mjs'
import {award,standings,profile,owns,purchase} from './cup.mjs'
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
for(let breed=0;breed<6;breed++){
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
console.log('CP02 • 24 treinos, seis feras, retorno, dano, esquiva, onda, fruta traseira e derrapagem OK.')

// Copa Brisa: oito chegadas por prova, mesmo quando o jogador chega primeiro.
const routes=circuits.map(layout)
assert.equal(new Set(routes.map(route=>route.mini(180).join())).size,12)
for(let breed=0;breed<4;breed++){
 let save=profile(null,'145.50')
 assert.equal(save.records[0],145.5)
 if(breed===3)save.bestPlace=3 // Aruá já foi liberado em uma copa anterior.
 let cup={mount:breed,results:[]}
 for(const [i,course] of circuits.slice(0,3).entries()){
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
 assert.ok(save.bestPlace&&save.records.slice(0,3).every(t=>t>0)&&!cup&&save.coins>=90)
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

for(let breed=0;breed<5;breed++){
 let save=profile(JSON.stringify({version:1,bestPlace:2,rainPlace:breed===4?3:0,coins:90,records:[101,105,103]}))
 let cup={mount:breed,results:[]}
 for(let i=3;i<6;i++){
  const race=new Race(routes[i].curve,()=>{},breed,false,circuits[i])
  const p=race.p
  for(let n=0;n<15000&&!p.done;n++){
   const d=p.s%900
   const target=d>447&&d<640?(breed===1?-3:3.6):Math.sin(n*.02)*3
   race.tick(step,{gas:true,steer:Math.min(1,Math.max(-1,(target-p.x)*.8)),jump:d<490&&490-d<.14*p.v||n%97===0,item:true,boost:p.v>18})
  }
  race.settle()
  assert.equal(race.finishers.length,8)
  assert.equal(new Set(race.order.map(r=>r.rank)).size,8)
  assert.ok(race.order.every(r=>r.done>0&&Math.abs(r.x)<=6.56))
  const out=award(save,race,i,cup)
  assert.equal(out.final,i===5)
  save=profile(JSON.stringify({...save,version:1}))
  cup=save.rainCup
  if(i<5)assert.equal(cup.results.length,i-2)
 }
 assert.ok(!cup&&save.rainPlace&&save.bestPlace===2&&save.records[0]===101)
}
console.log('Copa Chuva • 15 provas, 120 chegadas, desbloqueios e retomada OK.')
for(let i=0;i<circuits.length;i++){
 const solo=new Race(routes[i].curve,()=>{},0,false,circuits[i],true)
 assert.equal(solo.racers.length,1)
 assert.equal(solo.boxes.length,0)
 for(let n=0;n<15000&&!solo.p.done;n++){
  const p=solo.p,d=p.s%900
  const avoid=circuits[i].obstacles.some(([s,x,path=0])=>s>d&&s-d<7&&path===p.path&&Math.abs(x-p.x)<2.7)
  solo.tick(step,{gas:true,steer:Math.max(-1,Math.min(1,(-2.6-p.x)*.75)),jump:avoid||solo.bombs.some(b=>b.t<.16)})
 }
 assert.ok(solo.p.done&&solo.trial.clean.length===3)
 const best=readGhost(JSON.stringify(solo.trial.best))
 assert.ok(best,'Sem volta limpa em '+circuits[i].name)
 assert.equal(best.time,Math.min(...solo.laps.filter((_,j)=>solo.trial.clean[j])))
 assert.equal(solo.trial.pose(0).s,0)
 assert.equal(solo.trial.pose(best.time),null)
 for(const a of best.frames.slice(1,-1))assert.ok(Math.abs(solo.trial.pose(a[0]/1000).s-a[1]/100)<.02)
}
assert.equal(readGhost('{"physics":2}'),null)
assert.equal(readGhost('arq'),null)
for(const [rank,weights] of [[1,[35,30,10,20,5]],[5,[35,20,20,10,15]],[8,[25,15,35,10,15]]]){
 const dist=[0,0,0,0,0]
 for(let j=0;j<100;j++)dist[drawItem(rank,j)-1]++
 assert.equal(dist.join(),weights.join())
}
let battle=new Race(),hero=battle.p
hero.item=2;battle.use(hero);battle.hit(hero);assert.ok(!hero.armor&&!hero.slow&&hero.shield)
hero.item=3;battle.use(hero);assert.equal(hero.energy,90)
let other=battle.racers[1]
Object.assign(other,{x:0,s:3})
hero.item=5;battle.use(hero);assert.equal(other.x,1.5)
Object.assign(hero,{s:5,x:1.5,item:4});battle.use(hero)
battle.tick(step);assert.ok(other.jump>0&&!battle.springs.length)
console.log('Doze contra-relógios, fantasmas a 15 Hz, probabilidades e efeitos de itens OK.')

for(let i=3;i<6;i++){
 const test=new Race(routes[i].curve,()=>{},0,false,circuits[i])
 test.racers.length=1
 Object.assign(test.p,{s:489.9,x:3.55,v:20})
 test.tick(step,{gas:true,jump:i===5})
 assert.equal(test.p.path,1)
 if(i===3){
  Object.assign(test.p,{s:639.9,x:6})
  test.tick(step,{gas:true});assert.ok(test.p.slip>0)
 }
 if(i===4){
  Object.assign(test.p,{s:512.7,x:2.5})
  test.tick(step,{gas:true});assert.ok(test.p.slow>0)
 }
 if(i===5){
  assert.equal(test.p.shortcuts,1)
  Object.assign(test.p,{s:489.9,x:3.55,v:20,jump:0})
  test.tick(step,{gas:true});assert.equal(test.p.path,2)
 }
}
console.log('Calha, raízes, vento e areia OK.')

// Estrebaria: o saldo e a propriedade precisam ser gravados juntos.
let stable=profile(JSON.stringify({version:1,coins:119,records:[135,0,0],bestPlace:5}))
assert.ok(owns(stable,3)&&!owns(stable,4)&&!owns(stable,5))
let writes=0,raw
const persist=value=>{raw=value;writes++}
assert.equal(purchase(stable,5,persist),false)
assert.equal(writes,0)
stable.coins=120
assert.equal(purchase(stable,5,()=>{throw Error('sem espaço')}),false)
assert.equal(stable.coins,120)
assert.equal(owns(stable,5),false)
assert.equal(purchase(stable,5,persist),true)
assert.equal(stable.coins,0)
stable=profile(raw)
assert.ok(owns(stable,5)&&owns(stable,3)&&stable.records[0]===135)
stable.coins=400
for(const id of [0,3,5,-1,9,1.5])assert.equal(purchase(stable,id,persist),false)
assert.equal(writes,1)
assert.equal(stable.coins,400)
const bought=profile(JSON.stringify({version:1,coins:380}))
assert.ok(purchase(bought,3,persist)&&purchase(bought,4,persist))
assert.ok(owns(profile(raw),3)&&owns(profile(raw),4)&&!profile(raw).bestPlace)
assert.equal(bought.coins,0)
const fresh=profile(JSON.stringify({version:1,coins:120}))
assert.ok(purchase(fresh,5,persist))
const baseJump=new Race(),highJump=new Race(curve,()=>{},5)
for(let tick=0;tick<21;tick++){
 baseJump.tick(step,{jump:tick===0})
 highJump.tick(step,{jump:tick===0})
}
assert.equal(highJump.p.jump,baseJump.p.jump)
assert.ok(Math.abs(highJump.p.h/baseJump.p.h-1.12)<.001)
let saveK=profile(raw)
for(let i=0;i<6;i++){
 if(i===3)saveK.bestPlace=2
 const key=i<3?'cup':'rainCup'
 const run=saveK[key]||{mount:5,results:[]}
 const race=new Race(routes[i].curve,()=>{},run.mount,false,circuits[i])
 for(let n=0;n<15000&&!race.p.done;n++){
  const p=race.p,d=p.s%900
  const line=d>=442&&d<640?3.75:-1
  const jump=crossings.some(pos=>d<pos&&pos-d<.14*p.v)
  race.tick(step,{gas:true,boost:p.v>18,jump,steer:Math.min(1,Math.max(-1,(line-p.x)*.7))})
 }
 race.settle()
 assert.ok(race.p.done&&race.p.breed===5&&race.finishers.length===8)
 award(saveK,race,i,run)
 saveK=profile(JSON.stringify({...saveK,version:1}))
 assert.ok(owns(saveK,5))
 if(i%3!==2)assert.equal(saveK[key].mount,5)
 else assert.equal(saveK[key],null)
}
console.log('Estrebaria • Fichas, compras, proteção contra duplicatas, salto, seis provas e retomada com Quica OK.')

const account=profile(JSON.stringify({version:1,coins:40,purchased:[5],records:[142]}))
let payments=0,checkout
const writeStart=raw=>{checkout=profile(raw);payments++}
assert.ok(payForStart(account,0,writeStart))
assert.equal(payments,0)
for(const id of [1.5,-1,6,'1'])assert.equal(payForStart(account,id,writeStart),false)
assert.equal(payForStart(account,2,()=>{throw Error('sem espaço')}),false)
assert.equal(account.coins,40)
for(let id=0;id<6;id++){
 assert.ok(portrait(id).includes('<svg')&&!portrait(id).includes('undefined'))
 assert.ok(badge(id).includes('<svg'))
 const data=profile(JSON.stringify({version:1,coins:pricesStart[id],purchased:[5]}))
 assert.ok(payForStart(data,id,writeStart))
 assert.equal(data.coins,0)
 if(id){
  assert.ok(owns(checkout,5))
  assert.equal(checkout.coins,0)
  assert.equal(payForStart(data,id,writeStart),false)
 }
}
assert.equal(payments,5)
const grid=new Race().racers
assert.equal(new Set(grid.map(q=>q.x+','+q.s)).size,8)
for(const a of grid)for(const b of grid)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.s-b.s)>2.6)
console.log('Grade de largada, retratos, itens e fichas OK.')

// Copa Brasa – rotas e eventos usam o mesmo relógio da corrida.
import {hazard,hotCrossings} from './hazards.mjs'
import {cupAvailable} from './cup.mjs'
import {breeds} from './route.mjs'
import {RenderBudget,detailMaps,palette} from './graphics.js'
assert.equal(circuits.length,12)
assert.equal(Object.keys(palette).length,12)
assert.equal(profile(null).records.length,12)
assert.ok(!cupAvailable(profile(null),2))
assert.ok(cupAvailable(profile('{"version":1,"bestPlace":2,"rainPlace":3}'),2))
assert.ok(!cupAvailable(profile('{"version":1,"bestPlace":2,"rainPlace":4}'),2))
assert.equal(hazard('fornos',0,2.6).warning,true)
assert.equal(hazard('fornos',0,3.3).active,true)
assert.notEqual(hazard('mina',0,0).x,hazard('mina',0,1).x)
assert.ok(portrait(6).includes('<svg'))
for(const [i,course] of circuits.entries()){
 if(i<6||i>=9)continue
 for(const pass of [true,false]){
  const r=new Race(routes[i].curve,()=>{},0,false,course)
  r.racers.length=1;r.time=3.2
  const h=hazard(course.id,0,r.time+step)
  Object.assign(r.p,{s:hotCrossings[0]-.1,path:1,v:20,x:h.x,jump:pass?.45:0,air:.68,airTime:.23})
  r.tick(step,{gas:true})
  assert.equal(r.p.cleared,pass?1:0,course.id)
  assert.equal(r.p.clean,pass,course.id)
 }
}
for(let breed=0;breed<7;breed++){
 let save=profile(JSON.stringify({version:1,bestPlace:2,rainPlace:2,coins:500,purchased:[5,6],records:[142]}))
 let cup={mount:breed,results:[]}
 for(let i=6;i<9;i++){
  const r=new Race(routes[i].curve,()=>{},breed,false,circuits[i]),p=r.p
  for(let n=0;n<15000&&!p.done;n++){
   const d=p.s%900,target=d>449&&d<640?(breed%2?-3:3.75):Math.sin(n*.024)*2
   const j=hotCrossings.findIndex(x=>x>d)
   const jump=p.path&&j>=0&&(hotCrossings[j]-d)/Math.max(p.v*1.17,1)<.19
   r.tick(step,{gas:true,steer:Math.min(1,Math.max(-1,(target-p.x)*.8)),jump,boost:p.v>18,item:true})
  }
  assert.ok(p.done, circuits[i].id)
  r.settle()
  assert.equal(r.finishers.length,8)
  assert.equal(new Set(r.order.map(q=>q.rank)).size,8)
  const out=award(save,r,i,cup)
  assert.equal(out.final,i===8)
  save=profile(JSON.stringify({...save,version:1}));cup=save.fireCup
  if(i<8){assert.equal(cup.mount,breed);assert.equal(cup.results.length,i-5)}
 }
 assert.ok(save.firePlace&&owns(save,6)&&save.records[0]===142&&!save.fireCup)
}
const unlocked=profile('{"version":1,"bestPlace":1,"rainPlace":1,"firePlace":4}')
assert.ok(owns(unlocked,6))
for(const map of Object.values(detailMaps)){assert.equal(map.image.data.length,64*64*4);assert.equal(map.generateMipmaps,true)}
const budget=new RenderBudget()
for(let i=0;i<400;i++)budget.update(.033)
assert.ok(budget.scale<=.76)
for(let i=0;i<1400;i++)budget.update(.012)
assert.equal(budget.scale,1)
console.log('Brasa • 21 provas, 168 chegadas; eventos, sete feras, saves, Jurema, texturas e orçamento adaptativo OK.')

// Vendaval – novos eventos e progressão, nove animais, e resultados espelhados.
import {hazardPass,hazardTarget,hazardJump} from './hazards.mjs'
import {mirrorAvailable,recordBook} from './cup.mjs'
import {mirrorSteer,mirrorMini,mirrorText} from './mirror.mjs'
import {ghostKey} from './trial.mjs'
import {animatedWater} from './graphics.js'
assert.equal(breeds.length,9)
assert.ok(portrait(7).includes('svg')&&portrait(8).includes('svg'))
const wind=hazard('observatorio',0,0)
assert.ok(hazardPass(wind,{x:wind.x,h:0,jump:0}))
assert.ok(!hazardPass(wind,{x:wind.x+2,h:0,jump:0}))
assert.notEqual(wind.x,hazard('observatorio',0,3.5).x)
const moon=hazard('lua',1,0)
assert.ok(hazardPass(moon,{x:moon.x,h:.7,jump:.4}))
assert.ok(!hazardPass(moon,{x:moon.x,h:0,jump:0}))
assert.deepEqual([0,1,2].map(i=>hazard('coroa',i,0).kind),['roof','ferry','bellows'])
assert.ok(!cupAvailable(profile(null),3))
assert.ok(cupAvailable(profile('{"version":1,"bestPlace":2,"rainPlace":3,"firePlace":3}'),3))
assert.ok(!cupAvailable(profile('{"version":1,"bestPlace":2,"rainPlace":3,"firePlace":4}'),3))
assert.ok(owns(profile('{"version":1,"trained":true}'),7))
for(let breed=0;breed<breeds.length;breed++){
 let data=profile(JSON.stringify({version:1,bestPlace:2,rainPlace:2,firePlace:2,purchased:[5,6,7,8],trained:true,records:[140]}))
 let cup={mount:breed,results:[]}
 for(let i=9;i<12;i++){
  const r=new Race(routes[i].curve,()=>{},breed,false,circuits[i]),p=r.p
  for(let n=0;n<16000&&!p.done;n++){
   const d=p.s%900,j=hotCrossings.findIndex(x=>x>d),eta=j>=0?(hotCrossings[j]-d)/Math.max(p.v*1.2,1):0
   const h=hazard(circuits[i].id,Math.max(0,j),r.time+Math.min(1,eta))
   const target=d>449&&d<640?(breed%2?-2.7:d<490?3.75:hazardTarget(h)):Math.sin(n*.022)*2
   const jump=!!p.path&&j>=0&&eta<.20&&eta>0&&hazardJump(h)
   r.tick(step,{gas:true,steer:Math.min(1,Math.max(-1,(target-p.x)*.8)),jump,boost:p.v>18,item:true})
  }
  assert.ok(p.done,circuits[i].name)
  r.settle()
  assert.equal(r.finishers.length,8)
  assert.equal(new Set(r.order.map(q=>q.rank)).size,8)
  const out=award(data,r,i,cup)
  assert.equal(out.final,i===11)
  data=profile(JSON.stringify({...data,version:1}));cup=data.windCup
  if(i<11){assert.equal(cup.mount,breed);assert.equal(cup.results.length,i-8)}
 }
 assert.ok(data.windPlace&&owns(data,8)&&data.records[0]===140&&!data.windCup)
}
const locked=profile('{"version":1,"bestPlace":1,"rainPlace":1,"firePlace":1,"windPlace":2}')
assert.ok(!mirrorAvailable(locked)&&owns(locked,8))
const champion=profile('{"version":1,"bestPlace":1,"rainPlace":1,"firePlace":1,"windPlace":1,"records":[142]}')
assert.ok(mirrorAvailable(champion))
const fakeRace={p:{rank:2,done:141,cleanLaps:1}}
award(champion,fakeRace,0,null,true)
assert.equal(recordBook(champion,false)[0],142)
assert.equal(recordBook(champion,true)[0],141)
assert.equal(profile(JSON.stringify({...champion,version:1})).mirrorRecords[0],141)
assert.notEqual(ghostKey(circuits[0]),ghostKey(circuits[0],true))
assert.equal(mirrorSteer(1,true),-1)
assert.deepEqual(mirrorMini([100,60],true),[230,60])
assert.equal(mirrorText('Direita → e esquerda',true),'Esquerda ← e direita')
const waterShader=animatedWater(),shader={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>'}
waterShader.mat.onBeforeCompile(shader)
assert.ok(shader.vertexShader.includes('waterUV')&&shader.fragmentShader.includes('waterTime')&&shader.uniforms.waterTime===waterShader.clock)
console.log('Vendaval • 27 provas, 216 chegadas, nove feras, quatro copas, eventos, saves, espelhado e material de água OK.')
// Cobertura do desbloqueio pela conclusão real da última copa (sem seed do resultado final).
const finalProfile=profile('{"version":1,"bestPlace":1,"rainPlace":1,"firePlace":1}')
const finalCup={mount:0,results:[]}
let lastResult
for(let i=9;i<12;i++)lastResult=award(finalProfile,{p:{rank:1,done:139,cleanLaps:3},order:Array.from({length:8},(_,id)=>({id}))},i,finalCup)
assert.ok(lastResult.final&&lastResult.unlock&&lastResult.mirrorUnlock&&mirrorAvailable(finalProfile)&&owns(finalProfile,8))
assert.equal(profile(JSON.stringify({...finalProfile,version:1})).windPlace,1)

import {categories,costs,collection,fit,costumes,preferences,colorOf} from './cosmetics.mjs'
import {identity,atmospheres} from './identity.mjs'
import {pose,footPose} from './poses.mjs'
assert.deepEqual(costs,[60,120,180]);assert.equal(categories.length*collection.length,24)
const oldProfile=profile('{"version":1,"coins":400,"records":[135],"bestPlace":1}')
assert.deepEqual(oldProfile.costumes.equipped[0],[-1,-1,-1]);let rawLook
const saveLook=raw=>{rawLook=raw}
assert.ok(fit(oldProfile,0,0,2,saveLook));assert.equal(oldProfile.coins,340)
assert.ok(fit(oldProfile,1,0,2,saveLook));assert.equal(oldProfile.coins,340)
assert.ok(fit(oldProfile,1,1,5,saveLook));assert.equal(oldProfile.coins,220)
assert.ok(fit(oldProfile,0,2,1,saveLook));assert.equal(oldProfile.coins,40)
assert.ok(!fit(oldProfile,0,2,2,saveLook));assert.ok(!fit(oldProfile,0,1,1,()=>{throw Error('disk')}))
assert.ok(!fit(oldProfile,999,1,1,saveLook));assert.ok(!fit(oldProfile,0,7,1,saveLook));assert.ok(!fit(oldProfile,0,0,8,saveLook))
let loadedLook=profile(rawLook);assert.deepEqual(loadedLook.costumes.equipped[0],[2,-1,1]);assert.deepEqual(loadedLook.costumes.equipped[1],[2,5,-1])
assert.equal(loadedLook.records[0],135);assert.equal(loadedLook.bestPlace,1)
assert.ok(fit(loadedLook,0,0,-1,saveLook));assert.ok(loadedLook.costumes.owned[0].includes(2));assert.equal(loadedLook.coins,40)
assert.deepEqual(costumes({owned:[{includes:'x'}],equipped:[[2]]},9).equipped[0],[-1,-1,-1]);assert.equal(colorOf(-1),null)
assert.deepEqual(preferences({quality:'wat',reduced:1,autoGas:true}),{quality:'auto',reduced:false,autoGas:true,touchSize:'normal',touchSide:'normal'})
assert.equal(Object.keys(identity).length,12);assert.equal(new Set(circuits.map(c=>identity[c.id].landmark)).size,12)
for(const c of circuits){assert.ok(atmospheres[identity[c.id].weather]);assert.equal(identity[c.id].sections.length,4)}
for(let breed=0;breed<9;breed++){
 const r={breed,id:0,s:52.1,v:20,dx:5,land:.12,slow:.2,jump:.17,air:.6,h:.7,boost:1,drift:.5}
 const p=pose(r,2,1)
 assert.ok(p.amp===1&&p.lean>0&&p.air>0&&p.squash>0)
 for(let j=0;j<(breed===7?2:4);j++)assert.ok(Object.values(footPose(p,j,r)).every(Number.isFinite))
}
console.log('CP10: 24 cosméticos, migração, compra/equipamento compartilhados, opções, identidade e ciclos de nove feras OK.')
