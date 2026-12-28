export function freeRules(raw){
 const laps=Number.isInteger(raw?.laps)&&raw.laps>=1&&raw.laps<=5?raw.laps:3
 const items=raw?.items!==false
 return {laps,items,custom:laps!==3||!items}
}
export const lapText=n=>n===1?'1 volta':n+' voltas'
