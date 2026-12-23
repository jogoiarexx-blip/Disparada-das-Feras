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
    offsets.push(x);if(frames>=22)samples.push(data.data.slice())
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
