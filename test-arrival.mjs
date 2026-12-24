// Fluxo completo de três voltas com relógio controlado e canvas por CPU.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {profileKey} from './cup.mjs'
let now=0,queue=[],writes=0
const noop=()=>{},ctx={fillText:noop,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:noop,
 clearRect:noop,lineTo:noop,beginPath:noop,closePath:noop,arc:noop,fill:noop,stroke:noop}
const element=()=>({classList:{toggle:noop,add:noop,remove:noop},querySelector:()=>element(),style:{setProperty:noop},children:[],appendChild:noop,
 setAttribute:noop,getContext:k=>k==='2d'?ctx:null,blur:noop,hidden:true,lastChild:{}})
const all=new Map(Array.from(readFileSync(new URL('index.html',import.meta.url),'utf8').matchAll(/\bid="([^"]+)"/g),m=>[m[1],element()]))
const el=id=>all.get(id)
el('shade').children=['result','paused','failed'].map(id=>Object.assign(el(id),{id}))
const saved=new Map([['ferasOptions','{"autoGas":true}']])
Object.assign(globalThis,{innerWidth:400,innerHeight:224,devicePixelRatio:1,
 window:{addEventListener:noop},document:{getElementById:el,querySelector:element,querySelectorAll:s=>s==='.again'?[el('advance')]:[],body:element(),createElement:element,addEventListener:noop},
 localStorage:{getItem:k=>saved.get(k),setItem(k,v){if(k===profileKey)writes++;saved.set(k,v)}},
 matchMedia:()=>({matches:false}),requestAnimationFrame:f=>queue.push(f),performance:{now:()=>now}})
function frame(dt=250){
 now+=dt
 const tasks=queue;queue=[]
 for(const task of tasks)task(now)
}
await import('./game.js')
el('course').onclick();frame();frame()
assert(!el('visit').hidden&&el('failed').hidden)
el('visitRun').onclick()
for(let i=0;i<1400&&el('finishStage').hidden;i++)frame()
assert(!el('finishStage').hidden)
const result=saved.get(profileKey)
assert(JSON.parse(result).coins>=30)
assert(JSON.parse(result).mastery[0].xp>=3)
el('skipPhoto').onclick()
assert(!el('result').hidden&&el('finishStage').hidden)
for(let i=0;i<3;i++){
 el('reviewPhoto').onclick()
 assert(!el('finishStage').hidden)
 for(let j=0;j<12;j++)frame()
 assert(!el('result').hidden&&el('finishStage').hidden)
 assert.equal(saved.get(profileKey),result)
}
assert.equal(writes,1)
el('advance').onclick()
assert(!el('hud').hidden&&el('shade').hidden)
console.log('CP15 • Passeio, corrida completa, gravação única, pular, três reprises e nova largada OK.')
