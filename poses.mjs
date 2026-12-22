// Ciclos por espécie: índices de patas dianteiras/traseiras e lados.
// Somente apresentação; não muda colisões, velocidade, salto ou recordes.
const gaits=[
 {cadence:1.0,stride:.86,bounce:.12,phase:[0,Math.PI,Math.PI,0]},
 {cadence:1.19,stride:1.03,bounce:.16,phase:[0,.75,Math.PI,Math.PI+.75]},
 {cadence:.86,stride:.76,bounce:.08,phase:[0,Math.PI,Math.PI,0]},
 {cadence:.68,stride:.31,bounce:.035,phase:[0,Math.PI,Math.PI,0]},
 {cadence:1.08,stride:1.13,bounce:.15,phase:[0,.6,Math.PI,Math.PI+.6]},
 {cadence:.83,stride:1,bounce:.2,phase:[0,0,Math.PI,Math.PI]},
 {cadence:.83,stride:.88,bounce:.21,phase:[0,0,Math.PI,Math.PI]},
 {cadence:1.28,stride:1.18,bounce:.13,phase:[0,Math.PI]},
 {cadence:.78,stride:.73,bounce:.11,phase:[0,Math.PI,Math.PI,0]}
]
const cap=(v,a,b)=>Math.max(a,Math.min(b,v))
export function pose(r,t,count){
 const g=gaits[r.breed]||gaits[0],amp=cap(r.v/10,0,1),run=r.s*g.cadence+r.id
 const ready=count>0?cap(1-count/3,0,1):0,lean=cap(r.dx/9,-1,1)*(r.drift?.39:.24)
 const land=cap(r.land/.2,0,1),squash=Math.sin(Math.PI*land),impact=r.slow?Math.sin(Math.PI*cap(r.slow/.53,0,1)):0
 const air=r.jump?Math.sin(Math.PI*cap(r.jump/Math.max(.01,r.air),0,1)):0
 const win=!!r.done&&r.rank===1,lose=!!r.done&&!win
 return {g,run,amp,ready,lean,squash,impact,air,win,lose,
  crouch:.12*ready+.17*squash,
  bounce:Math.abs(Math.sin(run))*g.bounce*amp+.045*Math.sin(t*4+r.id),
  stride:g.stride*(r.boost?1.19:1)}
}
export function footPose(p,i,r){
 const phase=p.run+(p.g.phase[i]||0),side=i%2?1:-1,front=i>=2
 return {height:.66+r.h+p.amp*.23*Math.max(0,Math.cos(phase))-.42*p.crouch,
  x:r.jump?(front?-.8:.67)*Math.min(1,r.jump*7):Math.sin(phase)*p.amp*p.stride,
  z:side*(r.jump?.24:.045)+p.lean*.33}
}
