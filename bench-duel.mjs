import {createWorld} from './scene.js'
import {Race} from './race.mjs'
import {circuits} from './circuits.mjs'
globalThis.innerWidth=1363;globalThis.innerHeight=936;globalThis.devicePixelRatio=1;globalThis.window={addEventListener(){}}
globalThis.document={createElement:()=>({style:{},getContext:k=>k==='2d'?{fillText(){},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}:null})}
const world=createWorld({appendChild(){}})
const pair=new Race(world.setCourse(circuits[0]).curve,()=>{},0,false,circuits[0],false,null,{mount:1,bots:6})
world.clean()
for(const s of [0,100,490]){
 for(let q of pair.racers)q.s=s+q.id*2
 const times=[]
 for(let i=0;i<20;i++){
  const start=performance.now()
  world.draw(pair,i/60,0,1/60)
  times.push(performance.now()-start)
 }
 console.log(s,times.slice(5).sort((a,b)=>a-b)[7],world.stats())
}
