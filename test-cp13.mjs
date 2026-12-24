import assert from 'node:assert/strict'
import {Race,end} from './race.mjs'
import {circuits} from './circuits.mjs'
import {goals,progress,stars,loadMissions,collect} from './missions.mjs'
import {profile,award} from './cup.mjs'
import {pilots,equipPilot,nameGrid} from './pilots.mjs'

const load=d=>profile(JSON.stringify({...d,version:1}))
let data=load({coins:17,pilot:10,missions:{feira:9,pomar:-1,porto:'2',vila:1.5}})
assert.deepEqual(data.missions,loadMissions())
assert.equal(data.coins,17)
assert.equal(data.pilot,0)
assert.deepEqual(Object.keys(goals),circuits.map(c=>c.id))
for(const [i,c] of circuits.entries()){
 assert.equal(goals[c.id].length,3)
 const r=new Race(undefined,undefined,0,false,c)
 Object.assign(r.p,{s:end,done:140,rank:1,pads:8,charges:8,drifts:6,breaks:2,shortcuts:3,cleared:9,cleanLaps:2})
 const before=data.coins,result=award(data,r,i,null)
 assert.equal(result.missions.earned,7,c.id)
 assert.equal(result.reward,85)
 assert.equal(data.coins,before+85)
 data=load(data)
 assert.equal(award(data,r,i,null,true).missions.bonus,0)
 assert.equal(data.coins,before+140)
}
assert.equal(Object.values(data.missions).reduce((a,b)=>a+stars(b),0),36)
const r=new Race(),p=r.p
Object.assign(p,{s:63.9,v:20,x:-3})
for(let i=0;i<5;i++)r.tick(1/60,{gas:true})
assert.equal(p.pads,1)
Object.assign(p,{s:30,x:0,v:20,boost:0})
for(let i=0;i<36;i++)r.tick(1/60,{gas:true,steer:.3,drift:true})
r.tick(1/60,{gas:true,boost:true})
assert.equal(p.drifts,1)
assert.equal(p.charges,1)
data=profile()
Object.assign(p,{pads:3,rank:3})
assert.equal(progress('feira',p)[2].reached,false)
assert.equal(collect(data,r),null)
p.done=140
assert.equal(collect(data,r),null)
p.s=end
for(const key of ['practice','trial','p2'])assert.equal(collect(data,{...r,[key]:true}),null)
assert.equal(collect(data,r).earned,5)
data=load(data)
Object.assign(p,{pads:0,rank:7,shortcuts:1})
assert.equal(collect(data,r).earned,2)
assert.equal(data.coins,30)
assert.equal(data.missions.feira,7)
for(const [i,[name]] of pilots.entries()){
 let saved
 assert(equipPilot(data,i,v=>saved=v))
 assert.equal(profile(saved).pilot,i)
 const race=new Race()
 nameGrid(race,i)
 assert.equal(race.p.name,name)
 assert.equal(new Set(race.racers.map(r=>r.name)).size,8)
}
const duel=new Race(undefined,undefined,0,false,circuits[0],false,null,{mount:1,bots:0})
const labels=duel.racers.map(r=>r.name)
nameGrid(duel,2)
assert.deepEqual(duel.racers.map(r=>r.name),labels)
assert(!equipPilot(data,0,()=>{throw Error('sem armazenamento')}))
assert(!equipPilot(data,-1,()=>{}))
assert.equal(data.pilot,3)
console.log('CP13 • 36 estrelas, bônus único, migração, controles de corrida e quatro pilotos OK.')
