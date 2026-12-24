export const pilots=[
 ['Lina',0x16c7bd,'Bolsa de entregas e trança'],
 ['Dito',0xff663c,'Óculos de aviador e asas'],
 ['Nara',0x85d648,'Capa de folhas e flores'],
 ['Zeca',0xffbd2e,'Mochila com catavento']
]
export const validPilot=i=>Number.isInteger(i)&&i>=0&&i<pilots.length
export function equipPilot(data,i,save){
 if(!validPilot(i))return false
 try{save(JSON.stringify({...data,pilot:i,version:1}))}catch{return false}
 data.pilot=i
 return true
}
// Conserva os IDs da classificação e evita nomes repetidos no pódio.
export function nameGrid(race,choice){
 if(race.p2||!validPilot(choice))return
 const npc=race.racers[choice]
 if(npc)npc.name=pilots[0][0]
 race.p.name=pilots[choice][0]
}
