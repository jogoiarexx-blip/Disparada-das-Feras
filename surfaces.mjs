import {gate,merge} from './route.mjs'
import {sector,span} from './passages.mjs'

// Os quatro índices também selecionam canais da textura compactada e timbres.
export const surfaces=['Terra','Madeira','Pedra','Mosaico']
const courses={
 feira:[0,1],pomar:[0,1],porto:[1,1],vila:[2,3],mangue:[1,1],queda:[2,3],
 fornos:[2,2],mina:[2,1],carnaval:[3,1],observatorio:[3,3],lua:[2,3],coroa:[3,3]
}
export function surfaceAt(id,d,path=0){
 const s=(d%900+900)%900
 if(s>=gate&&s<merge){
  if(id==='queda'&&path===2)return 0
  if(path||id==='feira'||id==='pomar')return courses[id][1]
 }
 return courses[id][0]
}
// A sombra da cobertura e os fachos são calculados na montagem dos setores.
export function roadLight(id,s){
 const d=sector(s),covered=d>=0&&d<span
 const night=['coroa','lua','observatorio'].includes(id)
 const fire=['mina','fornos','carnaval'].includes(id)
 const cool=['vila','queda','porto'].includes(id)||night
 const tunnel=covered&&['mina','fornos','vila','mangue'].includes(id)
 const angle=covered?Math.PI*(d%8)/8:Math.PI*((s+18)%36)/36
 const intensity=covered?(tunnel?.52:.24):night||fire||id==='vila'?.24:.09
 const pool=intensity*Math.pow(Math.cos(angle),covered?4:18)
 const shade=tunnel?.63:covered?.87:.94
 return [shade+pool*(cool?.34:1.15),shade+pool*(id==='fornos'?.52:.91),shade+pool*(cool?1.45:fire?.28:.55)]
}
