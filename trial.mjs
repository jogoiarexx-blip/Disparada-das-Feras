// Amostras de 15 Hz com tempo relativo ao cruzamento da linha, em milissegundos.
export const ghostKey=(course,mirrored=false)=>'ferasGhost4-'+course.id+(mirrored?'-mirror':'')
export function readGhost(raw){
 try{
  const g=JSON.parse(raw)
  if(!g||g.physics!==4||!Number.isFinite(g.time)||g.time<20||g.time>600||
   !Array.isArray(g.frames)||g.frames.length<2||g.frames.length>9100)return null
  if(!g.frames.every((a,i)=>Array.isArray(a)&&a.length===6&&a.every(Number.isFinite)&&
   (!i||a[0]>=g.frames[i-1][0])&&a[1]>=0&&a[1]<=90000&&Math.abs(a[2])<=700&&
   a[3]>=0&&a[3]<=350&&Number.isInteger(a[4])&&a[4]>=0&&a[4]<=2&&Math.abs(a[5])<300))return null
  return g.frames[0][0]===0&&g.frames.at(-1)[0]===Math.round(g.time*1000)?g:null
 }catch{return null}
}
function sample(p,time,s){
 return [Math.round(time*1000),Math.round(s*100),Math.round(p.x*100),Math.round(p.h*100),p.path,Math.round(p.dx*10)]
}
export class Trial{
 constructor(p,best){
  this.frames=[sample(p,0,0)]
  this.best=best;this.clean=[];this.ticks=0;this.changed=false
 }
 step(race,lapTime){
  const p=race.p
  if(lapTime!==undefined){
   this.clean.push(p.clean)
   if(this.frames.at(-1)[0]>=Math.round(lapTime*1000))this.frames.pop()
   this.frames.push(sample(p,lapTime,900))
   if(p.clean&&lapTime<=600&&(!this.best||lapTime<this.best.time)){
    this.best={time:lapTime,frames:this.frames,physics:4}
    this.changed=true
   }
   this.frames=[sample(p,0,0)];this.ticks=0
  }else if(++this.ticks%4===0&&this.frames.length<9050){
   this.frames.push(sample(p,race.time-race.last,p.s%900))
  }
 }
 pose(time){
  const g=this.best
  if(!g||time<0||time>=g.time)return null
  const list=g.frames,t=time*1000
  let lo=0,hi=list.length-1
  while(hi-lo>1){const m=(hi+lo)>>1;if(list[m][0]<=t)lo=m;else hi=m}
  const a=list[lo],b=list[hi],k=(t-a[0])/Math.max(1,b[0]-a[0])
  const lerp=i=>(a[i]+(b[i]-a[i])*k)/100
  const s=lerp(1)
  return {s,x:lerp(2),h:lerp(3),path:s>=490&&s<640?(a[4]||b[4]):0,dx:lerp(5)*10}
 }
}
