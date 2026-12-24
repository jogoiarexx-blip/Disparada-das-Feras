import {surfaceAt} from './surfaces.mjs'
// Frequência do corpo, ruído, duração relativa e espaçamento das passadas.
// A cadência segue a distância percorrida. Parar a física interrompe o ritmo.
const voices=[
 [119,.36,1,3.14], [207,.47,.73,2.65], [94,.43,1.23,3.65],
 [72,.85,1.52,4.62], [144,.33,.9,2.91], [102,.23,1.16,7.55],
 [187,.52,.84,7.31], [223,.25,.72,2.46], [65,.29,1.41,4.03]
]
const timbres=[[.94,370,.53],[1.21,537,.22],[1.08,815,.36],[1.42,1220,.17]]
export const volumeOf=value=>Number.isFinite(value)?Math.max(0,Math.min(1,value)):.75
export function stepIndex(breed,distance){
 return Math.floor(distance/voices[breed][3])
}
export function synth(rate,breed,ground,kind){
 const [pitch,noise,length]=voices[breed], [ratio,harmonic,grit]=timbres[ground]
 const hit=kind==='hit',land=kind==='land',slide=breed===3&&!hit
 const duration=hit?.27:land?.18:.092*length
 const samples=new Float32Array(Math.ceil(rate*duration))
 let seed=(1+breed)*379+ground,low=0,phase=0
 const freq=hit?71:pitch*ratio*(land?.72:1)
 for(let i=0;i<samples.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const t=i/rate,q=t/duration,n=seed/2147483648-1
  low+=(n-low)*(slide?.09:.32)
  phase+=6.2831853*freq*(1.22-.51*q)/rate
  const thud=Math.sin(phase)*Math.exp(-6*q)
  const snap=Math.sin(6.2831853*t*harmonic)*Math.exp(-q*(ground===1?5:10))
  const sand=(low*noise+(n-low)*grit)*Math.exp(-q*(slide?2.5:7))
  const out=hit?.52*thud+.68*n*Math.exp(-q*9)+.32*low*Math.exp(-3*q):
    (slide?.14:.46)*thud+(slide?.04:.19)*snap+sand*(land?.8:.57)
  samples[i]=Math.tanh(out)*Math.min(1,t*1400,(1-q)*20)
 }
 return samples
}
export function finishTune(rate,podium){
 const sequence=podium?[392,493.88,587.33,783.99]:[329.63,392,493.88]
 const data=new Float32Array(Math.ceil(rate*1.1))
 for(let i=0;i<data.length;i++){
  let v=0
  for(let k=0;k<sequence.length;k++){
   const t=i/rate-.135*k
   if(t<0)continue
   const phase=t*sequence[k]*Math.PI*2
   v+=.31*Math.min(1,t*120)*Math.exp(-6*t)*(Math.sin(phase)+.23*Math.sin(phase*2)+.16*Math.sin(phase*.5))
  }
  data[i]=v*Math.min(1,(data.length-i)/(rate*.06))
 }
 return data
}
// O mesmo buffer mono é reutilizado por todos os corredores.
export function mixer(ctx){
 const output=ctx.createGain(),cache=new Map()
 output.connect(ctx.destination)
 function play(key,make,level,side=0,rate=1){
  if(!cache.has(key)){
   const samples=make()
   const buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate)
   buffer.getChannelData(0).set(samples);cache.set(key,buffer)
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain()
  src.buffer=cache.get(key);src.playbackRate.value=rate
  src.connect(gain);gain.gain.value=level
  if(side&&ctx.createStereoPanner){
   const pan=ctx.createStereoPanner();pan.pan.value=side*.52;gain.connect(pan);pan.connect(output)
  }else gain.connect(output)
  src.start()
 }
 return {
  output,level(value){output.gain.setTargetAtTime(volumeOf(value),ctx.currentTime,.012)},
  contact(breed,ground,kind,side=0,beat=0){
   const key=kind==='hit'?'impact':[breed,ground,kind].join('/')
   play(key,()=>synth(ctx.sampleRate,kind==='hit'?0:breed,kind==='hit'?0:ground,kind),
    (kind==='hit'?.48:kind==='land'?.35:.18)*(side?.73:1),side,beat%2?1.035:.985)
  },
  finish(podium){play('finish'+podium,()=>finishTune(ctx.sampleRate,podium),.52)},
  count:()=>cache.size
 }
}
export function listener(r){
 return {s:r.s,slow:r.slow,recovery:r.recovery,land:r.land}
}
export function contactEvent(state,r,course){
 const beat=stepIndex(r.breed,r.s)
 const kind=r.slow>state.slow||r.recovery>state.recovery?'hit':
   r.land>state.land?'land':beat!==stepIndex(r.breed,state.s)?'step':''
 state.s=r.s;state.slow=r.slow;state.recovery=r.recovery;state.land=r.land
 if(!kind||r.done||kind==='step'&&(r.v<3||r.jump||r.recovery||r.land))return null
 return {kind,ground:surfaceAt(course.id,r.s,r.path),beat}
}
