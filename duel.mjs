// Cada posição de controle continua associada ao mesmo jogador ao reconectar.
export const keys=[
 {KeyW:'gas',KeyS:'brake',KeyA:'left',KeyD:'right',Space:'jump',KeyQ:'boost',KeyE:'item',ShiftLeft:'drift'},
 {ArrowUp:'gas',ArrowDown:'brake',ArrowLeft:'left',ArrowRight:'right',Enter:'jump',Slash:'boost',Period:'item',ShiftRight:'drift',Numpad0:'jump',Numpad1:'boost',Numpad2:'item'}
]
const blank=()=>({held:{},pressed:{},previous:{},pad:{},charge:-1,launch:false})
export class Controls{
 constructor(){this.slots=[null,null];this.reset()}
 reset(){const old=this.players;this.players=[blank(),blank()];this.players.forEach((p,i)=>{p.previous=old?.[i]?.previous||{}})}
 key(code,down){
  for(const [i,map] of keys.entries()){
   const k=map[code];if(!k)continue
   const p=this.players[i]
   if(down&&!p.held[k])p.pressed[k]=true
   p.held[k]=down
   return true
  }
  return false
 }
 poll(list){
  const pads=Array.from(list||[]).filter(p=>p&&p.connected!==false)
  let lost=false,pause=false
  for(let i=0;i<2;i++){
   const slot=this.slots[i]
   if(slot!==null&&!pads.some(p=>p.index===slot)){lost=true;this.slots[i]=null;this.players[i]=blank()}
  }
  // Com um controle, J1 usa WASD e o controle vai para J2.
  if(pads.length>=2&&this.slots.every(i=>i===null))this.slots=[pads[0].index,pads[1].index]
  for(const p of pads)if(!this.slots.includes(p.index)){
   const i=this.slots[1]===null?1:this.slots[0]===null?0:-1
   if(i>=0)this.slots[i]=p.index
  }
  for(const [i,out] of this.players.entries()){
   const p=pads.find(p=>p.index===this.slots[i])
   if(!p)continue
   const d=n=>!!p.buttons[n]?.pressed,x=p.axes[0]||0
   const state={jump:d(0),boost:d(1),item:d(2),drift:d(5),gas:d(7),brake:d(6),pause:d(9),steer:d(14)?-1:d(15)?1:Math.abs(x)>.16?x:0}
   for(const k of ['jump','boost','item','gas'])if(state[k]&&!out.previous[k])out.pressed[k]=true
   if(state.pause&&!out.previous.pause)pause=true
   out.previous=out.pad=state
  }
  return {lost,pause}
 }
 read(i,r,dt,count,auto=false){
  const p=this.players[i],h=p.held,b=p.pad,e=p.pressed
  p.pressed={}
  const gas=!!(h.gas||b.gas)
  if(count>0){if(e.gas)p.launch=count<=.35;return {launch:p.launch&&gas}}
  if(e.item&&r.item)p.charge=0
  if(p.charge>=0)p.charge+=dt
  const item=p.charge>=0&&(r.item!==1||!(b.item||h.item)),drop=p.charge>=.35
  if(item)p.charge=-1
  return {gas:gas||auto,brake:!!(h.brake||b.brake),jump:!!e.jump,boost:!!e.boost,item,drop,drift:!!(h.drift||b.drift),steer:h.left?-1:h.right?1:b.steer||0}
 }
}
export function duelStatus(race){
 const pair=[race.p,race.p2]
 const complete=pair.every(p=>p.done)
 return {complete,winner:complete?pair.sort((a,b)=>a.done-b.done||a.id-b.id)[0]:null}
}
