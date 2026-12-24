// Cada bit representa uma estrela já paga. Os IDs permanecem estáveis
// mesmo se a ordem das pistas no menu mudar.
const goal=(label,key,target=1)=>({label,key,target})
const place=n=>goal(n===1?'Vença a corrida':'Termine entre os '+n+' primeiros','rank',n)
const drift=n=>goal('Complete '+n+' derrapagens','drifts',n)
const pads=n=>goal('Passe por '+n+' faixas de turbo','pads',n)
const charge=n=>goal('Use '+n+' turbos de fôlego','charges',n)
const clean=goal('Faça uma volta limpa','cleanLaps')
const smash=goal('Rompa uma barreira com turbo','breaks')
const shortcut=label=>goal(label,'shortcuts')
const cross=(label,n)=>goal(label,'cleared',n)
export const goals={
 feira:[pads(3),shortcut('Surfe até os toldos'),place(5)],
 pomar:[charge(3),cross('Acerte 4 rampas',4),shortcut('Encadeie as 3 rampas')],
 porto:[drift(2),shortcut('Cruze as 3 balsas em sequência'),place(4)],
 vila:[pads(5),shortcut('Saia da calha pelo centro'),clean],
 mangue:[smash,cross('Passe por 4 raízes sem impacto',4),place(4)],
 queda:[drift(3),shortcut('Suba na coluna de vento'),place(3)],
 fornos:[charge(5),cross('Vença 4 travessias de foles',4),clean],
 mina:[pads(6),shortcut('Evite os 3 vagonetes em sequência'),place(3)],
 carnaval:[smash,cross('Salte sobre 5 alegorias',5),place(2)],
 observatorio:[drift(4),cross('Atravesse 4 anéis protegidos',4),clean],
 lua:[charge(6),cross('Acerte 5 plataformas',5),place(2)],
 coroa:[smash,shortcut('Domine as 3 travessias seguidas'),place(1)]
}
export const prize=10
export const stars=mask=>(mask&1)+((mask>>1)&1)+((mask>>2)&1)
export function loadMissions(raw){
 return Object.fromEntries(Object.keys(goals).map(id=>{
  const v=raw?.[id]
  return [id,Number.isInteger(v)&&v>=0&&v<=7?v:0]
 }))
}
export function progress(id,p){
 return goals[id].map(({key,label,target})=>{
  const rank=key==='rank',current=p[key]||0
  const reached=rank?!!p.done&&current>0&&current<=target:current>=target
  return {label,reached,count:rank?'':Math.min(current,target)+'/'+target}
 })
}
export function collect(data,race){
 const id=race.course?.id,p=race.p
 if(!goals[id]||!p.done||!Number.isFinite(p.s)||p.s<2700||race.practice||race.trial||race.p2)return null
 const rows=progress(id,p),before=data.missions[id]
 const mask=rows.reduce((a,g,j)=>g.reached?a|(1<<j):a,before)
 data.missions[id]=mask
 const earned=mask^before,bonus=prize*stars(earned)
 data.coins+=bonus
 return {rows,before,earned,bonus}
}
