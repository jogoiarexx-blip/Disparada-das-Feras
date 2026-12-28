import {collect,loadMissions} from './missions.mjs'
import {validPilot} from './pilots.mjs'
import {mastery,earn} from './mastery.mjs'
import {costumes} from './cosmetics.mjs'
import {circuits} from './circuits.mjs'
import {breeds,prices} from './route.mjs'

export const points=[12,9,7,5,4,3,2,1]
export const cups=[
 {name:'Copa Brisa',key:'cup',place:'bestPlace',mount:3},
 {name:'Copa Chuva',key:'rainCup',place:'rainPlace',mount:4},
 {name:'Copa Brasa',key:'fireCup',place:'firePlace',mount:6},
 {name:'Copa Vendaval',key:'windCup',place:'windPlace',mount:8}
]
export function cupAvailable(data,i){return i===0||data[cups[i-1].place]>0&&data[cups[i-1].place]<=3}
export const mirrorAvailable=data=>cups.every(c=>data[c.place]===1)
export const recordBook=(data,mirror)=>mirror?data.mirrorRecords:data.records
export const profileKey='ferasBrisa1'
export function owns(data,id){
 if(!Number.isInteger(id)||id<0||id>=breeds.length)return false
 return !prices[id]||data.purchased.includes(id)||!!(id===3&&data.bestPlace||id===4&&data.rainPlace||id===6&&data.firePlace||id===7&&data.trained||id===8&&data.windPlace)
}
// Só efetiva a compra depois de gravar o saldo e a montaria na mesma operação.
export function purchase(data,id,save){
 const cost=prices[id]
 if(!cost||!Number.isInteger(id)||owns(data,id)||data.coins<cost)return false
 const updated={...data,coins:data.coins-cost,purchased:[...data.purchased,id]}
 try{save(JSON.stringify({...updated,version:1}))}catch{return false}
 Object.assign(data,updated)
 return true
}
export function profile(raw,legacy){
 const data={school:0,missions:loadMissions(),pilot:0,mastery:mastery(null,breeds.length),records:[Number(legacy)>0&&Number.isFinite(+legacy)?+legacy:0,...Array(circuits.length-1).fill(0)],mirrorRecords:Array(circuits.length).fill(0),coins:0,cup:null,rainCup:null,fireCup:null,windCup:null,bestPlace:0,rainPlace:0,firePlace:0,windPlace:0,trained:false,purchased:[],costumes:costumes(null,breeds.length)}
 let save
 try{save=JSON.parse(raw)}catch{return data}
 if(!save||save.version!==1)return data
 data.missions=loadMissions(save.missions)
 data.pilot=validPilot(save.pilot)?save.pilot:0
 data.mastery=mastery(save.mastery,breeds.length)
 data.costumes=costumes(save.costumes,breeds.length)
 if(Array.isArray(save.purchased))data.purchased=prices.flatMap((price,id)=>price&&save.purchased.includes(id)?[id]:[])
 if(Number.isSafeInteger(save.coins)&&save.coins>=0)data.coins=save.coins
 if(Number.isInteger(save.bestPlace)&&save.bestPlace>=1&&save.bestPlace<=8)data.bestPlace=save.bestPlace
 data.records=data.records.map((old,i)=>{
  let time=save.records?.[i]
  return Number.isFinite(time)&&time>0?time:old
 })
 if(Number.isInteger(save.rainPlace)&&save.rainPlace>=1&&save.rainPlace<=8&&data.bestPlace&&data.bestPlace<=3)data.rainPlace=save.rainPlace
 if(Number.isInteger(save.firePlace)&&save.firePlace>=1&&save.firePlace<=8&&cupAvailable(data,2))data.firePlace=save.firePlace
 if(Number.isInteger(save.windPlace)&&save.windPlace>=1&&save.windPlace<=8&&cupAvailable(data,3))data.windPlace=save.windPlace
 data.school=Number.isInteger(save.school)&&save.school>=0&&save.school<=15?save.school:0
 data.trained=save.trained===true||data.school===15
 if(mirrorAvailable(data))data.mirrorRecords=data.mirrorRecords.map((_,i)=>Number.isFinite(save.mirrorRecords?.[i])&&save.mirrorRecords[i]>0?save.mirrorRecords[i]:0)
 for(const [i,{key}] of cups.entries()){
 if(!cupAvailable(data,i))continue
 const cup=save[key]
 if(cup&&owns(data,cup.mount)&&Array.isArray(cup.results)&&cup.results.length>0&&cup.results.length<3&&
    cup.results.every(row=>Array.isArray(row)&&row.length===8&&new Set(row).size===8&&row.every(id=>Number.isInteger(id)&&id>=0&&id<8)))data[key]={mount:cup.mount,results:cup.results}
 }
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
export function award(data,race,index,cup,mirrored=false){
 const {rank,done,cleanLaps}=race.p
 const reward=30+(rank===1?20:rank<=3?10:0)+(cleanLaps?5:0)
 data.coins+=reward
 const book=recordBook(data,mirrored&&mirrorAvailable(data)&&!cup),record=!race.rules?.custom&&(!book[index]||done<book[index])
 if(record)book[index]=done
 const missions=race.rules?.custom?null:collect(data,race)
 const result={reward:reward+(missions?.bonus||0),record,missions,mastery:earn(data,race)}
 if(cup){
  cup.results.push(race.order.map(r=>r.id))
  result.rows=standings(cup.results)
  result.place=result.rows.findIndex(r=>!r.id)+1
  const ci=Math.floor(index/3),def=cups[ci],placeKey=def.place
  result.final=cup.results.length===3
  if(result.final){
   result.unlock=!owns(data,def.mount)
   result.nextUnlock=cups[ci+1]&&result.place<=3&&!cupAvailable(data,ci+1)?cups[ci+1].name:null
   result.rainUnlock=ci===0&&!!result.nextUnlock
   const wasMirror=mirrorAvailable(data)
   data[placeKey]=Math.min(data[placeKey]||8,result.place)
   result.mirrorUnlock=!wasMirror&&mirrorAvailable(data)
  }
  data[def.key]=result.final?null:cup
 }
 return result
}
