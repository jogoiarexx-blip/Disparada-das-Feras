import assert from 'node:assert/strict'
import {createWorld} from './scene.js'
import {circuits} from './circuits.mjs'
import {Race} from './race.mjs'
// Exercita a construção, troca de pista e projeção CPU sem depender de GPU/DOM real.
let frames=0
globalThis.innerWidth=640;globalThis.innerHeight=360;globalThis.devicePixelRatio=1
globalThis.window={addEventListener(){}}
globalThis.document={createElement(type){
 assert.equal(type,'canvas')
 return {width:0,height:0,style:{},getContext(kind){
  if(kind!=='2d')return null
  return {fillText(){},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(data){
    assert.ok(data.data.some(x=>x>0));frames++
  }}
 }}
}}
const world=createWorld({appendChild(){}})
world.show(6,0);world.show(7,0);world.show(8,0)
for(const [i,mirror] of [[0,false],[6,false],[7,false],[8,false],[9,false],[10,false],[11,false],[11,true],[10,true],[0,true],[0,false]]){
 const c=circuits[i],shape=world.setCourse(c,mirror),r=new Race(shape.curve,()=>{},i===9?7:i===10||i===11?8:0,false,c)
 r.p.s=510;r.p.x=3.75;r.p.path=1;r.p.v=20;r.time=3.25
 for(let j=1;j<r.racers.length;j++){Object.assign(r.racers[j],{s:510+j*3,x:3.5,path:1,v:20})}
 world.clean();world.draw(r,3.25,0,1/60)
 const stats=world.stats();assert.equal(stats.mirrored,mirror);assert.ok(stats.coreTriangles>0&&stats.detailTriangles>0&&stats.visibleDetailSectors>0&&stats.visibleDetailSectors<30)
}
assert.equal(frames,14)
console.log('Smoke CPU: 14 quadros, novas feras, rotas Vendaval, LOD e espelhamento projetados sem exceções.')
