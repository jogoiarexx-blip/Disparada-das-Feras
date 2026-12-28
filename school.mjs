// Os exercícios usam a física da corrida e os obstáculos reais da pista.
import {gate,breeds} from './route.mjs'
export const lessons=[
 {title:'Curva perfeita',track:0,start:76,x:3.5,target:130,goal:'Solte a derrapagem para ganhar 15 de fôlego.'},
 {title:'Salto sobre a caixa',track:1,start:191,x:0,target:251,goal:'Passe por cima da caixa no Pomar Suspenso.'},
 {title:'Defesa com casca',track:0,start:315,x:0,target:375,goal:'Use a casca de jatobá antes do impacto.'},
 {title:'Onda de vento',track:0,start:438,x:3.5,target:gate,goal:'Surfe o estouro da fruta até os toldos.'}
]
export const marks=mask=>lessons.filter((_,i)=>mask&(1<<i)).length
export function nextLesson(mask,from=-1){
 for(let n=1;n<=4;n++){
  const i=(from+n)%4
  if(!(mask&(1<<i)))return i
 }
 return -1
}
export function beginLesson(race,id,attempt){
 const d=lessons[id],p=race.p
 Object.assign(p,{s:d.start,x:d.x,v:20*breeds[p.breed].speed,item:id===2?2:0})
 race.coach={id,attempt,wait:false,held:false,ok:false,judged:false,reason:'',end:d.target+(id===3?45:14)}
 if(id===3&&attempt>=3)race.guide={s:d.start+2,x:-1.7,dx:0,h:0,path:0}
}
// O relógio, as partículas e a simulação param juntos no primeiro salto guiado.
export function waitForJump(race,jump){
 const c=race.coach
 if(!c||c.id!==3||c.attempt!==1||c.held)return false
 const p=race.p
 if((gate-p.s)/p.v>.20||p.jump||p.s>=gate)return false
 if(!jump)return c.wait=true
 c.held=true
 return c.wait=false
}
export function lessonStep(race,dt,input){
 const c=race.coach,p=race.p,d=lessons[c.id]
 if(race.guide)race.guide.s+=20*breeds[p.breed].speed*dt
 // Só liberar os comandos relevantes. A direção é guiada nas aulas de precisão.
 race.tick(dt,{gas:true,steer:c.id===0?input.steer:0,drift:c.id===0&&input.drift,
  item:c.id===2&&input.item,jump:c.id!==0&&input.jump})
 const left=d.target-p.s
 if(c.id===0){
  if(p.drifts>0){c.ok=true;c.end=Math.min(c.end,p.s+12)}
  if(!c.ok)c.reason='Segure a direção com a derrapagem por 0,6 s e solte no verde.'
 }else if(c.id===3){
  c.ok=p.surfs>0&&p.shortcuts>0
  c.reason=p.routeHint.includes('Cedo')?'Você saltou cedo. Espere a faixa ficar verde.':'Salte quando o anel da fruta estiver quase fechado.'
 }else if(!c.judged&&left< -1){
  c.judged=true
  c.ok=c.id===1?p.clean&&!!p.jump:p.clean&&p.shield>0&&!p.armor
  c.reason=c.id===1?(p.airTime>.4?'Muito cedo. Espere o verde para saltar.':'Salte um pouco antes da caixa.'):'Ative a casca antes da caixa e mantenha as patas no chão.'
 }
 if(p.s>=c.end&&!p.done){p.done=race.time;race.finishers.push(p)}
}
export function cueFor(race,device){
 const c=race.coach,p=race.p,d=lessons[c.id],left=d.target-p.s,eta=left/p.v
 const [jump,item,drift]=device==='touch'?['↑','Toque na casca','Segure ←']:device==='pad'?['A','X','RB + ←']:['Espaço','E','Shift + ←']
 const progress=Math.max(0,Math.min(1,(p.s-d.start)/(d.target-d.start)))
 if(c.ok)return [['Curva perfeita! +15 de fôlego','Salto limpo!','Impacto bloqueado!','Você surfou a onda!'][c.id],1,true]
 if(c.id===0)return p.drift>.55?['Solte agora!',1,true]:[drift+' • Segure até o verde',p.drift/.55,false]
 if(left<0)return [p.slow?'Impacto!':'Fim do trecho',1,false]
 if(c.id===2)return p.armor?['Casca ativa • Aguarde o impacto',progress,true]:[item+' • Ative a defesa',progress,true]
 if(p.jump)return ['No ar',progress,false]
 if(c.wait)return [jump+' • Salte para continuar',1,true]
 const green=c.id===1?eta<=.46&&eta>.12:eta<=.20
 return [green?jump+' • Salte agora!':c.id===3&&race.guide?'Supere o fantasma • Aguarde o verde':'Aguarde o verde • '+Math.ceil(left)+' m',progress,green]
}
