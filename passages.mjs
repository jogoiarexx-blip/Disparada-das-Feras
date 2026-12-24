// Distâncias no eixo da corrida. O trecho termina antes do próximo marco.
export const startGates=[176,778]
export const span=48
export const districts={
 feira:['Rua dos guarda-sóis','Pólen',.052,0xb97747],
 pomar:['Pérgola de frutas','Pétalas',.066,0x85994b],
 porto:['Ponte dos veleiros','Maresia',.043,0x845338],
 vila:['Galeria das águas','Chuva',.056,0x51768d],
 mangue:['Túnel de raízes','Névoa',.046,0x65523e],
 queda:['Garganta azul','Gotas ascendentes',.072,0x6c86ad],
 fornos:['Corredor das forjas','Brasas',.064,0x894739],
 mina:['Gruta de âmbar','Poeira dourada',.069,0x665468],
 carnaval:['Passarela dos arcos','Confetes',.055,0x813c6c],
 observatorio:['Órbitas celestes','Rajadas',.073,0x4f6288],
 lua:['Via das constelações','Estrelas',.075,0x706499],
 coroa:['Galeria real','Vento dourado',.08,0x896343]
}
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export const bankAt=(id,s,turn)=>{
 const edge=Math.min(s-40,884-s,Math.abs(s-565)-75)
 return -districts[id][2]*smooth(edge/28)*Math.tanh(turn*1.7)
}
export const sector=s=>{
 const d=((s%900)+900)%900
 return d<500?d-startGates[0]:d-startGates[1]
}
export const exposure=s=>smooth((span/2+25-Math.abs(sector(s)-span/2))/24)
export const climateMode=m=>['calm','intense'].includes(m)?m:'auto'
