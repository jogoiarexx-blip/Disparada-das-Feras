// Uma única fonte de verdade para os eventos de pista: física, HUD e cenário.
export const hotCrossings=[520,565,610]
export function hazard(id,i,time){
 const phase=((time+i*1.1)%4+4)%4
 const warning=phase>=2.35&&phase<3.15,active=phase>=3.15
 if(id==='fornos')return {d:hotCrossings[i],x:3.75,warning,active}
 if(id==='mina')return {d:hotCrossings[i],x:3.85+1.6*Math.sin(time*1.7+i*2.1),warning:true,active:true}
 return {d:hotCrossings[i],x:3.75,warning:true,active:true}
}
export function hazardMessage(id,h){
 if(id==='fornos')return h.active?'Fole ativo • Salte!':h.warning?'Fole vai disparar!':'Fole livre • Acelere!'
 if(id==='mina')return h.x<3.85?'Vagonete à esquerda →':'← Vagonete à direita'
 return 'Carro alegórico • Salte no vão!'
}
