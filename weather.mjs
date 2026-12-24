import * as T from './three.js'
import {identity,atmospheres} from './identity.mjs'
import {sector,span} from './passages.mjs'

const max=144
const shades={
 confetti:[0xff5092,0x42ffff,0xffdc42,0xc676ff],ember:[0xff8c28,0xffd65c,0xff5026],
 petal:[0xff88ad,0xfff1d2,0xffbbcf],mist:[0xdcff78,0x57ffcb],
 stars:[0xfff4b7,0xacb9ff,0xffffff],coroa:[0xffd348,0xfff4bc]
}
export function density(front,settings,split,scale){
 if(settings.reduced||settings.climate==='calm')return 0
 const limit=split||scale<.85||settings.quality==='low'?54:settings.quality==='high'?max:110
 return Math.ceil(limit*(.45+.55*front.strength))
}
// Um único lote de losangos. A ordem dos vértices, a malha e as cores
// permanecem iguais entre quadros, só as posições seguem o vento.
export function createWeather(material){
 const geo=new T.BufferGeometry(),vertices=new Float32Array(max*12)
 const colors=new T.BufferAttribute(new Float32Array(max*12),3)
 const pos=new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage)
 const idx=[]
 for(let i=0;i<max;i++){const j=i*4;idx.push(j,j+1,j+2,j,j+2,j+3)}
 geo.setIndex(idx);geo.setAttribute('position',pos);geo.setAttribute('color',colors)
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(max*8),2))
 const mesh=new T.Mesh(geo,material)
 mesh.frustumCulled=false;mesh.visible=false
 let last=''
 function step(id,time,s,front,n){
  mesh.visible=n>0
  geo.setDrawRange(0,n*6)
  if(!n)return
  const kind=identity[id].weather,[tint,flow,rise]=atmospheres[kind]
  if(id!==last){
   const palette=shades[id]||shades[kind]||[tint],c=new T.Color()
   for(let i=0;i<max;i++){
    c.setHex(palette[i%palette.length])
    for(let j=0;j<4;j++)colors.setXYZ(i*4+j,c.r,c.g,c.b)
   }
   colors.needsUpdate=true;last=id
  }
  const rain=kind==='rain',wind=kind==='wind',drift=kind==='confetti'||kind==='petal'
  const spray=kind==='sea'||kind==='spray'
  for(let i=0;i<n;i++){
   const seed=i*37.13,t=time+seed
   const z=(i*7.371+s)%33-30
   const gust=Math.sin(seed+time*1.3)*front.gust
   const side=i%2?1:-1
   const x=spray?side*(6.5+2*Math.sin(t)+gust):((seed+time*flow)%21)-10.5+gust
   let y=(i*2.279+time*rise)%10
   if(y<0)y+=10
   if(spray)y*=kind==='sea'?.38:.8
   if(kind==='mist')y=1.1+y*.24+gust*.21
   const d=sector(s-z)
   if(d>0&&d<span&&id==='vila'&&Math.abs(x)<8.1)y+=12
   const size=.052+.024*Math.sin(seed+3*time)
   const u=wind?.54:rain?.074:drift?size*Math.cos(t*3):spray?.055:size
   const v=rain?-.44:wind?.07:drift?size*1.55:spray?.13:size
   const w=rain?.011:wind?.019:drift?.063:.035
   const j=i*12
   vertices[j]=x-u;vertices[j+1]=y-v;vertices[j+2]=z
   vertices[j+3]=x-w;vertices[j+4]=y+(wind?w:0);vertices[j+5]=z+.023
   vertices[j+6]=x+u;vertices[j+7]=y+v;vertices[j+8]=z
   vertices[j+9]=x+w;vertices[j+10]=y-(wind?w:0);vertices[j+11]=z-.023
  }
  pos.needsUpdate=true
 }
 return {mesh,step}
}
