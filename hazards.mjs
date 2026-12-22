// Uma única fonte de verdade para os eventos de pista: física, HUD, IA e cenário.
export const hotCrossings=[520,565,610]
export const hasEvents=course=>course.cup==='brasa'||course.cup==='vendaval'
export function hazard(id,i,time){
 const d=hotCrossings[i],phase=((time+i*1.1)%4+4)%4
 const warning=phase>=2.35&&phase<3.15,active=phase>=3.15
 if(id==='fornos'||id==='coroa'&&i===2)return {kind:'bellows',d,x:3.75,warning,active}
 if(id==='mina')return {kind:'cart',d,x:3.85+1.6*Math.sin(time*1.7+i*2.1),warning:true,active:true}
 if(id==='observatorio'){
  // O lado protegido permanece estável durante meio ciclo; o marcador mostra o alvo.
  const side=Math.floor((time+i*1.65)/3.4)%2?1:-1
  return {kind:'wind',d,x:3.9+side*1.85,side,warning:true,active:true}
 }
 if(id==='coroa'&&i===1)return {kind:'ferry',d,x:3.85+1.35*Math.sin(time*1.25+i*1.7),warning:true,active:true}
 if(id==='lua')return {kind:'platform',d,x:[2.6,5,3.7][i],warning:true,active:true}
 if(id==='coroa')return {kind:'roof',d,x:3.75,warning:true,active:true}
 return {kind:'float',d,x:3.75,warning:true,active:true}
}
export function hazardPass(h,r){
 const air=r.jump>0&&r.h>.25
 switch(h.kind){
  case 'bellows':return !h.active||air
  case 'cart':return Math.abs(r.x-h.x)>1.45||air
  case 'wind':return Math.abs(r.x-h.x)<=1.45
  case 'ferry':return Math.abs(r.x-h.x)<=1.35||air
  case 'platform':return air&&Math.abs(r.x-h.x)<=1.7
  default:return air
 }
}
export const hazardTarget=h=>h.kind==='cart'?(h.x<3.85?6.1:1.7):h.x
export const hazardJump=h=>h.kind==='bellows'?h.active:!['wind','ferry'].includes(h.kind)
export function hazardMessage(id,h){
 switch(h.kind){
  case 'bellows':return h.active?'Fole ativo • Salte!':h.warning?'Fole vai disparar!':'Fole livre • Acelere!'
  case 'cart':return h.x<3.85?'Vagonete à esquerda →':'← Vagonete à direita'
  case 'wind':return h.side<0?'← Vento • Alinhe no verde':'Vento • Alinhe no verde →'
  case 'platform':return 'Plataforma lunar • Alinhe e salte!'
  case 'ferry':return 'Balsa móvel • Siga o anel!'
  case 'roof':return 'Toldos da coroa • Salte!'
  default:return 'Carro alegórico • Salte no vão!'
 }
}
export const hazardLoss=h=>({bellows:'Rajada do forno!',cart:'Vagonete!',float:'Perdeu a alegoria!',wind:'Vento contrário!',platform:'Perdeu a plataforma!',roof:'Toldos: salto perdido!',ferry:'Balsa: perdeu o alinhamento!'})[h.kind]
