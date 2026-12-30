import {createWorld} from './scene.js'
import {Race} from './race.mjs'
import {circuits} from './circuits.mjs'
globalThis.innerWidth=1363;globalThis.innerHeight=936;globalThis.devicePixelRatio=1;globalThis.window={addEventListener(){}}
globalThis.document={createElement:()=>({style:{},getContext:k=>k==='2d'?{fillText(){},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}:null})}
const world=createWorld({appendChild(){}})
// Tempo de desenho em CPU. Medir com a mesma versão de Node e sem npm test em paralelo.
for(const [i,s] of [[0,0],[0,178],[3,151],[7,207],[11,490],[0,0]]){
 const c=circuits[i],g=world.setCourse(c)
 const r=new Race(g.curve,undefined,0,false,c,false,null,{mount:1,bots:6})
 for(const q of r.racers){q.s=s+q.id*2;q.v=20}
 world.clean()
 world.resetSamples()
 // Simula carga contínua para medir a projeção no limite inferior.
 if(process.argv.includes('--slow'))for(let k=0;k<100;k++)world.sampleFrame(.04)
 const times=[]
 for(let j=0;j<50;j++){
  const t=performance.now()
  world.draw(r,1+j/60,0,1/60)
  if(j>=10)times.push(performance.now()-t)
 }
 times.sort((a,b)=>a-b)
 const stats=world.stats()
 console.log(c.id,s,'escala',stats.scale,'p50',times[19].toFixed(2),'p95',times[37].toFixed(2),'ms',stats.coreTriangles+stats.detailTriangles,'triângulos de cenário')
}
