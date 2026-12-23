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
  bounce:(r.breed===6?(1-Math.cos(run))*.5:Math.abs(Math.sin(run)))*g.bounce*amp*(1-air)+.045*Math.sin(t*4+r.id)*(1-amp),
  stride:g.stride*(r.boost?1.19:1)}
}
export function footPose(p,i,r){
 const phase=p.run+(p.g.phase[i]||0),side=i%2?1:-1,front=i>=2
 const lift=Math.max(0,Math.cos(phase)),weight=1-p.air
 const tuck=(r.breed===6&&!front?1.18:.8)*Math.min(1,r.jump*7)
 const brace=side*p.lean*.14*weight
 return {height:.66+r.h+p.amp*.23*lift*weight-.42*p.crouch-brace+.14*p.air,
  x:r.jump?(front?-1:.84)*tuck:Math.sin(phase)*p.amp*p.stride*(1-.24*p.squash),
  z:side*(r.jump?.24:.045+(r.breed===2?.26:.09)*p.ready)+p.lean*.33}
}

// Movimento secundário acompanha a passada sem deslocar a câmera.
export function motion(breed,p,t){
 const {amp,air,lean,ready,squash,run,impact}=p
 const push=amp*(1-air),swing=Math.sin(run-.5)*push
 const settle=.035*Math.sin(t*3.1+breed)*(1-amp)
 switch(breed){
  case 0:return [.09*swing+.14*ready,.08*swing,.14*air]
  case 1:return [-.24*ready-.2*air+.12*swing,lean*.9,.08*Math.sin(t*8)]
  case 2:return [.11*squash+.044*swing,-lean*.3,-lean*.65]
  case 3:return [0,-lean*.2,run*.69+.05*Math.sin(t*2)]
  case 4:return [-.4*air+.21*swing+.08*Math.sin(t*3),1.3*lean+.3*Math.sin(t*5),0]
  case 6:return [-.34*air+.22*squash,.17*swing,lean*.8]
  case 8:return [.18*ready+.15*swing-.3*impact,lean*.6,settle]
  default:return [settle,0,0]
 }
}
