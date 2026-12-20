import {circuits} from './circuits.mjs'
import {breeds} from './route.mjs'

export const points=[12,9,7,5,4,3,2,1]
export const profileKey='ferasBrisa1'
export function profile(raw,legacy){
 const data={records:[Number(legacy)>0&&Number.isFinite(+legacy)?+legacy:0,0,0],coins:0,cup:null,bestPlace:0}
 let save
 try{save=JSON.parse(raw)}catch{return data}
 if(!save||save.version!==1)return data
 if(Number.isSafeInteger(save.coins)&&save.coins>=0)data.coins=save.coins
 if(Number.isInteger(save.bestPlace)&&save.bestPlace>=1&&save.bestPlace<=8)data.bestPlace=save.bestPlace
 data.records=data.records.map((old,i)=>{
  let time=save.records?.[i]
  return Number.isFinite(time)&&time>0?time:old
 })
 let cup=save.cup
 if(cup&&Number.isInteger(cup.mount)&&cup.mount>=0&&cup.mount<breeds.length&&
    (cup.mount<3||data.bestPlace)&&Array.isArray(cup.results)&&cup.results.length>0&&cup.results.length<circuits.length&&
    cup.results.every(row=>Array.isArray(row)&&row.length===8&&new Set(row).size===8&&row.every(id=>Number.isInteger(id)&&id>=0&&id<8)))data.cup=cup
 return data
}
export function standings(results){
 const rows=points.map((_,id)=>({id,total:0,wins:0,last:0}))
 for(const order of results)order.forEach((id,place)=>{
  const row=rows[id]
  row.total+=points[place]
  row.wins+=Number(place===0)
  row.last=place+1
 })
 return rows.sort((a,b)=>b.total-a.total||b.wins-a.wins||a.last-b.last)
}
export function award(data,race,index,cup){
 const {rank,done,cleanLaps}=race.p
 const reward=30+(rank===1?20:rank<=3?10:0)+(cleanLaps?5:0)
 data.coins+=reward
 const record=!data.records[index]||done<data.records[index]
 if(record)data.records[index]=done
 const result={reward,record}
 if(cup){
  cup.results.push(race.order.map(r=>r.id))
  result.rows=standings(cup.results)
  result.place=result.rows.findIndex(r=>!r.id)+1
  result.final=cup.results.length===circuits.length
  if(result.final){
   result.unlock=!data.bestPlace
   data.bestPlace=Math.min(data.bestPlace||8,result.place)
  }
  data.cup=result.final?null:cup
 }
 return result
}
