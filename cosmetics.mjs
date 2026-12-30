// Coleção permanente por perfil; equipamento individual por montaria.
export const categories=['lenço','sela','rastro']
export const costs=[60,120,180]
export const collection=[
 ['Brisa',0x20d6cf],['Sol',0xffbf35],['Pitanga',0xef466f],['Safira',0x519aff],
 ['Orquídea',0xad7bff],['Folha',0x73db60],['Neve',0xe9fcff],['Brasa',0xf47936]
]
export const defaultLook=()=>[-1,-1,-1]
const valid=(v)=>Number.isInteger(v)&&v>=0&&v<collection.length
export function costumes(raw,count){
 const owned=costs.map((_,c)=>collection.flatMap((_,i)=>Array.isArray(raw?.owned?.[c])&&raw.owned[c].includes(i)?[i]:[]))
 const equipped=Array.from({length:count},(_,m)=>costs.map((_,c)=>{
  const id=raw?.equipped?.[m]?.[c]
  return valid(id)&&owned[c].includes(id)?id:-1
 }))
 return {owned,equipped}
}
export function fit(data,m,c,i,save){
 if(!Number.isInteger(m)||m<0||m>=data.costumes.equipped.length||!Number.isInteger(c)||c<0||c>=costs.length||!(i===-1||valid(i)))return false
 const next=costumes(data.costumes,data.costumes.equipped.length)
 const cost=i===-1||next.owned[c].includes(i)?0:costs[c]
 if(data.coins<cost)return false
 if(cost)next.owned[c].push(i)
 next.equipped[m][c]=i
 const updated={...data,coins:data.coins-cost,costumes:next}
 try{save(JSON.stringify({...updated,version:1}))}catch{return false}
 Object.assign(data,updated)
 return true
}
export const colorOf=i=>valid(i)?collection[i][1]:null
export function preferences(raw){
 return {quality:['auto','low','high'].includes(raw?.quality)?raw.quality:'auto',reduced:raw?.reduced===true,autoGas:raw?.autoGas===true,touchSize:['small','normal','large'].includes(raw?.touchSize)?raw.touchSize:'normal',touchSide:raw?.touchSide==='swapped'?'swapped':'normal'}
}
