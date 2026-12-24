import assert from 'node:assert/strict'
import {ShaderLib} from './three.js'
import {floorMaterial,detailMaps} from './graphics.js'
import {surfaces,surfaceAt,roadLight} from './surfaces.mjs'
import {volumeOf,stepIndex,listener,contactEvent,synth,finishTune,mixer} from './soundscape.mjs'
import {Race,end} from './race.mjs'
import {circuits} from './circuits.mjs'
import {arrival,duration,photoTime} from './arrival.mjs'

for(const c of circuits){
 for(let s=0;s<900;s++){
  assert(roadLight(c.id,s).every(x=>x>0&&Number.isFinite(x)))
  for(let p=0;p<=2;p++){
   assert(surfaces[surfaceAt(c.id,s,p)])
   assert.equal(surfaceAt(c.id,s,p),surfaceAt(c.id,s+900,p))
  }
 }
}
assert.equal(surfaceAt('feira',489),0)
assert.equal(surfaceAt('feira',490),1)
assert.equal(surfaceAt('feira',640),0)
assert.equal(surfaceAt('mina',540,1),1)
assert.equal(surfaceAt('mina',540,0),2)
const shader={...ShaderLib.basic,uniforms:{}}
floorMaterial.onBeforeCompile(shader)
assert(shader.vertexShader.includes('layerId=roadLayer'))
assert(shader.fragmentShader.includes('texture2D(map,vMapUv)'))
assert(!shader.fragmentShader.includes('#include <map_fragment>'))
assert.equal(floorMaterial.map,detailMaps.road)
for(let i=0;i<4;i++)assert(new Set(detailMaps.road.image.data.filter((_,j)=>j%4===i)).size>5)
const sounds=new Set()
function validate(samples){
 assert(samples.every(n=>Number.isFinite(n)&&Math.abs(n)<1))
 assert(samples.some(n=>Math.abs(n)>.06))
}
for(let breed=0;breed<9;breed++){
 assert(stepIndex(breed,90)>stepIndex(breed,0))
 for(let g=0;g<4;g++){
  const clip=synth(44100,breed,g,'step')
  validate(clip);validate(synth(48000,breed,g,'land'))
  sounds.add(clip.slice(120,132).join(','))
 }
}
assert.equal(sounds.size,36)
for(const win of [true,false])validate(finishTune(48000,win))
validate(synth(44100,0,0,'hit'))
assert.equal(volumeOf(0),0);assert.equal(volumeOf(NaN),.75);assert.equal(volumeOf(5),1)
const gain=()=>({connect(){},gain:{setTargetAtTime(){}}})
const bus=mixer({createGain:gain,createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),
 sampleRate:48000,createBufferSource:()=>({connect(){},start(){},playbackRate:{}})})
for(let i=0;i<100;i++)bus.contact(0,1,'step')
assert.equal(bus.count(),1)
const race=new Race(),p=race.p,state=listener(p)
p.v=20;p.s=4
assert.equal(contactEvent(state,p,race.course).kind,'step')
p.s=10;p.jump=.5
assert.equal(contactEvent(state,p,race.course),null)
p.jump=0;p.land=.2
assert.equal(contactEvent(state,p,race.course).kind,'land')
race.hit(p)
assert.equal(contactEvent(state,p,race.course).kind,'hit')
assert.equal(contactEvent(state,p,race.course),null)
assert.equal(arrival(race),null)
const duel=new Race(undefined,undefined,1,false,circuits[2],false,null,{mount:5,bots:0})
duel.look2=[1,-1,2,-1,3]
duel.p.done=120;duel.p.rank=2
assert.equal(arrival(duel),null)
Object.assign(duel.p2,{s:end,done:119,rank:1})
const shot=arrival(duel)
assert.equal(shot.who,'J2');assert.equal(shot.gap,1)
assert.equal(shot.pose.p.breed,5);assert.deepEqual(shot.pose.look,duel.look2)
const before=JSON.stringify(duel.racers)
for(const t of [0,100,1300,duration])photoTime(shot.pose,t)
assert.equal(before,JSON.stringify(duel.racers))
console.log('CP15 • Quatro pisos, 36 sons, cache, contatos, chegada do J2 e isolamento da cena OK.')
