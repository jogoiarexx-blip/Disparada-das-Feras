import assert from 'node:assert/strict'
import {circuits} from './circuits.mjs'
import {layout} from './scene.js'
import {Race,L} from './race.mjs'
import {districts,sector,climateMode,exposure} from './passages.mjs'
import {fronts,propsMaterial} from './graphics.js'
import {density,createWeather} from './weather.mjs'
import {pose,posture} from './poses.mjs'
assert.deepEqual(Object.keys(districts),circuits.map(c=>c.id))
assert.equal(new Set(Object.values(districts).map(x=>x[0])).size,12)
assert.equal(climateMode('neve'),'auto')
const field=createWeather(propsMaterial),geo=field.mesh.geometry
for(const c of circuits){
 const g=layout(c)
 let bank=0
 for(let s=0;s<L;s+=.5){
  const {p,rt}=g.frame(s),b=g.frame(s).bank
  bank=Math.max(bank,Math.abs(b))
  assert(Math.abs(b)<=.081)
  if(s<40||s>=884||s>=490&&s<=640)assert.equal(Math.abs(b),0)
  const at=g.at(s,5)
  assert.equal(at.x,p.x+5*rt.x);assert.equal(at.z,p.z+5*rt.z)
  assert(Math.abs(at.y-p.y-5*b)<1e-6)
  assert.equal(sector(s+L),sector(s))
 }
 assert(bank>.012,c.id)
 assert.equal(exposure(200),1)
 assert.equal(exposure(802),1)
 assert.equal(exposure(0),0)
 for(const climate of ['auto','calm','intense'])for(const reduced of [true,false]){
  const front=fronts(c,8,reduced,climate,200)
  const opts={climate,reduced,quality:'high'}
  const count=density(front,opts,false,1)
  assert.equal(count===0,reduced||climate==='calm')
  assert(density(front,opts,true,1)<=54&&count<=144)
  if(reduced)assert.deepEqual(front,fronts(c,95,reduced,climate,0))
  if(!reduced&&climate==='intense')assert(front.strength>=.8)
  field.step(c.id,8,200,front,count)
  assert.equal(field.mesh.geometry,geo)
  assert.equal(field.mesh.material,propsMaterial)
  assert.equal(geo.drawRange.count,count*6)
  assert(geo.attributes.position.array.every(Number.isFinite))
 }
}
const signatures=new Set()
for(let i=0;i<9;i++){
 const r=new Race(undefined,undefined,i).p
 const frames=[]
 for(const props of [{v:0},{v:20,dx:3,boost:1},{jump:.35,air:.7,h:2},{jump:0,h:0,land:.11}]){
  Object.assign(r,props)
  const p=pose(r,1,r.v?0:.4)
  const q=posture(r,p,1,.8)
  assert(Object.values(q).every(Number.isFinite))
  if(r.v&&!r.jump)assert(q.turn>posture(r,p,1,0).turn)
  frames.push(q)
 }
 signatures.add(JSON.stringify(frames))
}
assert.equal(signatures.size,9)
console.log('CP14 • 12 inclinações, 24 passagens, três climas, malha reutilizada e nove posturas OK.')
