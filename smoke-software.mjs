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
world.show(6,0)
for(const i of [0,6,7,8,4,8,0]){
 const c=circuits[i],shape=world.setCourse(c),r=new Race(shape.curve,()=>{},i===8?6:0,false,c)
 r.p.s=510;r.p.x=3.75;r.p.path=1;r.p.v=20;r.time=3.25
 for(let j=1;j<r.racers.length;j++){Object.assign(r.racers[j],{s:510+j*3,x:3.5,path:1,v:20})}
 world.clean();world.draw(r,3.25,0,1/60)
}
assert.equal(frames,8)
console.log('Smoke CPU: 8 quadros reais, troca repetida de pista, 7 montarias disponíveis e projeção de cenário sem exceções.')
