import assert from 'node:assert/strict'
import {createWorld} from './scene.js'
import {circuits} from './circuits.mjs'
import {Race} from './race.mjs'
// Exercita a construção, troca de pista e projeção CPU sem depender de GPU/DOM real.
let frames=0,offsets=[],samples=[]
globalThis.innerWidth=640;globalThis.innerHeight=360;globalThis.devicePixelRatio=1
globalThis.window={addEventListener(){}}
globalThis.document={createElement(type){
 assert.equal(type,'canvas')
 return {width:0,height:0,style:{},getContext(kind){
  if(kind!=='2d')return null
  return {fillText(){},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(data,x){
    offsets.push(x);if(frames>=22&&frames<26)samples.push(data.data.slice())
    assert.ok(data.data.some(x=>x>0));frames++
  }}
 }}
}}
const world=createWorld({appendChild(){}})
world.show(6,0,[1,3,4]);world.show(7,0);world.show(8,0)
world.show(0,0,[2,1,3]);assert.ok(world.stats().trailVisible)
world.show(0,.2,[-1,-1,-1]);assert.ok(!world.stats().trailVisible)
world.configure({quality:'low',reduced:false})
assert.equal(world.stats().scale,.73)
for(const [i,mirror] of [...circuits.map((_,i)=>[i,false]),[11,true],[10,true],[0,true],[0,false]]){
 const c=circuits[i],shape=world.setCourse(c,mirror),r=new Race(shape.curve,()=>{},i===9?7:i===10||i===11?8:0,false,c)
 r.p.s=510;r.p.x=3.75;r.p.path=1;r.p.v=20;r.time=3.25
 for(let j=1;j<r.racers.length;j++){Object.assign(r.racers[j],{s:510+j*8,x:3.5,path:1,v:20})}
 r.look=[2,4,5];world.clean();world.draw(r,3.25,0,1/60)
 const stats=world.stats();assert.equal(stats.mirrored,mirror);assert.ok(stats.visibleProxies>0&&stats.trailVisible);assert.ok(stats.coreTriangles>0&&stats.detailTriangles>0&&stats.visibleDetailSectors>0&&stats.visibleDetailSectors<30)
}
world.configure({quality:'auto',reduced:true});world.show(0,0,[1,2,3]);assert.ok(!world.stats().trailVisible)
assert.equal(frames,22)
console.log('Smoke CPU: 22 quadros, 12 cenários, cosméticos, perfis, LOD de feras e espelhamento projetados sem exceções.')

const shape=world.setCourse(circuits[0])
const pair=new Race(shape.curve,()=>{},0,false,circuits[0],false,null,{mount:7,bots:6})
world.configure({quality:'auto',reduced:false})
world.clean();world.draw(pair,0,3,0)
assert.equal(world.stats().panels,2)
assert.deepEqual(offsets.slice(-2),[0,320])
assert.ok(samples[0].some((v,i)=>v!==samples[1][i]))
pair.p.s=470;pair.p2.s=750;pair.time=52
world.draw(pair,55,0,1/60)
assert.ok(samples[2].some((v,i)=>v!==samples[3][i]))
world.clean();world.show(1,0)
assert.equal(world.stats().panels,1);assert.equal(offsets.at(-1),0)
world.draw(new Race(shape.curve),0,3,0)
assert.equal(world.stats().panels,1)
console.log('CP11 • duas vistas distintas, separação de 280 m, volta à estrebaria e corrida individual OK.')
for(let i=0;i<9;i++){
 world.show(i,2,[1,3,4,i%3]);assert(world.stats().crowned)
 world.show(i,3);assert(!world.stats().crowned)
}
for(const i of [0,3,6,9]){
 const c=circuits[i],g=world.setCourse(c),race=new Race(g.curve,undefined,0,false,c)
 race.p.s=race.movers[0].s-16;race.time=1;race.look=[1,2,3,2]
 world.clean();world.draw(race,2,0,1/60)
 assert.equal(world.stats().barriers,1);assert(world.stats().crowned)
 race.movers[0].until=3
 world.draw(race,2.1,0,1/60);assert.equal(world.stats().barriers,0)
}
console.log('CP12 • Prévia e remoção de coroas nas nove feras, barreiras das quatro copas e descarte OK.')
world.configure({quality:'auto',reduced:false})
for(let m=0;m<9;m++)for(let pilot=0;pilot<4;pilot++){
 world.show(m,.3,[1,3,2,0,pilot])
 assert.equal(world.stats().pilot,pilot)
}
const cp13=new Race(world.setCourse(circuits[0]).curve,undefined,0,false,circuits[0],false,null,{mount:0,bots:0})
cp13.look=[1,3,2,0,2];cp13.look2=[1,3,2,0,3]
Object.assign(cp13.p2,{v:19,drift:.3})
world.clean()
for(const [drift,boost,reduced,expected] of [[.3,0,false,0],[.6,0,false,1],[0,1,false,2],[0,1,true,-1]]){
 world.configure({quality:'auto',reduced})
 Object.assign(cp13.p2,{drift,boost})
 world.draw(cp13,2,0,1/60)
 assert.equal(world.stats().pilot,2)
 assert.equal(world.stats().pilot2,3)
 assert.equal(world.stats().wake,expected)
}
console.log('CP13 • 36 combinações de montaria e piloto, duelo, derrapagem, turbo e redução de efeitos OK.')
const champion=new Race(world.setCourse(circuits[0]).curve)
Object.assign(champion.p,{rank:1,s:2700,done:133})
world.configure({quality:'auto',reduced:false})
for(let i=0;i<4;i++){
 champion.look=[-1,-1,-1,-1,i]
 world.draw(champion,2,0,1/60)
 assert.equal(world.stats().pilot2,i===1?0:1)
}
world.configure({quality:'high',climate:'intense'})
for(const [i,c] of circuits.entries()){
 const g=world.setCourse(c,!!(i%2)),r=new Race(g.curve,undefined,i%9,false,c,true)
 world.clean()
 r.time=7;r.tour=true
 for(const s of [156,208,801,899]){
  r.p.s=s
  world.draw(r,7,0,1/60)
  assert(world.stats().weatherParticles>100)
  assert.equal(r.p.s,s)
 }
 r.tour=false;r.p.v=19
 world.draw(r,8,0,1/60)
}
world.configure({quality:'low',climate:'calm'})
world.draw(champion,7,0,1/60)
assert.equal(world.stats().weatherParticles,0)
world.configure({quality:'high',climate:'intense',reduced:true})
world.draw(champion,7,0,1/60)
assert.equal(world.stats().weatherParticles,0)
console.log('CP14 • 48 vistas em passeio, retorno às corridas, clima calmo e efeitos reduzidos OK.')
world.setCourse(circuits[0])
world.configure({quality:'auto',reduced:false})
world.clean()
world.contact(pair.p,'land',1)
world.contact(pair.p2,'hit',2)
world.draw(pair,7,0,1/60)
assert.equal(world.stats().contacts,2)
world.draw(pair,7.5,0,.5)
assert.equal(world.stats().contacts,0)
world.configure({quality:'auto',reduced:true})
world.contact(pair.p,'hit',0)
world.draw(pair,8,0,1/60)
assert.equal(world.stats().contacts,0)
console.log('CP15 • Dois efeitos de contato simultâneos, expiração e efeitos reduzidos OK.')

world.configure({quality:'auto'})
world.clean()
world.resetSamples()
world.draw(pair,0,3,0)
assert.equal(world.performanceReport(),'')
world.sampleFrame(.1)
for(let i=0;i<40;i++)world.sampleFrame(1/60)
assert.equal(world.stats().scale,1)
world.resetSamples()
for(let i=0;i<8;i++)world.sampleFrame(.04)
assert.match(world.performanceReport(),/^25 FPS .*P95 40 ms/)
const lowered=world.stats().scale
assert(lowered<1)
world.draw(pair,0,3,0)
assert.deepEqual(offsets.slice(-2),[0,Math.ceil(320*lowered)])
for(let i=0;i<8;i++)world.sampleFrame(.04)
assert.equal(world.stats().scale,lowered)
for(let i=0;i<600;i++)world.sampleFrame(1/60)
assert.equal(world.stats().scale,1)
world.draw(pair,0,3,0)
assert.deepEqual(offsets.slice(-2),[0,320])
console.log('CP19 • Queda sustentada, pico isolado, recuperação e duas vistas OK.')
