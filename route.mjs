// Todos os caminhos usam a mesma coordenada de progresso entre a entrada e a saída.
export const gate=490, merge=640, split=0.7, windowTime=.22
export const breeds=[
 {name:'Pingo',kind:'Capivara',note:'Equilíbrio em toda a pista',speed:1,accel:1,turn:1,lost:.30},
 {name:'Faísca',kind:'Cutia',note:'Arrancada forte e curvas ágeis',speed:.98,accel:1.12,turn:1.05,lost:.33},
 {name:'Mandacaru',kind:'Tatu',note:'Velocidade e resistência a impactos',speed:1.02,accel:.94,turn:.95,lost:.24},
 {name:'Aruá',kind:'Caracol',note:'Casco ágil nas curvas fechadas',speed:.98,accel:.94,turn:1.10,lost:.27},
 {name:'Braseiro',kind:'Lobo-guará',note:'Veloz nas retas longas',speed:1.04,accel:.94,turn:.95,lost:.30},
 {name:'Quica',kind:'Canguru',note:'Salto alto e arrancada rápida',speed:.98,accel:1.06,turn:.95,lost:.33,height:1.12},
 {name:'Jurema',kind:'Perereca',note:'Patas de folha e saltos altos',speed:.98,accel:1.06,turn:1,lost:.36,height:1.12},
 {name:'Biruta',kind:'Ema',note:'Cauda em leque e saltos altos',speed:1,accel:1,turn:1,lost:.36,height:1.12},
 {name:'Trovão',kind:'Anta',note:'Velocidade e resistência, curvas exigentes',speed:1.04,accel:.88,turn:.90,lost:.24}
]
// IDs das montarias fazem parte das copas salvas.
export const stableOrder=[0,1,2,5,3,4,6,7,8]
export const prices=[0,0,0,160,220,120,260,180,320]
export const ratings=[[3,3,3,3,3],[2,5,4,2,2],[4,2,2,2,5],[2,2,5,2,4],[5,2,2,3,3],[2,4,2,5,2],[2,4,3,5,1],[3,3,3,5,1],[5,1,1,3,5]]
const smooth=v=>{let t=Math.min(1,Math.max(0,v));return t*t*(3-2*t)}
export function road(d,path,id){
 d=(d%900+900)%900
 if(!path||d<gate||d>merge)return [0,0]
 let lateral=smooth((d-gate)/31)*smooth((merge-d)/31)
 if(id==='observatorio')return [5.5*lateral,2.4*lateral]
 if(id==='lua')return [5.4*lateral,6.6*lateral]
 if(id==='coroa')return [6.5*lateral,6*lateral]
 if(id==='fornos')return [5*lateral,1.5*lateral]
 if(id==='mina')return [4.8*lateral,-1.25*lateral]
 if(id==='carnaval')return [6*lateral,4.2*lateral]
 if(id==='vila')return [4*lateral,-.65*lateral]
 if(id==='mangue')return [3.5*lateral,.6*lateral]
 if(id==='queda')return path===1?[4*lateral,7*lateral]:[10*lateral,-1.2*lateral]
 if(id==='pomar')return [3*lateral,4.2*lateral]
 if(id==='porto')return [5*lateral,-1.15*lateral]
 return path===1?[2*lateral,3.3*smooth((d-gate)/19)*smooth((merge-d)/26)]:[12*lateral,-1.6*lateral]
}
export function advance(d,path,id){
 // 120 m de referência equivalem a 95 m nos toldos e 155 m na rua de baixo.
 if(!path||d<500||d>=620)return 1
 if(id==='observatorio')return 1.19
 if(id==='lua')return 1.23
 if(id==='coroa')return 1.25
 if(id==='fornos')return 1.15
 if(id==='mina')return 1.17
 if(id==='carnaval')return 1.20
 if(id==='vila')return 1.14
 if(id==='mangue')return 1.18
 if(id==='queda')return path===1?1.26:.8
 if(id==='pomar')return 1
 if(id==='porto')return 120/99
 return path===1?120/95:120/155
}
export function lane(path,d){
 if(d<gate||d>=merge)return [-6.55,6.55]
 return path?[split+.55,6.55]:[-6.55,split-.55]
}
