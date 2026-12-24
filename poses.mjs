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

// Transferência de peso por espécie. A inclinação antecipa a curva
// em 4 m sem aplicar força, alterar o salto ou mover a câmera.
export function posture(r,p,t,bend=0,reduced=false){
 const {amp,air,lean,ready,squash,impact,run}=p
 const load=amp*(1-air)
 const turn=cap(lean+cap(bend,-1,1)*load*.092,-.46,.46)
 const breathe=reduced?0:(1-amp)*Math.sin(3*t+r.breed)
 const dash=r.boost?load:0
 const stride=load*Math.sin(run)
 const low=ready*.065+squash*.06
 let pitch=0,drop=0,yaw=0,stretch=0,stance=0
 switch(r.breed){
  case 0: pitch=.034*stride-.08*ready;yaw=.16*ready*Math.sin(t*10);break
  case 1: pitch=-.14*dash+.055*stride;stretch=.055*dash;drop=low;break
  case 2: stance=.14*ready+.06*squash;drop=low;pitch=-.14*impact;break
  case 3: pitch=.04*breathe;stretch=.045*stride;break
  case 4: pitch=.085*stride-.16*dash;stretch=.09*air+.065*dash;break
  case 5: pitch=.12*air-.09*ready;drop=.07*ready;break
  case 6: drop=1.5*low+.055*load*(1+Math.cos(run));stretch=.1*air;stance=.1*ready;break
  case 7: yaw=.09*stride;pitch=.12*air-.08*dash;break
  case 8: pitch=-.2*ready-.15*dash+.18*impact;drop=low;stance=.08*ready;break
 }
 return {turn,drop,pitch,yaw,stretch,stance,breath:breathe*.016}
}
