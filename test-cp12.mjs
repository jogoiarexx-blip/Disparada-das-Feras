import assert from 'node:assert/strict'
import {Race} from './race.mjs'
import {circuits} from './circuits.mjs'
import {movers,movingX,approach,promptFor} from './events.mjs'
import {difficulty,modes,plan} from './rivals.mjs'
import {tier,equipCrown} from './mastery.mjs'
import {award,profile} from './cup.mjs'
import {fronts,floorMaterial,roadWeather} from './graphics.js'
import {layout} from './scene.js'
import {motion,pose} from './poses.mjs'
import {ShaderLib} from './three.js'
const dt=1/60
for(const c of circuits){
 const obstacles=movers(c)
 assert.equal(obstacles.length,2)
 assert.equal(new Race(undefined,undefined,0,false,c,true).movers.length,0)
 for(const [i,b] of obstacles.entries()){
  assert.notEqual(movingX(b,0),movingX(b,1))
  assert(c.obstacles.every(([x])=>Math.abs(x-b.s)>17))
  for(const action of ['hit','boost','air','armor','dodge']){
   const race=new Race(undefined,undefined,0,false,c,false,null,{mount:1,bots:0})
   const p=race.p,other=race.p2
   const x=movingX(b,dt)
   Object.assign(p,{s:b.s-.17,v:20,x,energy:50})
   assert.equal(approach(race,p),race.movers[i]);assert(promptFor(race,p,b))
   Object.assign(other,{s:b.s-3,v:20,x})
   if(action==='dodge')p.x+=x<0?3:-3
   if(action==='air')Object.assign(p,{jump:.32,air:.68})
   if(action==='armor')p.armor=2
   race.tick(dt,{gas:true,boost:action==='boost'},{gas:true})
   assert.equal(p.clean,action!=='hit');assert.equal(!!p.slow,action==='hit')
   assert.equal(p.armor,0)
   if(action==='boost'){
    assert.equal(p.breaks,1);assert.equal(p.energy,23)
    for(let k=0;k<12;k++)race.tick(dt,{gas:true},{gas:true})
    assert(other.clean&&other.s>b.s)
    assert(race.movers[i].until>race.time)
    race.time=3.1
    Object.assign(other,{s:b.s-.1,v:20,x:movingX(b,race.time+dt)})
    race.tick(dt,{gas:true},{gas:true});assert(!other.clean)
   }
  }
 }
 assert.deepEqual(fronts(c,1,true),fronts(c,30,true))
 assert.notEqual(fronts(c,1,false).light,fronts(c,30,false).light)
 assert.equal(fronts(c,1,false).wet>0,!!c.rain||c.id==='porto')
}
const shader={...ShaderLib.basic,uniforms:{}}
floorMaterial.onBeforeCompile(shader)
assert(shader.fragmentShader.includes('float ripple')&&shader.uniforms.roadWeather===roadWeather)
const data=profile('{"version":1,"coins":93,"records":[121]}')
assert.deepEqual(data.mastery[0],{xp:0,crown:-1})
assert.equal(tier(2),0);assert.equal(tier(3),1);assert.equal(tier(10),2);assert.equal(tier(20),3)
let state
const save=s=>state=s
assert(!equipCrown(data,0,2,save))
for(let i=0;i<4;i++){
 const a=award(data,{p:{done:140,rank:1,breaks:2,cleanLaps:2,breed:0}},0,null)
 assert.equal(a.mastery.gain,6)
 assert.equal(a.mastery.unlocked,['Cobre','Prata',null,'Ouro'][i])
}
assert(!equipCrown(data,0,1,()=>{throw Error('sem espaço')}))
assert.equal(data.mastery[0].crown,-1)
assert(equipCrown(data,0,2,save))
const next=profile(state)
assert.deepEqual(next.mastery[0],{xp:24,crown:2})
assert.equal(next.mastery[1].xp,0);assert.equal(next.coins,93+55*4);assert.equal(next.records[0],121)
assert.equal(profile('{"version":1,"mastery":[{"xp":-1,"crown":2}]}').mastery[0].crown,-1)
for(let breed=0;breed<9;breed++){
 const r=new Race(undefined,undefined,breed).p
 Object.assign(r,{v:20,jump:.35,air:.68})
 assert(motion(breed,pose(r,1,0),1).every(Number.isFinite))
}
assert.equal(difficulty(42),1)
assert.deepEqual(modes.map(m=>[m.reaction,m.surf]),[[.55,.1],[.32,.4],[.18,.75]])
const traffic=new Race()
const driver=traffic.racers[1]
Object.assign(driver,{s:442,x:3.2,v:20})
Object.assign(traffic.racers[2],{s:445,x:3.2,v:12})
plan(traffic,driver,modes[2]);assert.equal(driver.decision,0)
const times=[]
for(const level of [0,1,2]){
 const results=[]
 for(const c of circuits){
  const race=new Race(layout(c).curve,undefined,0,false,c,false,null,null,level)
  assert.equal(race.mode,modes[level])
  for(let step=0;step<60*250&&!race.p.done;step++)race.tick(dt,{gas:true})
  race.settle()
  assert.equal(race.finishers.length,8)
  for(const r of race.racers.slice(1)){assert(Number.isFinite(r.done));results.push(r.done)}
 }
 times.push(results.reduce((a,b)=>a+b,0)/results.length)
}
console.log('CP12 • Tempos médios de 84 rivais por nível (s)',times.map(t=>t.toFixed(2)))
assert(times[0]>times[1]&&times[1]>times[2])
console.log('CP12 • 24 barreiras, 120 travessias, retorno, armadura, turbo, XP, coroas, clima e 36 provas OK.')
