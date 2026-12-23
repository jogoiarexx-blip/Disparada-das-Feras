// As coroas são desbloqueadas e equipadas separadamente em cada fera.
export const crowns=[['Cobre',0xe68a51,3],['Prata',0xb2edff,10],['Ouro',0xffc52e,20]]
export const tier=xp=>crowns.filter(c=>xp>=c[2]).length
export function mastery(raw,count){
 return Array.from({length:count},(_,i)=>{
  const entry=raw?.[i]
  const xp=Number.isSafeInteger(entry?.xp)&&entry.xp>=0?Math.min(entry.xp,999999):0
  const crown=Number.isInteger(entry?.crown)&&entry.crown>=0&&entry.crown<tier(xp)?entry.crown:-1
  return {xp,crown}
 })
}
export function earn(data,race){
 const p=race.p,entry=data.mastery?.[p.breed]
 if(!entry||!p.done||race.trial||race.practice||race.p2)return
 const prev=tier(entry.xp),gain=3+Number(p.rank<=3)+Number(p.cleanLaps>0)+Number(p.breaks>0)
 entry.xp=Math.min(999999,entry.xp+gain)
 return {gain,unlocked:tier(entry.xp)>prev?crowns[prev][0]:null}
}
export function equipCrown(data,m,id,save){
 if(!Number.isInteger(m)||!data.mastery[m]||!Number.isInteger(id)||id< -1||id>=tier(data.mastery[m].xp))return false
 const next=mastery(data.mastery,data.mastery.length)
 next[m].crown=id
 try{save(JSON.stringify({...data,mastery:next,version:1}))}catch{return false}
 data.mastery=next
 return true
}
