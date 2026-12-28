import assert from 'node:assert/strict'
import {Race,L} from './race.mjs'
import {lessons,beginLesson,lessonStep,waitForJump,cueFor,nextLesson,marks} from './school.mjs'
import {freeRules} from './rules.mjs'
import {profile,award,owns} from './cup.mjs'
import {circuits} from './circuits.mjs'
import {layout} from './scene.js'
import {breeds} from './route.mjs'
const dt=1/60
function run(id,mount,pass,attempt=1){
 const course=circuits[lessons[id].track],race=new Race(layout(course).curve,()=>{},mount,true,course)
 beginLesson(race,id,attempt)
 const p=race.p,c=race.coach
 let jumps=0,freeze=0
 for(let f=0;f<500&&!p.done;f++){
  const jump=pass&&!jumps&&(id===1||id===3&&(attempt>1||c.wait))&&cueFor(race,'keyboard')[2]
  if(waitForJump(race,jump)){freeze++;continue}
  if(jump)jumps++
  lessonStep(race,dt,{jump,steer:pass&&f<40?-1:0,drift:pass&&f<40,item:pass&&f===70})
 }
 assert(p.done)
 assert.equal(c.ok,pass,JSON.stringify({id,mount,pass,attempt,c,p}))
 if(id===3){
  assert.equal(!!race.guide,attempt>=3)
  if(attempt===1)assert.equal(freeze,1)
  else assert.equal(freeze,0)
  if(pass&&race.guide)assert(p.s>race.guide.s)
 }
}
for(let m=0;m<breeds.length;m++){
 for(let i=0;i<4;i++){run(i,m,true);run(i,m,false,2)}
 run(3,m,true,2);run(3,m,true,3)
}
assert.equal(nextLesson(7),3);assert.equal(nextLesson(15),-1);assert.equal(marks(15),4)
for(const value of [16,-1,'15',null])assert.equal(profile(JSON.stringify({version:1,school:value})).school,0)
assert(owns(profile('{"version":1,"trained":true}'),7))
assert(owns(profile('{"version":1,"school":15}'),7))
assert.deepEqual(freeRules({laps:5.1,items:0}),{laps:3,items:true,custom:false})
for(let laps=1;laps<=5;laps++)for(const items of [false,true]){
 const course=circuits[laps-1]
 const r=new Race(layout(course).curve,()=>{},0,false,course,false,null,null,1,{laps,items})
 assert.equal(!!r.boxes.length,items)
 for(let i=0;i<30000&&!r.p.done;i++)r.tick(dt,{gas:true})
 r.settle()
 assert.equal(r.finishers.length,8)
 assert.equal(r.laps.length,laps)
 assert(r.p.s>=L*laps&&r.p.s<L*laps+1)
 const data=profile(),result=award(data,r,0,null)
 assert.equal(result.record,laps===3&&items)
 assert.equal(!!result.missions,laps===3&&items)
 if(!items)assert(r.racers.every(p=>!p.item))
}
console.log('CP16 • 90 exercícios, progresso, Biruta, 10 configurações de corrida, classificação e recordes OK.')
