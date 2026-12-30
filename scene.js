import {surfaceAt,roadLight} from './surfaces.mjs'
import {density,createWeather} from './weather.mjs'
import {districts,sector,span,bankAt,climateMode} from './passages.mjs'
import {pilots,validPilot} from './pilots.mjs'
import {crowns} from './mastery.mjs'
import {movingX} from './events.mjs'
import {identity} from './identity.mjs'
import {pose,footPose,motion,posture} from './poses.mjs?v=14'
import {colorOf,defaultLook,preferences} from './cosmetics.mjs'
import {circuits,crossings,targets,tolerance} from './circuits.mjs'
import {road,gate,merge,split} from './route.mjs'
import {hazard,hotCrossings,hasEvents} from './hazards.mjs'
import {fronts,roadWeather,detailMaps,propsMaterial,floorMaterial,palette,RenderBudget,animatedWater,isDetailMesh,contactMaterial} from './graphics.js?v=19'
import {software} from './software.js?v=19'
import * as T from './three.js'
import {L,mod,clamp,colors} from './race.mjs?v=13'
const PI=Math.PI, sin=Math.sin, cos=Math.cos, V=(...a)=>new T.Vector3(...a)
export function layout(course){
 const path=new T.CatmullRomCurve3(course.points.map(a=>V(...a)),true)
 path.arcLengthDivisions=2200
 const factor=L/path.getLength()
 const point=s=>path.getPointAt(mod(s)/L).multiplyScalar(factor)
 const frames=Array.from({length:L*2},(_,i)=>{
  const p=point(i/2),d=point(i/2+1).sub(point(i/2-1)).normalize(),rt=V(-d.z,0,d.x).normalize()
  return {p,d,rt,yaw:Math.atan2(-d.x,-d.z)}
 })
 const frame=s=>frames[Math.round(mod(s)*2)%(L*2)]
 function at(s,x=0,y=0){
  let a=mod(s)*2,i=Math.floor(a),f=frames[i],g=frames[(i+1)%(L*2)]
  const u=a-i,b=f.bank+(g.bank-f.bank)*u
  const out=f.p.clone().lerp(g.p,u).addScaledVector(f.rt,x)
  out.y+=y+clamp(x,-9,9)*b
  return out
 }
 const curve=s=>clamp(frame(s+6).d.clone().sub(frame(s-6).d).dot(frame(s).rt)*4,-1.25,1.25)
 // A inclinação visual não muda a curva usada pela simulação.
 frames.forEach((f,i)=>{f.bank=bankAt(course.id,i/2,curve(i/2))})
 const X=frames.map(f=>f.p.x),Z=frames.map(f=>f.p.z)
 const minX=Math.min(...X),maxX=Math.max(...X),minZ=Math.min(...Z),maxZ=Math.max(...Z)
 function routeAt(s,x,y,path){
  const [offset,elev]=road(s,path,course.id)
  return at(s,x+offset,y+elev)
 }
 function mini(s,x=0,path=0){
  let p=routeAt(s,x,0,path),scale=Math.min(282/(maxX-minX),197/(maxZ-minZ))
  return [165+(p.x-(maxX+minX)*.5)*scale,122+(p.z-(maxZ+minZ)*.5)*scale]
 }
 return {frame,at,curve,routeAt,mini}
}
const first=layout(circuits[0])
export const curve=first.curve
export const mini=first.mini
const tetra=new T.BufferGeometry()
tetra.setAttribute('position',new T.Float32BufferAttribute([-1,1,0,0,-1,0,1,1,0],3))
tetra.computeVertexNormals()
const fineG=new T.SphereGeometry(1,15,10),boxG=new T.BoxGeometry(),lowOrbG=new T.SphereGeometry(1,5,4),orbG=new T.SphereGeometry(1,9,6),rockG=new T.DodecahedronGeometry(1),diskG=new T.CylinderGeometry(1,1,1,14),coneG=new T.ConeGeometry(1,1,8),poleG=new T.CylinderGeometry(.75,1,1,7)
const shadowPlane=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
const materials=new Map(),base=propsMaterial
function material(c){if(c.isMaterial)return c;if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));return materials.get(c)}
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function shape(g,geo,c,x,y,z,w,h,d,a=0,b=0,t=0){
 let o=new T.Mesh(geo,material(c));o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(a,b,t);g.add(o);return o
}
const box=(g,c,...a)=>shape(g,boxG,c,...a),orb=(g,c,...a)=>shape(g,orbG,c,...a),rock=(g,c,...a)=>shape(g,rockG,c,...a),cyl=(g,c,...a)=>shape(g,diskG,c,...a)
let seed=199;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(random()*a.length)]
const light=V(-.5,1,.35).normalize()
// Bake sunlight and merge pieces into one draw call per chunk.
function bake(parent,source,filter=()=>true){
 let closed=true,pos=[],col=[],tags=[],v=V(),n=V(),normal=new T.Matrix3()
 source.updateMatrixWorld(true)
 source.traverse(o=>{
 if(!o.isMesh||!filter(o))return
 let geo=o.geometry,idx=geo.index,m=o.matrixWorld,c=o.material.color
 if(geo===tetra||geo.type==='PlaneGeometry'||geo.type==='RingGeometry'||m.determinant()<0)closed=false
 normal.getNormalMatrix(m)
 for(let j=0;j<(idx?idx.count:geo.attributes.position.count);j++){
 let i=idx?idx.getX(j):j
 v.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(m)
 n.fromBufferAttribute(geo.attributes.normal,i).applyMatrix3(normal).normalize()
 let l=.66+.43*Math.max(0,n.dot(light))+.13*n.y
 if(o.userData.cosmetic!==undefined)tags.push([col.length,o.userData.cosmetic,l,c.r*l,c.g*l,c.b*(l+.07)])
 pos.push(v.x,v.y,v.z);col.push(c.r*l,c.g*l,c.b*(l+.07))
 }
 })
 const mesh=meshData(parent,pos,col);mesh.geometry.userData.closed=closed;if(tags.length)mesh.userData.cosmeticTags=tags;return mesh
}
function meshData(g,pos,col,mat=base,coords=null){
 let geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(col,3))
 const uv=coords?new Float32Array(coords):new Float32Array(pos.length/3*2)
 if(!coords)for(let i=0,j=0;i<pos.length;i+=3,j+=2){uv[j]=(pos[i]+pos[i+1]*.28)*.23;uv[j+1]=(pos[i+2]+pos[i+1]*.53)*.23}
 geom.setAttribute('uv',new T.BufferAttribute(uv,2))
 let o=new T.Mesh(geom,mat);g.add(o);return o
}
function tagged(o,c){o.userData.cosmetic=c;return o}
const regalia=[]
function changeCrown(m,id){
 if(m.crown)m.crown.visible=false
 if(!crowns[id])return
 if(!regalia[id]){
  const src=new T.Group(),metal=crowns[id][1],gem=[0x65efd0,0x307ace,0xef3764][id]
  cyl(src,0x603256,0,0,0,.49,.16,.49)
  for(const y of [-.07,.07])cyl(src,metal,0,y,0,.51,.066,.51)
  for(let i=0;i<8;i++){
   const a=i*PI/4,x=sin(a),z=cos(a),h=(i%2?.29:.42)+id*.055
   shape(src,coneG,metal,x*.43,h*.5+.05,z*.43,.195,h,.19,.16*z,0,-.16*x)
   shape(src,lowOrbG,cream,x*.47,h+.04,z*.47,.064,.064,.064)
   rock(src,gem,x*.505,.018,z*.505,.076,.097,.076)
  }
  regalia[id]=bake(new T.Group(),src).geometry
 }
 if(!m.crown){m.crown=new T.Mesh(regalia[id],base);m.crown.position.set(0,1.98,-.14);m.rider.add(m.crown)}
 m.crown.geometry=regalia[id];m.crown.visible=true
}
function applyLook(m,look){
 const key=look.join(',');if(m.lookKey===key)return;m.lookKey=key;changeCrown(m,look[3]);switchPilot(m,look[4])
 const colors=look.map(i=>colorOf(i)),c=colors.map(v=>v===null?null:new T.Color(v))
 m.root.traverse(o=>{
  const tags=o.userData.cosmeticTags;if(!tags)return
  const attr=o.geometry.attributes.color
  for(const [i,kind,l,r,g,b] of tags){const tint=c[kind];attr.array[i]=tint?tint.r*l:r;attr.array[i+1]=tint?tint.g*l:g;attr.array[i+2]=tint?tint.b*(l+.07):b}
  attr.needsUpdate=true
 })
}
const wood=0x94502b,cream=0xfff0cc,ink=0x293450
const accents=[0xe9443a,0xffaf09,0x10b9b1,0xeb4e82,0x5184d7]
function house(g){
 let h=4+random()*4,wall=pick([0xfad567,0xffbf8b,0xffecd0,0x72d5cf,0xf88764])
 box(g,wall,0,h/2-1,0,7,h+2,6)
 for(let i of [-1,1]){
 box(g,0xcd4d2a,i*1.93,h+.86,0,4.5,.48,7,0,0,-i*.46)
 for(let y of [1.55,h-1.6]){
 box(g,cream,i*2,y,3,1.5,2,.17)
 box(g,0x245272,i*2,y,3.12,1.15,1.65,.12)
 box(g,cream,i*2,y,3.21,.09,1.65,.1)
 box(g,0x178981,i*2,y-1,3.23,1.8,.22,.45)
 }}
 // Janelas com floreiras, telhas, venezianas e luminárias de entrada.
 for(const a of [-1,1]){
  box(g,0x703c30,a*3.4,h*.5,3.01,.16,h,.18)
  box(g,0x793c2a,a*2,h-2.52,3.49,1.8,.36,.46)
  for(let j=-1;j<=1;j++){
   shape(g,lowOrbG,0x3e964c,a*2+j*.52,h-2.25,3.53,.32,.23,.27)
   shape(g,lowOrbG,j?0xff6c58:0xffef75,a*2+j*.52,h-2.13,3.72,.125,.12,.11)
  }
  for(const b of [-1,1])box(g,0x22667a,a*2+b*.88,1.6,3.19,.28,1.74,.15,0,b*.38)
  box(g,ink,a*1.07,2.4,3.29,.25,.43,.26)
  box(g,0xffdf86,a*1.07,2.38,3.4,.2,.31,.19)
 }
 box(g,wood,0,1.5,3.05,1.7,3,.2)
 box(g,cream,0,.11,3.35,2.24,.22,.66)
 box(g,0xffcd52,.52,1.33,3.19,.11,.19,.1)
 box(g,0xaf4632,0,h+1.94,0,.32,.28,7.16)
 box(g,0xfc7643,0,3.3,3.45,2.4,.24,1.35,.28)
}
function stand(g){
 let c=pick(accents)
 for(let side of [-1,1])box(g,wood,side*2,1.42,0,.15,3.8,.15)
 for(let i=-3;i<=3;i++){
 box(g,i%2?cream:c,i*.73,3,0,.74,.22,3.6,.28)
 box(g,i%2?cream:c,i*.73,2.32,1.68,.74,.5,.2)
 }
 box(g,wood,0,.38,0,4.6,1.38,1.5)
 box(g,0xffb862,0,1.1,0,4.85,.22,1.75)
 for(let i=-2;i<3;i++)rock(g,pick([0xf54221,0x99d823,0xffbf17]),i*.77,1.33,0,.45,.4,.52)
}
function tree(g){
 let h=3+3*random(),green=pick([0x1c9b57,0x3aaf49,0x90c83c,0xe95894,0x14a776])
 shape(g,poleG,wood,0,h*.39,0,.42,h*1.4,.42)
 rock(g,green,0,h+.5,0,2.35,2.28,2.15)
 rock(g,green,1.32,h-.28,.43,1.63,1.47,1.44)
 rock(g,green,-1.35,h-.35,-.2,1.68,1.68,1.58)
 rock(g,0x539637,0,0,0,2,.3,1.5)
 for(const a of [-1,1]){
  box(g,0x85502a,a*.58,h*.59,.03,.28,h*.48,.3,0,0,-a*.59)
  shape(g,lowOrbG,green===0xe95894?0xffacc7:0xa0d652,a*.83,h+1.85,.41,.83,.67,.84)
 }
}
function blades(g,size){
 cyl(g,0xfebd29,0,0,.17,.35,.55,.35,PI/2)
 for(let j=0;j<4;j++){
 let b=group(g);b.rotation.z=j*PI/2
 box(b,wood,0,size*.5,0,.16,size,.15)
 box(b,cream,size*.1,size*.6,0,size*.23,size*.8,.12)
 box(b,0xf24734,size*.1,size*.94,.02,size*.23,size*.12,.15)
 }}
function flags(g){
 for(let x of [-7.8,7.8])box(g,wood,x,3.5,0,.18,7.8,.18)
 for(let i=-10;i<=10;i++){
 let y=6+i*i*.012
 box(g,0x503f42,i*.74,y,0,.78,.04,.05,0,0,i*.032)
 shape(g,tetra,accents[(i+10)%5],i*.74,y-.38,0,.34,.45,.1)
 }}
function fruitTree(p){
 tree(p)
 for(let i=0;i<6;i++){
  let a=i*PI/3
  rock(p,i%2?0xff5030:0xffc928,2.26*cos(a),3.8+sin(i*5),2.15*sin(a),.48,.52,.46)
 }
}
function boat(p){
 const sail=pick(accents)
 for(let j=-2;j<=2;j++)box(p,wood,j*.83,0,0,.81,.48,8-Math.abs(j)*.6)
 box(p,cream,0,3.9,0,.18,8,.18)
 for(let i=0;i<9;i++){
  const w=3.9-i*.4
  box(p,i%3?sail:cream,w/2,1.2+i*.73,0,w,.75,.18)
 }
 shape(p,tetra,sail,.68,7.65,0,.35,.72,.1,0,0,PI/2)
}
function lighthouse(p){
 for(let i=0;i<5;i++)cyl(p,i%2?0xe54438:cream,0,1+i*3,0,3.3-i*.25,3,3.3-i*.25)
 cyl(p,ink,0,14.8,0,3,.7,3)
 cyl(p,0xffeb67,0,16,0,1.8,2,1.8)
 shape(p,coneG,0xe44436,0,18,0,3,2.5,3)
}
function mangrove(p){
 const h=5+random()*3
 for(let i=0;i<5;i++){
  const root=group(p);root.rotation.y=i*PI*.4
  shape(root,poleG,0x633a33,1.45,-.65,0,.45,8,.42,0,0,.47)
  shape(root,coneG,0x8df4da,2,.9,0,.3,2,.35)
 }
 shape(p,poleG,wood,0,h*.5,0,.66,h,.64)
 rock(p,pick([0x0e866e,0x318e63,0x17a482]),0,h,0,3.85,2.1,3.44)
 for(let j=-1;j<=1;j++)box(p,0x96d454,j*1.5,h-2,1,.14,4,.16)
}
function cascade(p){
 rock(p,0x36527d,0,-7,0,6,12,6)
 for(let i=-2;i<=2;i++){
  const h=20+random()*9
  box(p,i%2?0x57d9ff:0x2db7e3,i*1.36,h*.5-4,0,1.39,h,2.4)
  box(p,0xb9f6ff,i*1.36,h*.5,1.22,.29,h*.57,.2)
  rock(p,0xcaf8ff,i*1.36,h-4,0,2.1,1.6,2)
 }
}
// Módulos de oito metros, integrados ao lote de geometria de cada setor.
function paddock(g,side,i,accent){
 const blue=0x1551a5,night=0x172c50,white=0xfffbed
 const paint=[accent,blue,0x009b9b,0xf13e53,0xffb427][(i+5)%5]
 if(side<0){
  box(g,white,0,1,0,5,8,8.08)
  box(g,night,2.53,1.85,0,.13,4.1,6.8)
  for(let j=0;j<9;j++)box(g,j%2?0x205db5:0x1c51a1,2.63,1.8,j*.7-2.8,.16,3.7,.69)
  box(g,paint,2.85,4.35,0,.92,1.12,8.12)
  for(let j=-2;j<=2;j++)box(g,white,3.34,4.36,j*.99,.055,.78,.46,.52)
  box(g,night,0,5.88,0,4,1.9,7.88)
  for(let j=-2;j<=2;j++)box(g,0x4fa5cc,2.03,5.88,j*1.5,.09,1.37,1.36)
  box(g,blue,.45,7.05,0,6,.4,8.2)
  box(g,0xffcc34,3.5,7,0,.15,.19,8.25)
 }else{
  for(let j=0;j<5;j++){
   const x=j*.91-1.9,y=1.12+j*.63
   box(g,night,x,y-2.63,0,1,5.3,8.16)
   box(g,0x91a4c4,x-.44,y-.13,0,.18,.19,8.1)
   for(let k=0;k<9;k++){
    const z=(k-4)*.85+.08*sin(j+k),h=.42+.15*sin(k*2+j*4+i)
    const shirt=accents[(i+2*j+3*k+5)%5]
    box(g,shirt,x,y+h*.5,z,.38,h,.46)
    box(g,(k+j)%3?0xffc58a:0x854a38,x,y+h+.17,z,.36,.38,.37)
    if((j+k)%2)box(g,shirt,x-.06,y+h+.38,z,.51,.12,.43)
    if((j+k)%4===0)box(g,shirt,x-.15,y+h,z+.31,.12,.69,.13,0,0,.28)
   }
  }
  // Guarda-corpo, bandeiras da torcida e luminárias sob a marquise.
  for(let k=-1;k<=1;k++){
   box(g,white,-2.54,1.58,k*3.5,.08,1.1,.08)
   box(g,k?paint:0xffd72f,-2.63,1.21,k*2.6,.11,.64,2.27)
   box(g,white,-2.72,1.23,k*2.6,.05,.47,.47,.785)
   box(g,0xffefac,-2.61,6.53,k*2.7,.56,.16,1.8)
   box(g,white,-.97,4.3,k*2.62,.058,2.24,.057)
   box(g,k?0xffcc42:paint,-.97,5.08,k*2.62+.58,.09,.62,1.18)
  }
  box(g,white,-2.54,2.08,0,.11,.11,8.06)
  box(g,blue,.3,6.72,0,7.25,.34,8.12,0,0,-.09)
  box(g,paint,-3.3,6.95,0,.21,.43,8.08)
  box(g,night,2.7,2,3.5,.17,9,.18)
 }
 box(g,night,0,7.82,0,.082,2.6,.082)
 box(g,paint,0,8.47,1.03,.09,1.04,2.12)
 box(g,white,0,8.47,.52,.1,1.04,.27)
}
// Cenários Brasa: módulos baked por setor, sem novos materiais por objeto.
function furnace(p){
 rock(p,0x653746,0,-2,0,5,5,5)
 cyl(p,0x7c4740,0,3,0,3.2,7,3.2)
 cyl(p,0xe9904d,0,6,0,3.4,.65,3.4)
 cyl(p,0x6d4141,0,10,0,1.35,8,1.35)
 cyl(p,0x402b40,0,14,0,1.65,.55,1.65)
 box(p,0x39293a,0,1.8,3.12,2.9,2.9,.25)
 box(p,0xffb13e,0,1.4,3.3,2.1,1.8,.22)
 for(let j=-1;j<=1;j++)box(p,0xff6e2e,j*.65,1.6,3.47,.21,2,.18,0,0,j*.22)
}
function crystalMine(p){
 rock(p,0x624b69,0,1,0,4.5,5.4,4)
 for(let i=0;i<5;i++){
  let a=i*1.7
  shape(p,coneG,i%2?0xffb84f:0xffde8a,cos(a)*2.2,2.4+i*.42,sin(a)*2.3,.65,2.8,.65,0,a,.25)
 }
 for(let a of [-1,1])box(p,wood,a*3.1,2.2,3.4,.4,5,.45)
 box(p,wood,0,4.7,3.4,6.5,.45,.5)
}
function floatCar(p){
 box(p,0x603b91,0,.35,0,5.6,1,7.5)
 box(p,0xffc63f,0,.98,0,5.8,.28,7.65)
 for(let a of [-1,1])for(let j=-2;j<=2;j++)orb(p,j%2?0xff3e9a:0xffdc5c,a*2.88,.86,j*1.25,.28,.3,.3)
 rock(p,0xf65fba,0,2.8,0,2.2,2.5,2.7)
 for(let j=0;j<8;j++){let a=j*PI/4;shape(p,coneG,j%2?0xffc341:0x64dfce,1.4*cos(a),4.6,1.4*sin(a),.65,2,.65,.45,a,.25)}
}
// Silhuetas próprias para a copa Vendaval, com peças reutilizadas no bake.
function observatory(p){
 cyl(p,0x536caf,0,2.1,0,4.7,4.4,4.7)
 cyl(p,0xa8d1f4,0,4.2,0,4.9,.45,4.9)
 orb(p,0x526bb6,0,4.35,0,4.45,3.2,4.45)
 for(let i=0;i<8;i++){let a=i*PI/4;box(p,0xd9edff,4.61*cos(a),2.4,4.61*sin(a),.16,1.8,.64,0,-a)}
 const scope=group(p,0,6.2,0);scope.rotation.x=-.65
 cyl(scope,0x344e81,0,1.1,0,1,3.7,1)
 cyl(scope,0xa0edff,0,3.05,0,1.12,.22,1.12)
 cyl(scope,0xecd479,0,2.75,0,1.16,.22,1.16)
}
function moonTerrace(p){
 for(let i=0;i<4;i++){
  const w=6-i*.9
  box(p,i%2?0x77699d:0x9d91bc,0,-1+i*.88,0,w,1,w)
  box(p,0xb9caff,0,-.51+i*.88,0,w+.2,.10,w+.2)
 }
 for(const a of [-1,1])shape(p,coneG,0xc4baff,a*2.5,2,0,.55,3.9,.55,0,0,a*.1)
 rock(p,0xd6ecff,0,2.5,0,.9,1.05,.9)
}
function crownTower(p){
 cyl(p,0x6e6bb0,0,3,0,2.8,7.2,2.8)
 cyl(p,0xeac979,0,6.5,0,3.15,.5,3.15)
 shape(p,coneG,0x845ac1,0,8.5,0,3.1,3.8,3.1)
 for(let j=0;j<5;j++){let a=j*PI*2/5;orb(p,0xffd45c,2.9*cos(a),6.9,2.9*sin(a),.36,.46,.36)}
 shape(p,coneG,0xffd44f,0,11,0,.42,1.8,.42)
}
// Silhuetas próprias por pista. As estruturas ficam fora da faixa física,
// exceto arcos elevados (altura livre para saltos), conservando a corrida.
function district(g,id,theme){
 const c=theme.edge,r=theme.roof,gold=0xffd46a
 if(id==='feira'){
  for(const a of [-1,1]){box(g,wood,a*10,2,0,2,4,3);box(g,cream,a*10,4.25,0,2.8,.4,3.7);shape(g,coneG,r,a*10,5.6,0,2.5,2.55,2.5)}
  for(let j=-4;j<=4;j++)box(g,j%2?cream:c,j*2.2,6.2,0,2.2,.35,1.5,0,0,.025*j)
 }else if(id==='pomar'){
  for(const a of [-1,1]){fruitTree(group(g,a*12,0,0));box(g,wood,a*9,2.8,0,.55,5.6,.7);box(g,0x72be46,a*9,5.7,0,4,.6,3)}
  for(let j=-3;j<=3;j++){box(g,wood,j*2.7,6.8,0,2.8,.33,1.2);orb(g,j%2?0xf6b73e:0x70b843,j*2.7,7.12,0,.76,.52,.7)}
 }else if(id==='porto'){
  for(const a of [-1,1]){const q=group(g,a*11,0,0);box(q,r,0,1.6,0,4,3.2,4);box(q,cream,0,3.4,0,4.6,.28,4.6);box(q,wood,0,5.6,0,.45,5,.45);box(q,gold,-a*3,7.8,0,6,.45,.5);box(q,ink,-a*5,5.9,0,.14,3.6,.15);box(q,c,-a*5,4.2,0,.8,.6,.7)}
 }else if(id==='vila'){
  for(const a of [-1,1]){for(let j=0;j<3;j++)box(g,j%2?0xb1c8d3:r,a*8.8,1.15+j*1.8,0,2.2,2,2.2);box(g,c,a*9.5,6,0,3.5,.48,3.4)}
  for(let j=-4;j<=4;j++)box(g,0x9ebdcc,j*2.05,6.65+.1*Math.abs(j),0,2.15,.66,1.4)
  for(let j=-4;j<=4;j++)box(g,0x4ba5db,j*2.05,7.13+.1*Math.abs(j),0,2.15,.28,1.7)
 }else if(id==='mangue'){
  for(const a of [-1,1]){mangrove(group(g,a*13,-.6,0));for(let j=0;j<4;j++)box(g,0x684b39,a*(9.7+j*.7),1.4,1-j*.6,.48,3.6,.48,0,0,a*(.3+j*.07));orb(g,0x94eed1,a*9.5,3.9,0,.53,.72,.53)}
 }else if(id==='queda'){
  for(const a of [-1,1]){const q=group(g,a*12,0,0);rock(q,0x4e718a,0,1.7,0,4.4,6,3.6);box(q,0xafdfff,0,4.4,-.7,2.5,6,.25);for(let j=0;j<3;j++)box(q,r,0,3+j*2,1.6,4.2,.3,2.6)}
  for(let a of [-1,1])box(g,c,a*5.2,7.2,0,9.2,.42,.85,0,0,-a*.08)
 }else if(id==='fornos'){
  for(const a of [-1,1]){furnace(group(g,a*12,0,0));for(let j=0;j<3;j++)cyl(g,r,a*(10.4+j*.9),4.9+j*.55,0,.56,4.2,.56);for(let j=0;j<4;j++)box(g,gold,a*9.5,1.3+j*.6,-1.5,.15,.34,.34)}
 }else if(id==='mina'){
  for(const a of [-1,1]){for(let j=0;j<3;j++)box(g,wood,a*8.7,1+j*2.05,0,1.6,2.1,2.2);crystalMine(group(g,a*12,0,0))}
  box(g,0x665060,0,6.65,0,19.1,.65,3.6);box(g,gold,0,6.25,0,18.6,.13,3.72)
 }else if(id==='carnaval'){
  for(const a of [-1,1]){floatCar(group(g,a*13,0,0));box(g,r,a*9,3.6,0,.6,7.2,.6);orb(g,gold,a*9,7.6,0,.65,.65,.65)}
  for(let j=-4;j<=4;j++){box(g,j%2?c:gold,j*2.2,6.7,0,2.2,.22,.8);shape(g,coneG,j%2?gold:c,j*2.2,6.25,0,.45,.8,.45,PI)}
 }else if(id==='observatorio'){
  for(const a of [-1,1]){observatory(group(g,a*13,0,0));box(g,r,a*9,2.9,0,.9,5.8,.9);cyl(g,c,a*9,6.7,0,1.3,.3,1.3)}
  box(g,c,0,6.5,0,18,.26,.7);cyl(g,gold,0,7.3,0,1.1,.16,1.1,PI/2)
 }else if(id==='lua'){
  for(const a of [-1,1]){moonTerrace(group(g,a*13,0,0));for(let j=0;j<4;j++)box(g,r,a*9,1+j*1.5,0,2.1-j*.27,1.5,2.2-j*.2);orb(g,0xdcd5ff,a*9,6.9,0,.72,.72,.72)}
  for(let j=-3;j<=3;j++)box(g,c,j*2.5,6.6+.17*(3-Math.abs(j)),0,2.5,.35,1.4)
 }else if(id==='coroa'){
  for(const a of [-1,1]){crownTower(group(g,a*12,0,0));box(g,r,a*9,3,0,1.7,6,1.7);shape(g,coneG,gold,a*9,7.1,0,1.12,2.2,1.12)}
  box(g,gold,0,6.7,0,18,.6,1.4);for(let j=-3;j<=3;j++)shape(g,coneG,j%2?c:gold,j*2.5,7.7,0,.55,1.3,.6)
 }
}
// A faixa central fica livre até pelo menos 7 m de altura.
// Cada peça entra no lote do setor ao qual pertence.
function passage(g,id,k,theme){
 const edge=theme.edge,dark=districts[id][3],gold=0xffcb55,glow=0xbfffff
 const beam=(x,y,X,Y,w,c,z=0,d=.55)=>{
  box(g,c,(x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y)+.04,w,d,0,0,Math.atan2(Y-y,X-x))
 }
 const arch=(rx,ry,y,c,n,start=0,stop=PI)=>{
  for(let i=0;i<n;i++){
   const a=start+(stop-start)*i/n,b=start+(stop-start)*(i+1)/n
   beam(rx*cos(a),y+ry*sin(a),rx*cos(b),y+ry*sin(b),.49,c)
  }
 }
 const end=k===0||k===6
 for(const a of [-1,1]){
  const x=8.3*a
  if(id==='mangue'){
   const high=7.8+sin(k*5+a)
   beam(10*a,-2,x,4,1.46,0x613624,0,1.5)
   beam(x,4,6*a,high,1.08,wood,0,1)
   beam(6*a,high,-a,10+.8*cos(k),.84,0x65442e)
   for(let i=0;i<4;i++){
    rock(g,i%2?0x36865d:0x1b6248,a*(2.4*i+.2),10.5-i*.38,-1,2.95,1.3,4.9)
    box(g,0x559440,a*(5+i),high+.3-i*.43,.33,.11,1+i*.42,.13)
   }
   shape(g,lowOrbG,0xd6ff89,a*7.8,3.1,.9,.22,.3,.22)
   continue
  }
  if(id==='queda'){
   for(let j=0;j<3;j++){
    const h=8+3*sin(k*2+j+a)
    rock(g,j===2?0x86bedc:0x495577,a*(10.7+j*.23),h*.3,-2.6*j,2.75,h*.78,3.4)
    box(g,j%2?0xacebff:0x65dafe,8.02*a,h*.48,-2.6*j,.33,h,1.68)
    box(g,0xf0ffff,7.86*a,h*.51,-2.6*j,.28,h*.81,.3)
    rock(g,cream,8.2*a,.15,-2.6*j,.82,.42,1.55)
   }
   continue
  }
  if(id==='observatorio'||id==='lua'){
   shape(g,coneG,dark,x,1.7,0,.97,5,.94)
   shape(g,lowOrbG,glow,x,4,0,.49,.49,.49)
   if(id==='lua'){
    const v=8+cos(k*1.4+a)*.5
    beam(x,4,a*6.7,v,.13,glow)
    beam(a*6.7,v,0,10,.13,glow)
    rock(g,0xffffcf,a*6.7,v,0,.45,.45,.45)
   }
   continue
  }
  const naval=id==='porto',large=['mina','fornos','coroa','vila'].includes(id)
  const height=naval?11.8:end?9.4:8.6
  box(g,naval?cream:dark,x,height/2-.5,0,large?1.02:.52,height+1,.87)
  for(const y of [1.4,5.5,height-.5])box(g,large?edge:gold,x,y,0,large?1.2:.7,.37,1.04)
  if(naval){
   beam(x,height,0,8,.12,wood)
   if(k%2===Number(a>0))shape(g,tetra,k%3?edge:0xff6857,x,height+.34,0,1.18,.41,.1,0,0,PI/2)
   beam(x,3,12*a,9,.18,cream)
   continue
  }
  if(id==='vila'){
   beam(x,5,5.2*a,8,.74,edge)
   box(g,0x69dfff,x,4.6,.61,.5,7,.33)
   box(g,cream,x,5,.79,.094,5,.11)
   for(const y of [2.1,6.4])box(g,dark,x,y,.65,1.2,.21,.8)
  }
  if(id==='pomar'){
   beam(x,5.4,5.4*a,8,.39,wood)
   for(let j=0;j<4;j++){
    rock(g,j%2?edge:0x46832e,a*(2*j+1),8.74+.33*sin(j+k),0,1.86,.84,1.52)
    shape(g,lowOrbG,j%2?0xff6740:gold,a*(2*j+1),7.86,0,.41,.49,.41)
   }
  }
  if(id==='mina'||id==='fornos'){
   beam(x,4,5.5*a,8.5,1.24,dark,0,1.23)
   box(g,id==='mina'?glow:0xff7131,x,3,.56,.4,2.28,.2)
   if(id==='mina'){
    rock(g,0x4d3850,10*a,4,-3,2.3,7.2,6)
    for(let j=0;j<3;j++)shape(g,coneG,[0xefa036,0xffcf59,0xffedaf][j],a*8.35,2+j*.67,-2-j,.53,4+j,.54,0,0,a*.09)
   }else{
    for(let j=0;j<2;j++)box(g,j?0xff8235:0x442944,8.1*a,1.65+j*.13,-4,.32,j?.16:.71,8)
   }
  }
  if(id==='coroa'||id==='carnaval'){
   for(let j=-1;j<=1;j++)shape(g,coneG,j?gold:edge,x+.42*j,height+.3,0,.37,j?1.06:2.3,.36)
   box(g,id==='coroa'?0xbd3038:k%2?0x21d7bd:0xff638a,7.9*a,5.7,.62,.91,3.1,.13)
   box(g,gold,7.9*a,5.21,.73,.51,.51,.12,0,0,.7854)
  }
 }
 if(id==='feira'){
  beam(-8.3,8.7,8.3,8.7,.13,wood)
  for(let j=-2;j<3;j++){
   const y=8.6+((k+j)&1)*.78
   shape(g,coneG,[edge,0xffcf43,0x16baaa,0xff5454,cream][(j+2+k)%5],j*3.21,y,0,1.82,1.16,1.82)
   cyl(g,cream,j*3.21,y-.58,0,1.68,.12,1.68)
   box(g,wood,j*3.21,y-.72,0,.09,.74,.09)
  }
 }
 if(id==='pomar'||id==='vila'||id==='mina'||id==='fornos'){
  beam(-8.4,8.42,8.4,8.42,.67,dark,0,1.21)
  if(k<6&&id!=='pomar')box(g,id==='vila'?0x485e80:0x402e46,0,9,-4,17,.61,8.9)
  if(id!=='pomar')for(const x of [-4.3,0,4.3])box(g,id==='fornos'?0xffac49:id==='mina'?gold:glow,x,8,.1,2,.14,.66)
 }
 if(id==='observatorio'){
  arch(8.4,6,4,k%2?0x6778ce:glow,16)
  beam(-7,7.6,6,10.5,.17,gold)
  rock(g,0xffbb51,3,9.83,0,.76,.76,.76)
 }else if(id==='lua'){
  shape(g,lowOrbG,k%2?0xfff7cd:glow,0,10,0,.7,1.4,.62)
  if(end)arch(8.8,4.6,6,0x9a87ec,12)
 }else if(id==='carnaval'||id==='coroa'){
  arch(8.3,3.3,6,id==='coroa'?gold:k%2?0xff73b3:0x55ffe6,12)
  for(let j=-4;j<=4;j++){
   const t=PI*.5+j*.26
   shape(g,lowOrbG,j%2?cream:gold,8.3*cos(t),6+3.3*sin(t),.35,.18,.18,.18)
  }
  if(id==='coroa')box(g,0x54eaff,0,9.35,.42,1.17,1.17,.39,0,0,PI/4)
 }
}
function track(scene,rotors,chunks,course,{frame,at,routeAt}){
 const {pads,obstacles,id}=course,port=id==='porto',orchard=id==='pomar'
 const village=id==='vila',swamp=id==='mangue',falls=id==='queda',rain=course.rain,fire=course.cup==='brasa',windy=course.cup==='vendaval'
 const trim=windy?(id==='lua'?0x9a84e4:id==='coroa'?0xe4b943:0x61c5ee):fire?(id==='carnaval'?0xf059a3:id==='mina'?0xe2a33f:0xf27938):village?0x129dda:swamp?0x037f71:falls?0x8a4ef9:port?0x098baf:orchard?0x2e964e:0xe85736
 const deck=port?0xad693b:0xd78e4b,theme=identity[id]
 for(let start=0;start<L;start+=30){
 let g=new T.Group(),pos=[],col=[],layers=[],roadUV=[]
 const local=(s,x,y=0)=>{let p=group(g);p.position.copy(at(s,x,y));p.rotation.y=frame(s).yaw;return p}
 function quad(s,e,a,b,y,c,shift=0,branch=0){
 let cl=new T.Color(c)
 const roadFace=y===0||branch===2&&y===-.04
 const layer=roadFace?surfaceAt(id,s,branch):4
 const shading=roadFace?roadLight(id,s):null
 const tile=layer===1?5:layer===2?4:layer===3?6:3
 let v=[routeAt(s,a,y,branch),routeAt(s,b,y,branch),routeAt(e,b+shift,y,branch),routeAt(e,a+shift,y,branch)]
 for(let idx of [0,1,2,0,2,3]){
  const x=(idx===1||idx===2?b:a)+(idx>1?shift:0)
  const p=v[idx];pos.push(p.x,p.y,p.z)
  if(shading)col.push(cl.r*shading[0],cl.g*shading[1],cl.b*shading[2])
  else col.push(cl.r,cl.g,cl.b)
  layers.push(layer);roadUV.push(x/tile,(idx>1?e:s)/tile)
 }
 }
 for(let s=start;s<start+30;s++){
 const grid=s<40||s>=884
 const offset=sector(s),inside=offset>=0&&offset<=span
 if(inside&&offset%8===0)passage(local(s,0),id,offset/8,theme)
 let bridge=s>=gate&&s<merge
 if(bridge&&(port||orchard)){
 const index=crossings.findIndex(d=>s>=d&&s<d+3)
 const [dx,y]=road(s,1,id)
 if(port&&index>=0){
  const x=targets[index]
  quad(s,s+1,x-tolerance,x+tolerance,.03,0x37dfae,0,1)
 }else{
  quad(s,s+1,split,7.5,0,port?(s%2?0xcf874f:0xe9a85c):(s%2?0xb86938:0xc88042),0,1)
  for(const x of [split,7.23])quad(s,s+1,x,x+.27,.03,port?0x05d1ee:0xfde663,0,1)
 }
 if(s%5===0){
  for(const x of [split,7.4]){
   const post=local(s,dx+x,y)
   box(post,wood,0,port?-.4:-6,0,.24,port?1.9:13,.24)
   box(post,port?0x66fafc:0xffad30,0,.52,0,.32,.21,.32)
  }
 }
 if(s%15===0){
  if(orchard)fruitTree(local(s,dx+12,y-3))
  else boat(local(s,dx+15,-3.24-frame(s).p.y))
 }
 }
 if(bridge&&rain){
  const [off,y]=road(s,1,id)
  const shade=village?(s%5?0x209ddc:0x74f4ff):swamp?(s%2?0x92674a:0x977749):(s%3?0x7361b5:0x9d88fa)
  quad(s,s+1,split,7.5,0,shade,0,1)
  if(falls)quad(s,s+1,split,7.5,-.04,0xf1bb75,0,2)
  for(const x of [split,7.22])quad(s,s+1,x,x+.28,.035,cream,0,1)
  if(village&&s>615)quad(s,s+1,2.15,5.15,.06,s%4?0x16ca96:0xafffcf,0,1)
  if(s%5===0){
   for(const x of [split,7.4]){
    const post=local(s,off+x,y)
    box(post,swamp?wood:trim,0,-1,0,.22,3.2,.22)
    box(post,cream,0,.65,0,.28,.18,.28)
   }
  }
  if(swamp&&s%10===0)mangrove(local(s,off+12,-1))
  if(falls&&s%30===0)cascade(local(s,off+23,-4))
 }
 if(bridge&&fire){
  const near=hotCrossings.find(d=>Math.abs(d-s)<2.5)
  const shade=id==='mina'?0x635169:id==='fornos'?0x8c5344:0x953e84
  if(id!=='carnaval'||!hotCrossings.some(d=>s>=d-1&&s<d+1))quad(s,s+1,split,7.5,0,near?0xe1a84d:shade,0,1)
  if(id==='carnaval'&&near)for(let x of [split,7.28])quad(s,s+1,x,x+.19,.06,0xffcc50,0,1)
  for(const x of [split,7.22])quad(s,s+1,x,x+.28,.035,cream,0,1)
  if(id==='mina'){for(const x of [2.25,5.65])quad(s,s+1,x,x+.15,.045,0xecc7a1,0,1);if(s%3===0)quad(s,s+.3,1.8,6.4,.065,0xa86f45,0,1)}
  if(id==='carnaval'&&!near&&s%5===0)quad(s,s+.5,2,6.5,.04,0xf8b4ed,0,1)
  if(s%5===0){let [dx,y]=road(s,1,id);for(const x of [split,7.4]){const p=local(s,dx+x,y);box(p,trim,0,-1,0,.3,3,.3);orb(p,0xffd761,0,.6,0,.18,.18,.18)}}
 }
 if(bridge&&windy){
  const near=hotCrossings.find(d=>Math.abs(d-s)<3)
  const gap=(id==='lua'||id==='coroa'&&near===hotCrossings[0])&&hotCrossings.some(d=>s>=d-1&&s<d+1)
  if(!gap)quad(s,s+1,split,7.5,0,near?0x87d7d1:id==='lua'?0x8074bf:id==='coroa'?0xc5a274:0x526f9d,0,1)
  for(const x of [split,7.22])quad(s,s+1,x,x+.24,.04,near?0x86ffe2:cream,0,1)
  if(!near&&s%7===0)quad(s,s+.55,2,6.4,.045,trim,0,1)
  if(s%5===0){const [dx,y]=road(s,1,id);for(const x of [split,7.4]){const p=local(s,dx+x,y);box(p,trim,0,-1.2,0,.26,3.5,.26);orb(p,0xb6f8ff,0,.72,0,.22,.22,.22)}}
 }
 if(bridge&&!port&&!orchard&&!rain&&!fire&&!windy){
 // Two separate ribbons connect the upper market and the lower dock.
 quad(s,s+1,split,7.5,0,s%2?0xad6441:0xb9754f,0,2)
 for(let x of [split,7.2])quad(s,s+1,x,x+.3,.025,0xffce6a,0,2)
 if(s>=gate+5&&s<merge-3){
 const color=[0xd72040,0x0eaea7,0xff7539,0xe82b56][Math.floor(s/18)%4]
 for(let j=0;j<7;j++){
 const edge=split+(7.5-split)*j/7
 quad(s,s+1,edge,edge+(7.5-split)/7,.035,j%2?0xffe9bf:color,0,1)
 }
 if(s%6===0){
 const [dx,y]=road(s,1)
 for(let x of [split,7.45]){
 let post=local(s,x+dx,y)
 box(post,wood,0,-4,0,.22,8.5,.22)
 orb(post,0xffcd34,0,.34,0,.19,.2,.19)
 }
 }
 }
 if(s%8===0){
 const [offset,h]=road(s,2)
 let p=local(s,offset+8,h)
 box(p,wood,0,.1,0,.3,2,.3)
 if(s>517&&s<612){let houseBase=local(s,offset+11.4,h);houseBase.rotation.y-=PI/2;stand(houseBase)
 box(houseBase,wood,0,-.43,.42,6,.45,6.1)
 for(let x of [-2,2])box(houseBase,wood,x,-6,0,.5,12,.48)}
 }
 if(s%12===0&&s>505&&s<623){
 let side=local(s,-14,-.9)
 side.rotation.y+=PI/2;stand(side)
 box(side,wood,0,-.3,0,6,.4,4)
 box(side,wood,0,-.38,3.65,4,.34,4.1)
 for(let x of [-2,2])box(side,wood,x,-6,0,.43,12,.43)
 }
 }
 if(port){
  const i=crossings.findIndex(d=>s>=d-17&&s<d)
  if(i>=0){
   const x=targets[i],branch=i?1:0
   quad(s,s+1,x-tolerance,x+tolerance,.055,s%4?0x16ba8b:0x66ffcd,0,branch)
   for(const a of [-1,1])quad(s,s+1,x+a*tolerance-.1,x+a*tolerance+.1,.07,cream,0,branch)
  }
 }
 if((village||swamp)&&s>=465&&s<gate){
  quad(s,s+1,split,6.55,.05,s%4?trim:cream)
 }
 if(!port&&!village&&!swamp&&!fire&&!windy&&(orchard?crossings.some(d=>s>=d-17&&s<d):s>=459&&s<gate)){
 const branch=s>gate?1:0
 quad(s,s+1,split,6.55,.045,falls?(s%4<2?0x8058d1:0xa96fef):s%4<2?0xfe8e29:0xff9934,0,branch)
 quad(s,s+1,split-.25,split,.06,cream,0,branch)
 if(s%6<2){
 let j=s%6
 for(let a of [-1,1]){
 let edge=3.65+a*(1.8-j*.76)
 quad(s,s+1,edge-.42,edge+.42,.075,cream,-a*.76,branch)
 }
 }
 }
 quad(s,s+1,-7.5,bridge?split:7.5,0,grid?(s%2?new T.Color(theme.roof).lerp(new T.Color(0x29354f),.55):new T.Color(theme.roof).lerp(new T.Color(0x344767),.63)):windy?(id==='lua'?0x9c91b8:id==='coroa'?0xb3a27f:0x7691ae):fire?(id==='mina'?0x8d7776:id==='carnaval'?0x9b6d8c:0xb57858):rain?(swamp?(s%2?0x9d7651:0xa07a58):village?(s%3?0x7793ac:0x849fb9):(s%2?0x92adc1:0x97b1c8)):bridge||port?(s%2?deck:0xe39e5e):orchard?(s%2?0xe8b875:0xeab975):pick([0xf5b75f,0xf4b762,0xf4b761]))
 if(!bridge){
 if(!port&&!swamp)quad(s,s+1,rain?-14:orchard?-16:-29,rain?14:orchard?16:29,-.105,windy?(id==='lua'?0x62618c:id==='coroa'?0x8582ac:0x657eaa):fire?(id==='mina'?0x664f65:id==='carnaval'?0x734d79:0x945543):rain?0x358e81:orchard?0x66bb50:0x87c846)
 if(grid){
  for(const sign of [-1,1]){
   quad(s,s+1,sign*7.48,sign*12.7,-.06,0xba6b63)
   quad(s,s+1,sign*5.32,sign*5.47,.03,cream)
   if(s%4===0)quad(s,s+1,sign*5.64,sign*5.81,.03,cream)
  }
  if(s>4&&s<16&&s%4===2)for(let x of [-3.5,3.5]){
   quad(s,s+.14,x-1.32,x+1.32,.03,cream)
   for(let a of [-1,1])quad(s-1,s+.12,x+1.32*a,x+1.16*a,.03,cream)
  }
 }else{
 const a=random()*9-4.5,materialId=surfaceAt(id,s)
 // Recortes grandes continuam visíveis na projeção por CPU.
 if(materialId===0)quad(s,s+.17,a,a+.38,.017,0xd8964a)
 if(materialId===1){
  quad(s,s+.029,-5.36,5.36,.012,0x865035)
  if(s%2===0)quad(s,s+.99,(s%6-2)*1.56,(s%6-2)*1.56+.04,.012,0x855036)
 }
 if(materialId===2){
  if(s%2===0)quad(s,s+.034,-5.36,5.36,.012,districts[id][3])
  quad(s,s+.94,a,a+.065,.012,theme.ground)
 }
 if(materialId===3&&s%4===0){
  for(const side of [-1,1]){
   const x=side*4.92
   quad(s,s+.41,x-.08,x+.08,.018,theme.edge,-.34*side)
   quad(s+.41,s+.82,x-.08-.34*side,x+.08-.34*side,.018,theme.edge,.34*side)
  }
 }
 }}
 if(s%5===0&&!bridge&&!grid){
 let a=random()*8-4
 if(surfaceAt(id,s)===0)for(let j of [-1,1])quad(s,s+.42,a+j*.26,a+j*.26+.17,.02,0xfbd083)
 }
 for(let sign of [-1,1]){
 if(bridge&&sign>0)continue
 let x=sign*7
 quad(s,s+1,x-.44,x+.44,.035,Math.floor(s/(grid?2:3))%2?cream:grid?0xef354a:trim)
 quad(s,s+1,sign*5.38,sign*6.56,.014,grid?0x465777:bridge?0xba754a:districts[id][3])
 if(grid){
  if(s%8===4)paddock(local(s,sign*12.05),sign,Math.floor(s/8)%5,trim)
  const barrier=local(s+.5,sign*7.81)
  for(let row=0;row<2;row++)box(barrier,(s+row)%2?cream:0xee3a46,0,.32+row*.52,0,.54,.53,1.04)
  box(barrier,ink,0,1.17,0,.54,.12,1.05)
  continue
 }
 if(s%4===0){
 let p=local(s,sign*7.65)
 box(p,bridge?0x894028:districts[id][3],0,.55,0,.31,1.65,.31)
 box(p,0xffcf70,0,1.35,0,.37,.16,.37)
 for(let h of [.43,1.02])box(p,bridge?0xfabd51:h>.5?theme.edge:cream,0,h,0,.21,.22,4.35)
 }
 if(inside&&id!=='porto')continue
 if(!windy&&!fire&&!rain&&!port&&!bridge&&s%3===0){
 let p=local(s,sign*(8.5+random()*1.5))
 rock(p,pick([0x76ba25,0x4aab3b,0x90d734]),0,.19,0,.88,.63,.91)
 if(s%2)rock(p,pick(accents),0,.75,0,.27,.26,.28)
 }
 if(port&&s%25===0&&!bridge){
 const pier=local(s,sign*(14+random()*5),-3.24-frame(s).p.y)
 pier.rotation.y+=sign*.6
 if(s%150===0&&sign===1)lighthouse(pier)
 else boat(pier)
 }
 if(orchard&&s%10===0&&!bridge){
 const p=local(s,sign*(11+random()*1.5))
 fruitTree(p)
 if(s%30===0){
  const island=local(s,sign*22,-4)
  rock(island,0x906049,0,-3,0,8,7,8)
  rock(island,0x73ba40,0,1,0,8,3,8)
  fruitTree(group(island,0,3,0))
 }
 }
 if(rain&&s%10===0&&!bridge){
  let p=local(s,sign*12,swamp?-1:0)
  p.rotation.y-=sign*PI/2
  if(swamp)mangrove(p)
  if(village){
   if(s%30===0)tree(p)
   else{
    house(p)
    box(p,0x2377a2,0,3.6,3.65,6,.25,1.55,.16)
    for(let j of [-1,1])box(p,0x78d4ef,j*2.8,1.73,4,.15,3.5,.19)
    box(p,0x59c6f2,0,.1,4,6,.14,.6)
   }
  }
  if(falls){
   if(s%40===0)cascade(local(s,sign*19,-2))
   else{
    rock(p,0x3e6e87,0,-1,0,4,3.7,4)
    shape(p,coneG,0x178574,0,4,0,2.7,8,2.7)
   }
  }
 }
 if(fire&&s%12===0&&!bridge){
 const p=local(s,sign*(13+random()*4));p.rotation.y-=sign*PI/2
 if(id==='fornos'){if(s%24===0)furnace(p);else rock(p,0x7c4545,0,2,0,3,5,4)}
 else if(id==='mina')crystalMine(p)
 else {if(s%24===0)floatCar(p);else stand(p)}
 }
 if(windy&&s%12===0&&!bridge){
  const p=local(s,sign*(13+random()*5));p.rotation.y-=sign*PI/2
  if(id==='observatorio'){if(s%36===0)observatory(p);else{rock(p,0x5c79a2,0,0,0,3.5,2.7,3.7);shape(p,coneG,0x97d9ff,0,3,0,.55,3.5,.55)}}
  else if(id==='lua')moonTerrace(p);else if(s%24===0)crownTower(p);else{stand(p);box(p,0xcca650,0,-.5,0,6,1,5)}
 }
 if(!windy&&!fire&&!rain&&!orchard&&!port&&s%10===0&&!bridge){
 let p=local(s,sign*(11.8+random()*2));p.rotation.y-=sign*PI/2
 if((s<120||s>765||s>=315&&s<440)&&random()>.26)stand(p)
 else tree(p)
 let back=local(s,sign*(19+random()*5));back.rotation.y-=sign*PI/2
 if(s<155||s>705||s>280&&s<455)house(back);else tree(back)
 }
 }
 if(!grid&&!bridge){
 for(const a of [-1,1]){
  quad(s,s+1,a*6.59,a*6.79,.022,theme.edge)
  if(s%9===0)quad(s,s+.5,a*6.11,a*6.51,.026,theme.ground)
 }
 if(theme.sections.includes(s))district(local(s,0),id,theme)
 // Vegetação, cristais e balizas de cada região no lote de detalhes do setor.
 if(s%18===9){
  const side=s%36===9?1:-1,bush=local(s,side*8.64)
  if(port){
   box(bush,0x67412d,0,-.5,0,.34,4,.34)
   box(bush,cream,0,1.6,0,.52,.22,.52)
   cyl(bush,0xff6635,0,1.95,0,.25,.55,.25)
   box(bush,cream,0,1.96,0,.52,.14,.52)
  }else{
   const leaf=windy?0xa3b5ff:fire?0xd97746:rain?0x147d59:0x509f3d
   for(let j=-2;j<=2;j++){
    const hh=.68+.38*sin(j*4+s)
    shape(bush,coneG,j%2?leaf:theme.edge,0,hh*.36,j*.31,.16,hh,.18,.16*j,j,side*.24)
   }
   for(let j=-1;j<=1;j++)shape(bush,lowOrbG,windy?0xbafaff:fire?0xffb33f:orchard?0xff8660:cream,0,.68+.12*cos(s+j),j*.46,.14,.17,.14)
  }
 }
 if(!inside&&s%36===18&&(windy||rain||fire)){
  const a=s%72===18?1:-1,post=local(s,a*8.25)
  box(post,ink,0,1.63,0,.14,3.3,.16)
  box(post,ink,-a*.37,3.19,0,.85,.12,.16)
  const glow=fire?0xffbc48:windy?0xb2efff:0xffe691
  box(post,glow,-a*.7,2.88,0,.4,.54,.41)
  for(const h of [2.56,3.14])box(post,theme.roof,-a*.7,h,0,.54,.13,.54)
  // Luz pintada sobre o acostamento, sem luz pontual por poste.
  quad(s-1,s+1,a*6.04,a*6.48,.021,glow)
 }
 if(s%12===0){
  for(const a of [-1,1]){
   const k=Math.floor(s/12),ridge=local(s,a*(port||swamp?8.2:18),0)
   if(port||swamp){
    box(ridge,swamp?0x574331:0x824633,0,-2.3,0,.56,4.7,.56)
    box(ridge,theme.edge,0,.12,0,.72,.25,.72)
    if(port&&k%3===0){cyl(ridge,0x39445b,a*.48,-.55,0,.69,.3,.69,0,0,PI/2);cyl(ridge,cream,a*.48,-.55,0,.37,.32,.37,0,0,PI/2)}
    if(swamp)for(let j=0;j<5;j++)shape(ridge,coneG,j%2?0x389960:0x83c84b,a*(.8+j*.35),.25,j*.58,.22,1.5+.55*sin(j+k),.23,0,0,a*.22)
   }else{
    const height=1.3+1.1*cos(.44*k+a)+.38*sin(k)
    const bank=windy?0x726fa0:fire?0x864855:rain?0x367568:orchard?0x578e32:0x689c39
    rock(ridge,bank,0,-1.5,0,4.3,2.15+height,6.9)
    rock(ridge,windy?theme.edge:fire?0xc37b51:rain?0x59aca0:0x99ce51,0,height+.13,0,3.25,.89,5.3)
    if(k%3===0)for(let j=-1;j<=1;j++)rock(ridge,theme.roof,-a*(3.65+.5*cos(j)),.15,j*1.45,.83,.78+.35*sin(k+j),.94)
   }
  }
 }
 }
 if(!grid&&!bridge&&(s%75===15&&s!==465&&s!==165&&s!==765||s===890))flags(local(s,0))
 if(!windy&&!fire&&!rain&&!port&&!orchard&&[55,190,345,489,637,830].includes(s)){
 let p=local(s, s%2?-19:19)
 p.rotation.y+=s%2?.8:-.8
 shape(p,poleG,cream,0,4,0,3.4,13,3.4)
 shape(p,coneG,0xe24c32,0,12,0,3.9,4.5,3.9)
 let hub=group(p,0,9,3.3);g.updateMatrixWorld(true)
 let pivot=group(scene);hub.getWorldPosition(pivot.position);pivot.rotation.y=p.rotation.y
 let fan=new T.Group();blades(fan,5.5);rotors.push(bake(pivot,fan))
 }
 if(!port&&!swamp&&s%60===0){
 let q=local(s,s%120?-36:36,-9)
 rock(q,pick(windy?[0x6b7fa9,0x7e75a8,0x8c8ba7]:fire?[0x804a52,0xa56861,0x695070]:[0x319d7c,0x58af76,0x51a691]),0,0,0,14,19+random()*14,15)
 }
 }
 for(let [d,x] of pads)if(d>=start&&d<start+30){
 quad(d,d+4,x-1.6,x+1.6,.052,0x04accc)
 for(let u of [.25,1.5,2.75])for(let side of [-1,1]){
 let p=local(d+u+.35,x+side*.67,.093)
 box(p,0xaffffc,0,0,0,1.56,.046,.38,0,-side*.44)
 }}
 for(let [s,x,path=0] of obstacles)if(s>=start&&s<start+30){
 let p=local(s,x);p.position.copy(routeAt(s,x,0,path))
 if(swamp){
  for(let a of [-1,1])box(p,0x5f372f,a*.48,.55,0,.51,1.65,1.1,0,0,a*.67)
  box(p,0xffb943,0,1.18,0,.72,.24,1.14)
  continue
 }
 box(p,0xad5527,0,.57,0,1.45,1.15,1.32)
 for(let i of [-1,1]){
 box(p,0xffba53,0,.57,.67,1.64,.16,.07,0,0,i*.63)
 box(p,0xffcc75,0,.57+i*.5,0,1.6,.16,1.44)
 }}
 if(start===0){
 for(let j=0;j<3;j++)for(let i=-10;i<10;i++)quad(j*.7,(j+1)*.7,i*.7,(i+1)*.7,.045,(j+i)%2?0x212b43:0xfff8df)
 // A faixa quadriculada coincide com o zero do cronômetro.
 for(const a of [-1,1]){
  const podium=local(1,a*7.95)
  for(let j=0;j<5;j++)box(podium,j%2?cream:ink,0,1.45+j*.48,0,.48,.48,.48)
  for(let j=0;j<3;j++)box(podium,0xffdf55,0,3.72+j*.31,0,.71,.18,.55)
 }
 let gate=local(15,0)
 for(let sign of [-1,1]){
 box(gate,windy?trim:fire?0xd65b3b:rain?0x229dc4:0xf54030,sign*7.2,3.8,0,.68,7.8,.7)
 for(let j=0;j<7;j++)box(gate,cream,sign*7.2,j+1,0,.71,.4,.72)
 orb(gate,0xffc41e,sign*7.2,8.5,0,.7,.7,.7)
 }
 box(gate,ink,0,7,0,15.5,2.35,.62)
 box(gate,windy?0xc9edff:0xffb300,0,8.2,0,15.7,.23,.8)
 if(windy){
  if(id==='lua'){orb(gate,0xd4daff,0,9.5,0,1.15,1.15,.53);orb(gate,0x6e69a0,.39,9.75,-.18,.82,.9,.47)}
  else if(id==='coroa'){for(let j=-2;j<=2;j++){shape(gate,coneG,0xffd86a,j*.6,9.0+Math.max(0,2-Math.abs(j))*.28,0,.3,1.6,.35);orb(gate,0x8be5e1,j*.6,9.6+Math.max(0,2-Math.abs(j))*.3,0,.14,.14,.14)}}
  else {cyl(gate,0x69c9ee,0,9.28,0,1.2,.35,1.2,PI/2);box(gate,0xedf5ff,0,9.28,.25,1.55,.12,.12,0,0,.5)}
 }
 for(let j=-1;j<2;j++)for(let i=-11;i<=11;i++)if(Math.abs(i)>6)box(gate,(i+j)%2?ink:cream,i*.65,7+j*.64,.33,.65,.65,.04)
 }
 const core=bake(scene,g,o=>!isDetailMesh(o)),detail=bake(scene,g,isDetailMesh);detail.visible=false
 const pavement=meshData(scene,pos,col,floorMaterial,roadUV)
 pavement.geometry.setAttribute('roadLayer',new T.Uint8BufferAttribute(layers,1))
 chunks.push([start+15,core,pavement,detail])
 }
 let canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256
 let ctx=canvas.getContext('2d');ctx.fillStyle='#ffde35';ctx.font='175px Lilita';ctx.textAlign='center';ctx.fillText(windy?(id==='observatorio'?'OBSERVATÓRIO':id==='lua'?'ESCADA DA LUA':'COROA'):fire?(id==='fornos'?'FORNOS':id==='mina'?'MINA DO SOL':'CARNAVAL'):swamp?'MANGUE':falls?'CASCATA':village?'VILA':port?'JANGADAS':orchard?'POMAR':'VENTANIA',512,188,990)
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 let sign=new T.Mesh(new T.PlaneGeometry(8.4,2.1),new T.MeshBasicMaterial({map:tex,transparent:true}));sign.position.copy(at(15,0,7));sign.rotation.y=frame(15).yaw;sign.translateZ(.38);sign.userData.mirrorLabel=true;scene.add(sign)
}
// A cauda contrabalança o corpo e as duas patas traseiras impulsionam juntas.
function kangaroo(body,g,face){
 const tan=0xd98045,light=0xffdb9c,dark=0x653029,coral=0xed765b
 orb(g,tan,0,1.01,.25,.68,.73,.88)
 orb(g,tan,0,1.25,-.6,.55,.6,.86,.55)
 orb(g,light,0,1,-.52,.49,.42,.87,.48)
 orb(g,0x187584,0,1.62,-1.02,.55,.2,.54,.4)
 box(g,0xffc326,0,1.47,-1.53,.24,.24,.08,.32,0,.78)
 const head=new T.Group()
 face.position.set(0,1.69,-1.03)
 orb(head,tan,0,.38,-.22,.56,.53,.58)
 orb(head,light,0,.25,-.69,.39,.27,.53)
 orb(head,dark,0,.34,-1.13,.26,.15,.14)
 orb(head,0x603125,0,.075,-.91,.22,.05,.12)
 const ears=[],knees=[],arms=[]
 for(const a of [-1,1]){
  orb(head,light,a*.37,.37,-.55,.18,.22,.14)
  orb(head,0x291d2d,a*.39,.4,-.64,.122,.17,.092)
  orb(head,0xfffcdf,a*.42,.46,-.702,.048,.065,.046)
  orb(head,coral,a*.465,.2,-.48,.08,.072,.1)
  const ear=group(face,a*.29,.73,-.12),e=new T.Group()
  orb(e,dark,0,.53,0,.177,.57,.153)
  orb(e,tan,0,.41,-.025,.189,.496,.163)
  orb(e,coral,0,.46,-.14,.104,.389,.062)
  bake(ear,e);ears.push(ear)
  const arm=group(body,a*.445,1.35,-1),glove=new T.Group()
  orb(glove,tan,0,-.18,.05,.14,.315,.153,-.34)
  orb(glove,tan,0,-.37,-.13,.128,.13,.25,.19)
  orb(glove,dark,0,-.42,-.34,.146,.137,.18)
  bake(arm,glove);arms.push(arm)
  const thigh=group(body,a*.53,1,.48),leg=new T.Group()
  orb(leg,tan,0,-.16,-.16,.38,.51,.47,.34)
  orb(leg,0xb75d36,0,-.48,.14,.185,.188,.457,.45)
  bake(thigh,leg)
  const ankle=group(thigh,0,-.78,.49),foot=new T.Group()
  orb(foot,tan,0,0,-.39,.207,.183,.63)
  orb(foot,dark,0,-.027,-.89,.213,.16,.327)
  bake(ankle,foot)
  knees.push({thigh,ankle})
 }
 bake(face,head)
 const tail=group(body,0,.96,.83),tailMesh=new T.Group()
 for(let j=0;j<8;j++){
  const r=.345-j*.038
  orb(tailMesh,j>=6?light:j===5?dark:tan,0,-.145*j+.012*j*j,.28*j,r,r,.435)
 }
 bake(tail,tailMesh)
 return (t,phase,amp,air,lean,squash)=>{
  const load=amp*(.5+.5*cos(phase)),lift=amp*(1-cos(phase))*.5
  tail.rotation.x=.085*sin(t*2.2)+.16*load-.25*air-.06*squash
  tail.rotation.y=lean*1.4+.24*sin(t*2.5)+.14*amp*sin(phase*.5)
  for(let i=0;i<2;i++){
   ears[i].scale.y=1.19
   ears[i].rotation.set(.12+.12*sin(t*3+i)+.28*lift+.48*air,0,(i?1:-1)*(.64+.09*sin(t*4+i)))
   arms[i].rotation.x=.25*load+.74*air-.18*lift
   const {thigh,ankle}=knees[i]
   thigh.rotation.x=.39*lift-.35*load+.56*air
   ankle.rotation.x=-thigh.rotation.x-.41*load+.36*air
   thigh.position.y=1+.22*load+.3*air+.15*squash
  }
 }
}
// O mesmo piloto usa uma geometria para todas as montarias e câmeras.
// O lenço colorido permanece em uma malha independente do modelo compartilhado.
const pilotCache=new Map()
function pilotGeometry(id,lightweight=false){
 const key=id+(lightweight?10:0)
 if(pilotCache.has(key))return pilotCache.get(key)
 const orb=(g,c,...a)=>shape(g,lightweight?lowOrbG:orbG,c,...a)
 const pilot=new T.Group(),torso=group(pilot,0,-1.5,0)
 // O piloto gira a partir da sela nas arrancadas, nos pousos e nas colisões.
 const skin=[0xb95e36,0xe2965b,0x8a422d,0xd48350][id%4]
 const coat=pilots[id]?.[1]??colors[id],brown=0x4a241e,gold=0xffba32
 orb(torso,0x364675,0,1.69,.15,.49,.26,.4)
 orb(torso,id?coat:0xffbd23,0,2,.005,.43,.52,.34,-.25)
 for(let a of [-1,1]){
 orb(torso,0x364675,a*.52,1.54,-.03,.24,.22,.44,.18)
 orb(torso,brown,a*.67,1.23,.03,.194,.38,.193,-.36)
 orb(torso,0x8b4627,a*.68,.98,-.09,.22,.2,.32)
 orb(torso,id?coat:0xffbf25,a*.39,2,-.22,.2,.23,.31,-.42)
 orb(torso,skin,a*.47,1.87,-.5,.138,.14,.3,-.54)
 orb(torso,brown,a*.48,1.76,-.69,.18,.18,.19)
 }
 if(id===0||id>=4){
 box(torso,0x79351f,0,1.98,.38,.66,.6,.28,-.2)
 box(torso,0xb5572c,0,2.09,.52,.69,.29,.14,-.2)
 box(torso,gold,0,2,.604,.14,.19,.07)
 for(const a of [-1,1]){box(torso,0x986235,a*.29,1.98,.57,.06,.48,.05);box(torso,0xe8b24e,a*.31,1.69,.44,.1,.14,.09)}
 box(torso,0xf8dd97,0,2.12,.63,.25,.14,.04);box(torso,0x71513d,0,1.7,.53,.34,.12,.12)
 }else if(id===1){
  box(torso,0x244472,0,1.95,.42,.74,.56,.34)
  for(const a of [-1,1])for(let j=0;j<3;j++)box(torso,j===2?gold:cream,a*(.4+.09*j),1.81+j*.14,.55,.42-j*.06,.115,.08,0,0,a*.25)
  rock(torso,gold,0,1.97,.605,.19,.19,.075)
 }else if(id===2){
  for(let j=-3;j<=3;j++){
   orb(torso,j%2?0x209755:0x6cd33e,j*.166,1.82+.04*Math.abs(j),.54-.03*Math.abs(j),.2,.62,.106,-.28,0,j*.16)
   box(torso,0xc6e366,j*.166,1.78+.04*Math.abs(j),.63-.03*Math.abs(j),.028,.8,.03,-.28,0,j*.16)
  }
 }else{
  box(torso,0x226697,0,1.97,.49,.78,.77,.38,-.14)
  box(torso,0xff5533,0,1.82,.69,.62,.29,.09,-.14)
  box(torso,cream,.52,2.51,.64,.057,1.28,.065,0,0,-.29)
 }
 orb(torso,skin,0,2.73,-.23,.54,.525,.52)
 orb(torso,brown,0,2.83,-.054,.56,.5,.51)
 for(let a of [-1,1]){
 orb(torso,0x321729,a*.22,2.69,-.697,.063,.097,.05)
 orb(torso,0xffe7d1,a*.22,2.72,-.737,.025,.028,.017)
 orb(torso,skin,a*.511,2.68,-.19,.108,.13,.117)
 }
 orb(torso,0x5e2025,0,2.49,-.676,.13,.059,.018)
 orb(torso,coat,0,3.025,-.139,.654,.553,.66)
 cyl(torso,0x673220,0,3.04,-.14,.666,.13,.666)
 for(let a of [-1,1]){
 if(id===2){
  for(let j=0;j<5;j++)shape(torso,lowOrbG,cream,a*.445+.12*sin(j*1.257),3.13+.12*cos(j*1.257),-.652,.079,.09,.075)
  orb(torso,0xffc330,a*.445,3.13,-.71,.093,.098,.06)
  orb(torso,0x187841,a*.22,3.44,-.5,.14,.28,.07,0,0,-a*.8)
 }else if(id===3){
  box(torso,0x1e508b,a*.29,3.081,-.765,.57,.24,.12,-.06,0,.05*a)
  box(torso,0x72eaff,a*.325,3.117,-.84,.35,.062,.02)
 }else{
  const y=id===1?2.75:3.075,size=id===1?1.13:1
  orb(torso,gold,a*.262,y,-.738,.279,.226*size,.12)
  orb(torso,0x163f5c,a*.262,y,-.788,.234,.175*size,.111)
  orb(torso,0x79f4fc,a*.28,y+.047,-.88,.093,.046,.021,0,0,.46)
  if(id===1)box(torso,cream,a*.55,3.19,-.42,.12,.14,.49,.3)
 }
 box(torso,cream,a*.595,1.29,-.084,.15,.065,.29)
 orb(torso,0x663926,a*.45,2.375,-.15,.085,.11,.076)
 orb(torso,0xffcf45,a*.599,2.824,-.135,.099,.172,.17)
 }
 orb(torso,cream,0,3.23,-.145,.089,.36,.615)
 if(!id)for(let j=0;j<7;j++)orb(torso,0x462423,.19*sin(j*4),2.94+.16*cos(j*4)-j*.05,.54+j*.058,.217,.205,.235)
 if(id===2)for(let a of [-1,1])orb(torso,0x37203a,a*.48,2.71,.28,.26,.37,.31)
 if(id===3)box(torso,0xff792b,0,3.01,-.71,1.18,.13,.63)
 const geo=bake(new T.Group(),pilot).geometry
 pilotCache.set(key,geo)
 return geo
}
let wheelGeo
function switchPilot(m,choice){
 const id=validPilot(choice)?choice:m.defaultPilot
 if(id===m.pilotId&&(id!==3||m.wheel))return
 m.pilotId=id
 m.riderMesh.geometry=pilotGeometry(id,m.lightweight)
 if(id===3&&!m.wheel){
  if(!wheelGeo){
   const src=new T.Group()
   for(let i=0;i<4;i++){
    const blade=group(src);blade.rotation.z=i*PI/2
    shape(blade,tetra,[0xffce29,0xff5734,0x37edd6,cream][i],.073,.172,0,.134,.235,.075,.24,0,-.38)
   }
   rock(src,0xf3952b,0,0,.04,.096,.096,.085)
   wheelGeo=bake(new T.Group(),src).geometry
  }
  m.wheel=new T.Mesh(wheelGeo,base);m.wheel.position.set(.72,1.6,.71);m.rider.add(m.wheel)
 }
 if(m.wheel)m.wheel.visible=id===3
}
// A prévia repete o gesto da vitória com amplitude menor.
function celebrate(m,t,strength){
 const pose=m.rider.rotation
 switch(m.pilotId){
  case 0: pose.x+=strength*.16*sin(t*8);pose.y+=strength*.12*cos(t*4);break
  case 1: pose.z+=strength*.26*sin(t*5);pose.x-=strength*.09;break
  case 2: pose.y+=strength*.3*sin(t*4);pose.z+=strength*.11*cos(t*4);break
  case 3: pose.x+=strength*.19*Math.abs(sin(t*5));pose.z+=strength*.13*sin(t*5);break
 }
}
function mount(scene,id,breed=id%3,lightweight=false){
 const orb=(g,c,...a)=>shape(g,lightweight?lowOrbG:orbG,c,...a)
 const root=group(scene),body=group(root),g=new T.Group(),coat=colors[id],brown=0x4a241e,gold=0xffba32
 let fur=[0xd58238,0x99604b,0xf1a34e,0x985137,0xe9bd7d,0xab6036,0xc38152,0xdf9252][id]
 if(breed===1)fur=0xb8571e
 if(breed===4)fur=0xd45224
 if(breed===3)fur=0x61c997
 if(breed===2)fur=0x926a51
 if(breed===6)fur=0x5dc55c
 if(breed===7)fur=0x8f88c7
 if(breed===8)fur=0x617f95
 if(id)fur=[0,0xf4813a,0x9161cb,0xeba832,0x55b678,0xe684a4,0x588ad7,0xd76133][id]
 const face=group(body,0,1.25,-.8),appendages=[]
 const pivot=[[0,1.04,1.11],[0,1.03,1.12],[0,1.24,1.17],[0,1.17,.92],[0,.84,.91],null,[0,.69,1.05],null,[0,1.18,1.14]][breed]
 const flex=pivot?group(body,...pivot):null,extra=new T.Group()
 if(breed===0)for(let i=-1;i<=1;i++)shape(extra,lowOrbG,i?0xf9d494:cream,.17*i,.26-.1*Math.abs(i),.04,.14,.155,.12)
 if(breed===1)for(let i=0;i<5;i++)rock(extra,i%2?0xffeb77:0xf18b39,0,i*.115,i*.105,.23-i*.026,.19,.16)
 if(breed===2){
  for(let i=0;i<6;i++){const a=i*PI/3;shape(extra,lowOrbG,0xff8459,.185*sin(a),.18+.185*cos(a),.22,.106,.19,.067,0,0,-a)}
  rock(extra,0xffdf47,0,.18,.29,.13,.13,.1)
 }
 if(breed===6)for(const a of [-1,1]){
  shape(extra,lowOrbG,0x269362,.46*a,0,.09,.235,.11,.54,-.31,.38*a)
  box(extra,0xbcee62,.46*a,.075,.09,.035,.04,.87,-.31,.38*a)
 }
 if(breed===8)for(let i=-1;i<=1;i++)rock(extra,0xc7f3ff,.18*i,.16-.11*Math.abs(i),.31,.2,.19,.19)

 const hop=breed===5?kangaroo(body,g,face):null
 if(breed===6){
 orb(g,fur,0,.83,.18,.92,.65,1.02);orb(g,0xd5ec87,0,.59,-.05,.77,.38,.87)
 const head=new T.Group();orb(head,0x76d96b,0,.05,-.46,.91,.48,.65)
 for(const a of [-1,1]){orb(head,0xa7ed83,a*.61,.43,-.48,.32,.36,.32);orb(head,0x202c30,a*.62,.46,-.72,.17,.23,.1);orb(head,cream,a*.57,.57,-.8,.055,.06,.035)}
 box(head,0x39783e,0,-.12,-1,.95,.055,.08);rock(head,0xffd04a,0,.54,-.18,.19,.23,.14);bake(face,head)
 }else if(breed===7){
 orb(g,fur,0,1.02,.12,.73,.71,1.08);orb(g,0xc3b5ec,0,.84,-.2,.62,.38,.76)
 for(const a of [-1,1]){orb(g,0x5e5896,a*.65,1.08,.16,.23,.46,.84);for(let j=0;j<3;j++)orb(g,0xc7b5ec,a*.65,1.05,.47+j*.22,.15,.14,.28)}
 const fan=group(body,0,1.37,1.11),fanGeo=new T.Group();for(let j=-3;j<=3;j++)orb(fanGeo,j%2?0x48baec:0xb5a5ec,j*.22,Math.abs(j)*.04,0,.17,.56,.53,-.5,0,-j*.19);bake(fan,fanGeo);appendages.push(fan)
 const head=new T.Group();shape(head,poleG,0xa8a2de,0,.42,-.25,.18,1.1,.19,-.28);orb(head,0xb6afe8,0,1.07,-.52,.36,.38,.48);shape(head,coneG,0xffb63f,0,.95,-1.02,.25,.65,.29,-PI/2)
 for(const a of [-1,1]){orb(head,0x32254a,a*.22,1.14,-.79,.075,.1,.06);orb(head,cream,a*.24,1.19,-.83,.028,.03,.018)}
 for(let j=-1;j<=1;j++)shape(head,coneG,0xffd45b,j*.11,1.52,-.47,.09,.3,.09,0,0,j*.28);bake(face,head)
 }else if(breed===8){
 orb(g,fur,0,.88,.15,.95,.82,1.32);orb(g,0xa6c3c6,0,.61,.15,.8,.44,1.1);orb(g,0x55778d,0,1.13,.94,.84,.47,.55)
 const head=new T.Group();orb(head,0x7c9daf,0,.06,-.37,.8,.66,.74);orb(head,0x52768c,0,-.14,-.94,.44,.49,.49);orb(head,0x355064,0,-.37,-1.22,.35,.28,.24)
 for(const a of [-1,1]){orb(head,0x476680,a*.54,.57,-.25,.2,.28,.16);orb(head,0x22374d,a*.59,.22,-.73,.105,.14,.08);orb(head,cream,a*.59,.27,-.79,.034,.035,.027);shape(head,coneG,0xc9f2ff,a*.42,.7,-.63,.23,.73,.23,.3,0,-a*.3);rock(head,0xc3e7fa,a*.37,1.01,-.6,.29,.22,.27)}
 for(let j=0;j<3;j++)rock(g,0x93cade,0,1.57,.63+j*.24,.24,.21,.22);bake(face,head)
 }else if(!hop){
 shape(g,id<2?fineG:orbG,fur,0,.85,.08,.79,.76,1.18)
 orb(g,0xffc079,0,.65,.15,.71,.5,1.08)
 orb(g,coat,0,1.12,-.76,.81,.62,.5)
 const head=new T.Group()
 const skull=group(head,0,-1.25,.8)
 shape(skull,id<2?fineG:orbG,fur,0,1.48,-1.01,.81,.79,.81)
 shape(skull,id<2?fineG:orbG,0xab6339,0,1.37,-1.59,.68,.51,.48)
 orb(skull,brown,0,1.47,-1.98,.46,.26,.15)
 orb(skull,0x331a24,0,1.12,-1.93,.29,.14,.088)
 for(let a of [-1,1]){
 if(breed===0){const ear=group(face,a*.56,.77,.01),src=new T.Group();orb(src,fur,0,0,0,.18,.235,.141,0,0,-a*.35);orb(src,brown,a*.015,.03,-.06,.126,.154,.102);bake(ear,src);appendages.push(ear)}else{orb(skull,fur,a*.56,2.02,-.79,.18,.235,.141,0,0,-a*.35);orb(skull,brown,a*.575,2.05,-.85,.126,.154,.102)}
 orb(skull,0x231523,a*.565,1.68,-1.49,.102,.126,.1)
 orb(skull,0xffffff,a*.58,1.726,-1.562,.042,.04,.035)
 box(skull,cream,a*.065,1.17,-2.02,.119,.125,.055)
 orb(skull,0x793b27,a*.71,1.26,-1.24,.095,.095,.095)
 box(skull,0x6c3724,a*.7,1.5,-.87,.055,.09,.99,-.45)
 }
 for(let a of [-1,1]){
 orb(skull,0xf7956a,a*.656,1.48,-1.376,.102,.07,.077)
 orb(skull,0x2a1822,a*.178,1.51,-2.11,.052,.038,.022)
 box(g,gold,a*.68,1.12,-.14,.092,.14,.19)
 box(g,brown,a*.67,1.12,-.14,.07,.66,.145)
 }
 if(breed===0){
 for(let a of [-1,0,1])rock(skull,0xf8a341,a*.14,2.23,-1.22,.135,.185,.22,.45,0,-a*.42)
 orb(g,coat,0,1.02,.88,.655,.23,.33)
 for(let a of [-1,0,1])box(g,cream,a*.21,1.04,1.194-Math.abs(a)*.035,.103,.103,.04,0,0,.785)
 }else if(breed===1){
 for(let a of [-1,1]){
 orb(skull,fur,a*.53,2.24,-.82,.189,.427,.134,-.2,0,-a*.45)
 orb(skull,0xffaf59,a*.54,2.23,-.94,.123,.3,.064,-.16,0,-a*.45)
 for(let j=0;j<3;j++)orb(g,0xffdd6a,a*(.225+j*.165),.94,1.164-j*.131,.068,.385,.068,.09,0,-a*.2)
 }
 for(let j=0;j<4;j++)rock(skull,0xffbf23,0,2.18,-1.5+j*.22,.137,.312,.21,.58)
 }else if(breed===4){
  for(let a of [-1,1]){
   shape(skull,coneG,0x491f24,a*.51,2.32,-.88,.31,1,.34,0,0,-a*.18)
   shape(skull,coneG,0xffaf51,a*.51,2.34,-1.02,.17,.7,.17,0,0,-a*.18)
   for(let j=0;j<4;j++)shape(g,coneG,j%2?0xff8239:0xffc52b,a*.69,1.29,-.64+j*.36,.26,.95,.26,-.46,0,-a*.4)
  }
  orb(extra,0x9f321f,0,0,.37,.28,.3,.72,-.25)
  orb(extra,cream,0,.18,.89,.21,.22,.35,-.25)
 }else if(breed===3){
  orb(extra,0x553996,0,0,0,.94,.92,.67)
  for(let i=0;i<26;i++){
   const a=i*.4,r=.74-i*.025
   rock(extra,0xffcb3f,r*cos(a),r*sin(a),.39+.29*(1-r),.12,.12,.12)
  }
  for(const a of [-1,1]){
   cyl(skull,0x2d9d87,.38*a,2.33,-1,.078,.79,.078)
   orb(skull,0xffd845,.38*a,2.76,-1,.19,.2,.19)
  }
 }else{
 for(let j=0;j<5;j++){
 const z=.42+j*.17
 orb(g,j%2?0x604233:0x845632,0,.92,z,.855-j*.05,.69-j*.048,.325)
 box(g,0xffbd33,0,1.37-j*.039,z+.19,.175,.151,.15,0,0,.78)
 }
 for(let j=0;j<4;j++)rock(skull,0x75402f,0,2.12,-1.49+j*.24,.52,.218,.253)
 for(let a of [-1,1])for(let j=0;j<3;j++)shape(g,coneG,cream,a*.651,1.17,.49+j*.23,.12,.37,.128,0,0,-a*.9)
 }
 bake(face,head)
 }
 if(flex){
  if(id<2)bake(flex,extra)
  else{extra.position.copy(flex.position);g.add(extra)}
 }
 // Aplicações já entram no lote da sela. Mantêm a silhueta de costas.
 for(const a of [-1,1]){
  tagged(box(g,coat,a*.72,1.22,.32,.12,.55,.82,-.13,0,a*.12),1)
  box(g,cream,a*.795,1.06,.34,.028,.062,.76,-.13)
  tagged(box(g,coat,a*.62,1.22,.77,.32,.45,.12,.21,0,a*.12),1)
  box(g,gold,a*.62,1.21,.86,.14,.14,.045,.14,0,PI/4)
  if(breed===0)for(let j=0;j<3;j++)rock(g,0xf4a856,a*(.45+.105*j),.79+.14*j,1.03-j*.12,.12,.15,.09)
  if(breed===1)for(let j=0;j<3;j++)shape(g,coneG,0xf5c060,a*(.41+j*.1),1.33,.65-j*.11,.12,.42,.15,-.56,0,-a*.29)
  if(breed===2)for(let j=0;j<4;j++)rock(g,0xc49c66,a*(.76-j*.055),1.09,.51+j*.185,.11,.14,.16)
  if(breed===3)for(let j=0;j<4;j++)rock(g,0xb393fa,a*.85,1.12+.15*sin(j),.79+j*.14,.13,.19,.14)
  if(breed===4)for(let j=0;j<4;j++)shape(g,coneG,0xffc066,a*.63,1.15,.5+j*.14,.15,.38,.17,-.88,0,-a*.4)
  if(breed===5)for(let j=0;j<3;j++)rock(g,0xffc389,a*.51,1.12,.57+j*.12,.14,.09,.16)
  if(breed===6)for(let j=0;j<4;j++)orb(g,0xc5f575,a*(.86-.05*j),.92+.12*sin(j),.35+j*.18,.106,.085,.15)
  if(breed===7)for(let j=0;j<3;j++)rock(g,0x64e7ec,a*.78,1.02+j*.09,.36+j*.21,.094,.15,.21)
  if(breed===8)for(let j=0;j<3;j++)rock(g,0x9ed6ea,a*(.82-j*.12),1.08+j*.05,.61+j*.23,.17,.18,.26)
 }
 orb(g,brown,0,1.44,.17,.72,.24,.78)
 tagged(orb(g,coat,0,1.5,.12,.72,.18,.74),1)
 for(const a of [-1,1]){box(g,brown,a*.61,1.32,.15,.09,.25,.73);box(g,gold,a*.64,1.3,.13,.13,.18,.19);for(let j=0;j<3;j++)box(g,cream,a*.64,1.52,.33-j*.25,.065,.04,.06)}
 // Fivelas, correias e medalhão de identificação.
 if(id<2)for(const a of [-1,1]){
  box(g,brown,.79*a,1.18,.4,.067,.18,.69,-.08)
  box(g,gold,.842*a,1.17,.45,.094,.22,.25,-.08)
  box(g,ink,.901*a,1.17,.45,.036,.116,.148,-.08)
  for(const j of [-1,0,1])shape(g,lowOrbG,cream,.834*a,1.305,.46+j*.175,.035,.04,.04)
  shape(g,lowOrbG,0x412331,.684*a,.68,.42,.072,.224,.104,-.2)
 }
 bake(body,g)
 const rider=group(body,0,1.5,0),scarf=id===1?0x2ac8ce:0xed3632
 const riderMesh=new T.Mesh(pilotGeometry(id,lightweight),base)
 rider.add(riderMesh)
 const ribbon=group(rider,0,.83,.19)
 const sash=new T.Group();tagged(box(sash,scarf,0,.1,.64,.34,.075,1.35,-.16),0)
 tagged(orb(sash,scarf,0,-.04,-.29,.47,.18,.44),0)
 box(sash,0xffaf28,0,.185,1.15,.35,.08,.08,-.16);bake(ribbon,sash)
 let feet=[]
 if(breed===3){
 // O pé muscular substitui as quatro patas e acompanha a ondulação do casco.
 for(let j=0;j<3;j++){
  const pad=group(root,0,.25,.79-j*.74),sole=new T.Group()
  orb(sole,0x2a9a89,0,0,0,.81,.29,.68)
  orb(sole,0xc1f38b,0,-.11,0,.83,.15,.67)
  bake(pad,sole);feet.push(pad)
 }
 }else if(!hop)for(let i=0;i<(breed===7?2:4);i++){
 let leg=group(root,i%2?.48:-.48,.64,breed===7?.16:i<2?.69:-.63)
 let f=new T.Group()
 if(breed===7){shape(f,poleG,0xdaad65,0,-.07,0,.1,.75,.12);orb(f,0xe4a747,0,-.43,-.14,.2,.10,.35)}else orb(f,fur,0,-.1,0,breed===6||breed===8?.34:.245,.37,breed===6||breed===8?.46:.28)
 orb(f,breed===6?0x388f5b:breed===7?0xdca64d:breed===8?0x364f63:0x653724,0,-.45,-.065,breed===6?.36:.2,.19,.277)
 if(breed===6)for(let j=-1;j<=1;j++)orb(f,0xa1e978,j*.18,-.43,-.29,.105,.08,.23)
 if(id<2&&breed!==6&&breed!==7){
  for(const a of [-1,1])shape(f,lowOrbG,breed===2?cream:0x462835,a*.079,-.51,-.275,.084,.077,breed===2?.17:.083)
  if(breed!==3)cyl(f,breed===8?0xbfeaff:gold,0,-.327,0,.212,.056,.216)
 }
 leg.userData.rest=leg.position.x;bake(leg,f);feet.push(leg)
 }
 let shadow=shape(root,shadowPlane,contactMaterial,0,.072,.05,1.26,1,1.88)
 shadow.userData.contact=true
 const proxySource=new T.Group()
 const long=breed===7?1.08:breed===8?1.35:1.1
 shape(proxySource,lowOrbG,fur,0,.87,.17,breed===7?.62:.83,.65,long)
 shape(proxySource,lowOrbG,fur,0,breed===7?2.03:1.45,-.88,breed===7?.32:.62,.58,.66)
 if(breed===7)box(proxySource,0xe3ae52,0,1.53,-.68,.19,1.35,.25,-.2)
 for(let i=0;i<(breed===7?2:4);i++)box(proxySource,fur,i%2?.44:-.44,.35,i<2?.65:-.62,.34,.67,.36)
 shape(proxySource,lowOrbG,coat,0,1.95,0,.5,.56,.36);shape(proxySource,lowOrbG,coat,0,2.83,-.12,.61,.55,.58)
 const proxy=bake(root,proxySource);proxy.visible=false
 return {root,body,ribbon,feet,shadow,face,rider,riderMesh,lightweight,defaultPilot:id,pilotId:id,hop,appendages,proxy,flex:id<2?flex:null,lookKey:null}
 
}
function sky(scene){
 const {mat:waterMat,clock:waterClock,foamMix}=animatedWater()
 const sky=new T.Mesh(new T.SphereGeometry(405,32,18),new T.ShaderMaterial({uniforms:{top:{value:new T.Color(0x169bfa)},bottom:{value:new T.Color(0xc8f5ff)},night:{value:0}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top;uniform vec3 bottom;uniform float night;varying vec3 v; void main(){vec3 dir=normalize(v);float t=smoothstep(-.03,.51,dir.y);vec3 col=mix(bottom,top,t);vec2 st=vec2(atan(dir.z,dir.x),asin(dir.y))*95.;vec2 cell=floor(st);float h=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);float star=step(.992,h)*(1.-smoothstep(.04,.16,length(fract(st)-.5)))*smoothstep(.15,.45,dir.y);float moon=smoothstep(.985,.988,dot(dir,normalize(vec3(-.6,.62,.43))));col+=vec3(.72,.83,1.)*(star+moon*.65)*night;gl_FragColor=vec4(col,1.);\n#include <colorspace_fragment>\n}' }))
 scene.add(sky)
 let g=new T.Group()
 for(let i=0;i<24;i++){
 let a=i*PI/12,x=cos(a)*230-105,z=sin(a)*230-20
 rock(g,0x459a88,x,-20,z,44,60+random()*41,42)
 if(i%2){
 let balloon=group(g,x*.7,36+random()*19,z*.65)
 orb(balloon,pick(accents),0,0,0,6,7.5,6)
 orb(balloon,cream,0,0,0,6.1,3,6.1)
 box(balloon,wood,0,-8,0,3,2,3)
 }}
 bake(scene,g)
 // Três nuvens por setor do céu, preservando o descarte pelo campo de visão.
 for(let sector=0;sector<6;sector++){
  const src=new T.Group()
  for(let i=sector*3;i<sector*3+3;i++){
   const a=i*.35,cloud=group(src)
   for(let j=-2;j<=2;j++)rock(cloud,0xfffef7,10*j,random()*3,random()*5,11,6+random()*7,9)
   cloud.position.set(125*cos(a),29+random()*23,125*sin(a));cloud.rotation.y=-a+PI/2
  }
  bake(sky,src)
 }
 const water=box(scene,waterMat,-90,-3.5,0,620,.35,610)
 return {sky,water,waterClock,foamMix}
}
export function createWorld(container){
 let canvas=document.createElement('canvas'),opts={antialias:true,alpha:false,powerPreference:'high-performance'}
 let context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts)
 let renderer=context?new T.WebGLRenderer({canvas,context,...opts}):software()
 container.appendChild(renderer.domElement)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.12,490),rotors=[]
 scene.fog=new T.FogExp2(0xb5edff,.008)
 const {sky:skybox,water,waterClock,foamMix}=sky(scene)
 const budget=new RenderBudget();let panels=1,warmed=false,settings=preferences()
 const effectiveScale=()=>settings.quality==='low'?Math.min(.73,budget.scale):settings.quality==='high'?Math.max(.86,budget.scale):budget.scale
 if(context){for(const tex of Object.values(detailMaps)){tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());renderer.initTexture(tex)}}
 scene.add(new T.HemisphereLight(0xfff9eb,0xffceac,1.95))
 let sun=new T.DirectionalLight(0xfff6e4,1.75);sun.position.copy(light);scene.add(sun)
 const field=createWeather(base)
 scene.add(field.mesh)
 let lastFront=null
 const chunks=[]
 function weatherAt(time,s=0){
  const w=fronts(course,time,settings.reduced,settings.climate,s),theme=palette[course.id],clock=settings.reduced?0:time
  const tint=base.color.setRGB(w.light,w.light,w.light)
  if(course.rain)tint.r*=.91
  if(course.cup==='brasa'){tint.r*=1.09;tint.b*=.88}
  if(course.cup==='vendaval'){tint.b*=1.12;tint.r*=.94}
  floorMaterial.color.copy(tint)
  scene.fog.density=theme.density*w.fog
  skybox.material.uniforms.top.value.set(theme.top).multiplyScalar(w.light)
  skybox.rotation.y=clock*(course.cup==='vendaval'?.025:.006)
  waterClock.value=clock;foamMix.value=w.foam
  roadWeather.value.set(clock,settings.quality==='low'?0:w.wet)
  lastFront=w
  return w
 }
 let course,geometry,scenery,mirrored=false
 function reflectScene(value){mirrored=!!value;scene.scale.x=mirrored?-1:1;scenery?.traverse(o=>{if(o.userData.mirrorLabel)o.scale.x=mirrored?-1:1})}
 function setCourse(next,mirror=false){
  if(course===next){reflectScene(mirror);return geometry}
  if(scenery){
   scene.remove(scenery)
   scenery.traverse(o=>{
    if(!o.isMesh)return
    o.geometry.dispose()
    if(o.material!==base&&o.material!==floorMaterial){o.material.map?.dispose();o.material.dispose()}
   })
  }
  chunks.length=rotors.length=0
  seed=199
  course=next
  const theme=palette[course.id];scene.fog.color.set(theme.fog);scene.fog.density=theme.density
  skybox.material.uniforms.top.value.set(theme.top);skybox.material.uniforms.bottom.value.set(theme.bottom);skybox.material.uniforms.night.value=theme.night||0
  // A água usa material próprio para não recolorir outros objetos.
  water.material.color.set(theme.water);scene.userData.theme=theme
  geometry=course===circuits[0]?first:layout(course)
  scenery=group(scene)
  track(scenery,rotors,chunks,course,geometry)
  reflectScene(mirror)
  return geometry
 }
 setCourse(circuits[0])
 let drivers=colors.map((_,i)=>mount(scene,i,i%3,!context&&i>=2))
 const originalRival=drivers[1],guests=new Map([[1,originalRival]])
 function rival(r){
  const b=r?.breed??1
  if(!guests.has(b))guests.set(b,mount(scene,1,b))
  drivers[1].root.visible=false
  drivers[1]=guests.get(b)
 }
 const choices=[drivers[0],mount(scene,0,1),mount(scene,0,2),mount(scene,0,3),mount(scene,0,4),mount(scene,0,5),mount(scene,0,6),mount(scene,0,7),mount(scene,0,8)]
 function select(id){for(let m of choices)m.root.visible=false;drivers[0]=choices[id];choices[id].root.visible=true}
 function show(id,t,look=defaultLook()){
 setPanels(1)
 const {at,frame}=geometry
 select(id)
 for(let m of drivers.slice(1))m.root.visible=false
 field.mesh.visible=false
 const m=drivers[0],s=71;setNear(m,true);applyLook(m,look)
 m.root.position.copy(at(s));m.root.rotation.set(Math.asin(frame(s).d.y),frame(s).yaw,Math.atan(frame(s).bank),'YXZ')
 m.body.scale.set(1,1+(settings.reduced?0:.016*sin(t*3+id)),1);m.body.position.set(0,.046*sin(t*3),0);m.body.rotation.set(0,0,0)
 m.rider.rotation.set(-.033*sin(t*3),0,0)
 if(!settings.reduced)celebrate(m,t,.48)
 m.face.rotation.set(.04*sin(t*3),.14*sin(t*2),0)
 m.ribbon.rotation.x=.17*sin(t*7)
 animateAppendages(m,t,0,0,0)
 if(m.flex)m.flex.rotation.set(.08*sin(t*3),.1*sin(t*2),id===3?.12*sin(t*2):0)
 if(m.wheel)m.wheel.rotation.z=settings.reduced?0:t*3
 m.ribbon.rotation.y=0
 trail.visible=look[2]>=0&&!settings.reduced; if(trail.visible)updateTrail(m.root.position,t,look[2],frame(s).yaw)
 m.hop?.(t,0,0,0,0,0)
 for(let [i,leg] of m.feet.entries()){
  leg.rotation.set(0,0,0);leg.position.x=leg.userData.rest||0
  leg.position.y=id===3?.25+.028*sin(t*4+i*2):.665;leg.scale.setScalar(1)
 }
 camera.aspect=innerWidth/innerHeight
 const tiny=camera.aspect<=1
 camera.fov=tiny?52:43
 const orbit=settings.reduced?.72:.82+.4*sin(t*.78)
 const dist=m.hop?8.1:7.7
 const pos=at(s+dist*cos(orbit),dist*sin(orbit),2.6)
 if(tiny)pos.lerp(at(s),-.36)
 camera.position.copy(pos)
 camera.lookAt(at(s,0,tiny?-.42:1.8))
 camera.updateProjectionMatrix()
 if(!tiny)camera.setViewOffset(innerWidth,innerHeight,-innerWidth*.188,0,innerWidth,innerHeight)
 else camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.075,innerWidth,innerHeight)
 skybox.position.copy(camera.position)
 for(let [mid,props,floor,detail] of chunks){const d=Math.abs(mod(mid-s+450)-450);props.visible=floor.visible=d<210;detail.visible=d<(panels===2?context?50:35:effectiveScale()<.85?60:100)}
 weatherAt(t)
 render()
 camera.clearViewOffset()
 }
 // Réplica visual sem colisões. A mesma malha serve para todas as voltas.
 function setNear(m,near){
 m.proxy.visible=!near;m.body.visible=near;m.feet.forEach(f=>f.visible=near);m.shadow.visible=near
 }
 function animateAppendages(m,t,ready,air,lean){
 if(m.appendages.length===1){const a=m.appendages[0];a.rotation.x=-.16-.32*ready-.4*air+.09*sin(t*5);a.rotation.y=lean*.75;a.scale.x=1+.42*ready+.18*air}
 else m.appendages.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.09*sin(t*5+i)+.32*ready+.2*air);a.rotation.x=.13*sin(t*7+i)})
 }
 const phantom=mount(scene,0,0)
 const tint=new T.MeshBasicMaterial({color:0x61ffff,transparent:true,opacity:.36,depthWrite:false})
 phantom.root.traverse(o=>{if(o.isMesh)o.material=tint})
 phantom.root.visible=false
 const armor=drivers.map(()=>{const obj=new T.Group()
  for(let i=0;i<9;i++)box(obj,0x66f5ff,1.35*cos(i*.698),0,1.35*sin(i*.698),.65,.16,.13,0,-i*.698+PI/2)
  const ring=bake(scene,obj);ring.visible=false;return ring
 })
 const vines=Array.from({length:12},()=>{
  const obj=new T.Group()
  for(let j=0;j<4;j++)cyl(obj,j%2?0xa9f540:0x398b3b,0,j*.16,0,.75-j*.09,.1,.75-j*.09)
  const spring=bake(scene,obj);spring.visible=false;return spring
 })
 let fruit=new T.Group()
 orb(fruit,0xfc2630,0,0,0,.51,.55,.51)
 orb(fruit,0xfffaaf,.16,.22,.393,.105,.132,.085)
 orb(fruit,0x85da1e,.22,.62,0,.32,.136,.16,0,0,.46)
 box(fruit,wood,0,.53,0,.08,.37,.08)
 let model=bake(scene,fruit);model.visible=false
 const basket=new T.Group()
 cyl(basket,0x224773,0,0,0,.72,.36,.72,PI/2)
 cyl(basket,0x237ab9,0,0,.19,.63,.04,.63,PI/2)
 for(const [x,y,w,h] of [[0,.41,.42,.13],[-.2,.3,.13,.19],[.2,.24,.13,.34],[.1,.08,.25,.14],[0,-.04,.14,.22],[0,-.34,.16,.16]]){
  box(basket,0xffef8c,x,y,.24,w,h,.05)
 }
 const prize=bake(scene,basket);prize.visible=false
 const vortex=new T.Group()
 for(let j=0;j<45;j++){
  const a=j*PI*.17
  box(vortex,j%3?0xaaf9ff:0xf1faff,2.8*cos(a),j*.18,2.8*sin(a),1.2,.08,.14,0,-a+PI/2,.14)
 }
 const wind=bake(scene,vortex);wind.visible=false
 let items=Array.from({length:15},()=>{
 let o=group(scene);let m=prize.clone();m.visible=true;o.add(m)
 let ring=new T.Mesh(new T.TorusGeometry(.84,.056,6,24),new T.MeshBasicMaterial({color:0xffed58}));o.add(ring);return o})
 const marker=group(scene)
 marker.position.copy(first.at(gate,3.68,.16))
 marker.rotation.order='YXZ';marker.rotation.y=first.frame(gate).yaw;marker.rotation.x=first.frame(gate).d.y
 const beacon=model.clone();beacon.visible=true;marker.add(beacon);beacon.scale.setScalar(1.65)
 const dashed=group(marker),dashSource=new T.Group()
 for(let i=0;i<16;i++){
 let a=i*PI/8
 box(dashSource,new T.MeshBasicMaterial({color:i%2?0xffe743:0xffffff}),sin(a)*2.76,0,cos(a)*2.76,.78,.105,.28,0,a)
 }
 bake(dashed,dashSource)
 const hot=new T.Mesh(new T.RingGeometry(.86,1,32),new T.MeshBasicMaterial({color:0xff244b,side:T.DoubleSide}))
 hot.rotation.x=-PI/2;marker.add(hot)
 const waves=Array.from({length:6},()=>{
 const obj=group(scene)
 let shell=hot.clone();shell.material=new T.MeshBasicMaterial({color:0xffce24,side:T.DoubleSide})
 obj.add(shell)
 let foam=hot.clone();foam.material=new T.MeshBasicMaterial({color:0xfff6c7,side:T.DoubleSide});obj.add(foam)
 obj.visible=false
 return {obj,shell,foam,life:0}
 })
 let wi=0
 function explosion(b){
 const {frame,routeAt}=geometry
 const w=waves[wi++%waves.length]
 w.obj.position.copy(routeAt(b.s,b.x,.25,b.path));w.life=.52
 w.obj.rotation.order='YXZ';w.obj.rotation.y=frame(b.s).yaw;w.obj.rotation.x=frame(b.s).d.y
 burst(b.s,b.x,24,b.path)
 }
 let bombs=drivers.map(()=>{
 let fruit=model.clone();scene.add(fruit)
 let ring=new T.Mesh(new T.RingGeometry(.9,1,48),new T.MeshBasicMaterial({color:0xff293b,side:T.DoubleSide}));ring.rotation.x=-PI/2;scene.add(ring)
 let inner=ring.clone();inner.material=new T.MeshBasicMaterial({color:0xffea55,side:T.DoubleSide});scene.add(inner)
 return {fruit,ring,inner}
 })
 const particles=Array.from({length:48},()=>{let o=box(scene,pick([0xffcf28,0xff7426,0xffffff,0x52fffe]),0,0,0,.14,.14,.14);o.visible=false;return o})
 const sparkBatch=context?new T.InstancedMesh(boxG,new T.MeshBasicMaterial({color:0xffffff}),particles.length):null
 if(sparkBatch){sparkBatch.frustumCulled=false;sparkBatch.instanceMatrix.setUsage(T.DynamicDrawUsage);sparkBatch.setColorAt(0,new T.Color(0xffffff));sparkBatch.instanceColor.setUsage(T.DynamicDrawUsage);sparkBatch.count=0;scene.add(sparkBatch);for(const p of particles)scene.remove(p)}
 const trailSrc=new T.Group();for(let i=0;i<12;i++){const a=i*2.399;shape(trailSrc,tetra,0xffffff,sin(a)*(.23+i*.04),.11+(i%3)*.1,.9+i*.24,.15,.25,.15,0,a,a)}
 const trail=bake(scene,trailSrc);trail.geometry.deleteAttribute('color');trail.material=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.73,depthWrite:false,side:T.DoubleSide});trail.visible=false
 function updateTrail(pos,t,color,yaw){trail.position.copy(pos);trail.position.y+=.23;trail.rotation.y=yaw;trail.scale.set(1+.12*sin(t*9),.85+.15*sin(t*7),1+.15*sin(t*11));trail.material.color.setHex(colorOf(color)??0x54e7ed)}
 // Um evento por jogador, independente da posição da outra câmera.
 const impacts=[0xff733c,0xffcd72,0xb57949,0xbacde2,0xffdf8a,0x77e6ff].map((color,index)=>{
  const src=new T.Group()
  for(let i=0;i<12;i++){
   const a=PI*i/6,h=index===0?.52:i%2?.15:.28
   const part=group(src);part.rotation.y=a
   shape(part,tetra,i%3===0?cream:color,0,h,.98,index===0?.18:.12,h,.1,.62)
   box(part,color,0,.045,1,.35,.045,.09)
  }
  return bake(new T.Group(),src).geometry
 })
 const contacts=[0,1].map(()=>{
  const obj=new T.Mesh(impacts[0],base);obj.visible=false;scene.add(obj)
  return {obj,life:0,duration:0,hit:false}
 })
 function contact(r,kind,ground){
  const pulse=contacts[r.id]
  if(!pulse||settings.reduced)return
  pulse.hit=kind==='hit'
  pulse.duration=pulse.life=pulse.hit?.38:.26
  const wet=course.rain&&settings.climate!=='calm'||r.recovery&&course.id==='porto'
  const obj=pulse.obj
  obj.geometry=impacts[wet?5:pulse.hit?0:ground+1]
  obj.position.copy(geometry.routeAt(r.s,r.x,.09,r.path))
  const f=geometry.frame(r.s)
  obj.rotation.set(Math.asin(f.d.y),f.yaw,Math.atan(f.bank),'YXZ')
  if(pulse.hit)burst(r.s,r.x,10,r.path)
 }
 function advanceContacts(dt){
  for(const pulse of contacts){
   const obj=pulse.obj
   pulse.life=settings.reduced?0:Math.max(0,pulse.life-dt)
   obj.visible=pulse.life>0
   if(!obj.visible)continue
   const u=1-pulse.life/pulse.duration,width=.52+(pulse.hit?1.9:1.5)*(1-(1-u)**2)
   obj.scale.set(width,(.12+sin(PI*u))*(pulse.hit?1.6:1.1),width)
  }
 }
 for(const p of particles)p.userData.v=V()
 let pi=0
 function burst(s,x,n=15,path=0){
 if(settings.reduced)n=Math.min(n,4)
 const {routeAt}=geometry
 const origin=routeAt(s,x,.48,path)
 for(let i=0;i<n;i++){
  const p=particles[pi++%particles.length]
  p.position.copy(origin);p.visible=true;p.userData.t=.62
  p.userData.v.set((Math.random()-.5)*10,Math.random()*8,(Math.random()-.5)*10)
 }
 }
 function render(){
  if(context&&!warmed){
   const hidden=[];scene.traverse(o=>{if(!o.visible){hidden.push(o);o.visible=true}})
   try{renderer.compile(scene,camera);warmed=true}finally{for(const o of hidden)o.visible=false}
  }
  if(sparkBatch){let n=0;for(const p of particles)if(p.visible){p.updateMatrix();sparkBatch.setMatrixAt(n,p.matrix);sparkBatch.setColorAt(n++,p.material.color)}sparkBatch.count=n;sparkBatch.instanceMatrix.needsUpdate=true;if(sparkBatch.instanceColor)sparkBatch.instanceColor.needsUpdate=true}
  renderer.render(scene,camera)
 }
 function setPanels(n){
 if(panels===n)return
 panels=n;size()
 }
 function size(){
 let w=innerWidth,h=innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt((panels===2?1350000:1900000)/(w*h)))*effectiveScale())
 if(context)renderer.setSize(w,h);else renderer.setSize(w,h,panels,effectiveScale());camera.aspect=w/h/panels;camera.updateProjectionMatrix()
 }
 function configure(raw){
 settings={...preferences(raw),climate:climateMode(raw?.climate)}
 if(context){const quality=settings.quality==='low'?1:settings.quality==='high'?8:4,cap=renderer.capabilities.getMaxAnisotropy();for(const tex of [detailMaps.props,detailMaps.road]){const a=Math.min(cap,quality);if(tex.anisotropy!==a){tex.anisotropy=a;tex.needsUpdate=true}}}
 size()
 }
 size();window.addEventListener('resize',size)
 // Semáforo suspenso. As lâmpadas e os confetes são reutilizados.
 const signal=group(scene),housing=new T.Group(),lights=[]
 box(housing,0x101e42,0,0,0,4.52,1.54,.69)
 for(const a of [-1,1]){
  box(housing,0xffbf29,0,a*.78,0,4.52,.14,.7)
  box(housing,0x12b8bd,a*2.38,0,0,.28,1.72,.8)
  for(let j=0;j<3;j++)box(housing,j===1?0xffbc28:cream,a*(2.93-.14*j),.41-j*.39,0,1.35-.32*j,.28,.21,0,0,a*.22)
 }
 for(let j=-1;j<=1;j++){
  cyl(housing,0x677699,j*1.45,0,.4,.65,.14,.65,PI/2)
  const bulb=orb(signal,new T.MeshBasicMaterial({color:0x301f3b}),j*1.45,0,.51,.55,.55,.23)
  orb(housing,0xfffbce,j*1.45-.13,.17,.73,.112,.102,.04)
  lights.push(bulb)
 }
 bake(signal,housing)
 const scraps=new T.Group()
 for(let i=0;i<94;i++)box(scraps,accents[i%5],sin(i*8)*7.2,(i%13)*.72,cos(i*11)*7,.13,.25,.026,i*.25,i*.41,i)
 const confetti=bake(scene,scraps)
 const eventModels=hotCrossings.map(()=>{
  const root=group(scene),cartSource=new T.Group(),floatSource=new T.Group(),bellowsSource=new T.Group(),ferrySource=new T.Group(),moonSource=new T.Group(),roofSource=new T.Group(),flagSource=new T.Group()
  box(cartSource,0x61404b,0,.55,0,2.4,1.05,2.15);box(cartSource,0xe1ab4f,0,1.13,0,2.5,.17,2.2)
  for(const side of [-1,1])for(const z of [-.7,.7])cyl(cartSource,0x352d3f,side*1.05,.25,z,.35,.25,.35,0,0,PI/2)
  for(let i=0;i<4;i++)rock(cartSource,0xffdf7c,(i%2-.5)*.9,1.3,Math.floor(i/2)*.55-.25,.45,.5,.4)
  floatCar(floatSource);floatSource.scale.setScalar(.65)
  for(let i=0;i<5;i++)box(bellowsSource,i%2?0xc35c3c:0x6d3d44,0,.35+i*.23,0,2.25-i*.1,.2,1.3)
  // Vento (bandeira móvel), balsa, plataforma e toldo: um lote por tipo.
  box(flagSource,0xb8e5ff,0,1.25,0,.12,2.5,.12);for(let j=0;j<3;j++)box(flagSource,j%2?0xffffff:0x53e1bd,.48+j*.49,2.18-j*.09,0,.51,.45,.07,0,0,-.12);orb(flagSource,0xeaffff,0,2.52,0,.12,.12,.12)
  for(let j=-2;j<=2;j++)box(ferrySource,0xb77c47,j*.46,-.25,0,.44,.42,3.8);for(const a of [-1,1])box(ferrySource,0x6b4e54,a*1.25,-.02,0,.17,.18,3.9)
  box(moonSource,0x8174a8,0,-.2,0,3.25,.39,3.2);box(moonSource,0x9bdfff,0,.01,0,3.36,.08,3.28)
  for(let j=-3;j<=3;j++)box(roofSource,j%2?0xffeac8:0xd95c9f,j*.43,-.05,0,.44,.23,3.4,0,0,j*.035)
  const cart=bake(root,cartSource),allegory=bake(root,floatSource),bellows=bake(root,bellowsSource),ferry=bake(root,ferrySource),moon=bake(root,moonSource),roof=bake(root,roofSource),flag=bake(root,flagSource)
  allegory.position.y=-2.5
  const tell=new T.Mesh(new T.RingGeometry(.82,1,24),new T.MeshBasicMaterial({color:0xffb73b,side:T.DoubleSide,transparent:true,opacity:.85,depthWrite:false}));tell.rotation.x=-PI/2;tell.position.y=.13;tell.scale.setScalar(1.7);root.add(tell)
  const plume=group(root);for(let j=0;j<5;j++)orb(plume,0xffb55e,0,.55+j*.38,0,.75-j*.1,.38,.75-j*.1)
  root.visible=false;return {root,cart,allegory,bellows,tell,plume,ferry,moon,roof,flag}
 })
 // A barreira inteira é uma malha. Cada copa usa um topo próprio.
 const gates=[0xe74353,0x138cae,0xae3530,0x8648bb].map((paint,i)=>{
  const src=new T.Group()
  box(src,ink,0,.58,0,1.96,1.06,.79)
  box(src,paint,0,.61,.08,1.86,.9,.7)
  for(const a of [-1,1]){
   box(src,cream,a*.78,.61,.45,.14,.91,.06,0,0,-.18)
   box(src,0xffb637,0,.61+a*.49,0,2,.095,.91)
   cyl(src,ink,a*.75,.19,0,.21,.38,.21,0,0,PI/2)
   if(i===0)shape(src,lowOrbG,a===1?0xff5e38:0x91cc47,a*.41,1.32,0,.26,.27,.26)
   if(i===1)shape(src,coneG,0x91f2ff,a*.4,1.26,0,.25,.52,.25,0,0,-a*.35)
   if(i===2)rock(src,0xff8831,a*.43,1.3,0,.25,.28,.25)
   if(i===3)for(let j=0;j<3;j++)box(src,0xcdecff,a*(.6+j*.1),1.17+j*.115,0,.57-j*.12,.11,.28,0,0,a*.26)
  }
  for(const a of [-1,1])box(src,0xffea31,-a*.09,.62-a*.18,.49,.21,.46,.05,0,0,-.57)
  box(src,0xffeb37,0,.62,.495,.48,.14,.05)
  // Losango elevado para manter o aviso legível atrás do próprio piloto.
  box(src,ink,0,3.08,0,1.19,1.19,.09,0,0,PI/4)
  box(src,0xffcb33,0,3.08,.07,1.04,1.04,.055,0,0,PI/4)
  for(const a of [-1,1])box(src,ink,-a*.085,3.08-a*.18,.12,.2,.46,.035,0,0,-.57)
  box(src,ink,0,3.08,.12,.43,.12,.035)
  const obj=bake(scene,src);obj.visible=false;return obj
 })
 // O efeito lateral é escolhido por câmera. Os dois estados de faíscas
 // e a esteira de velocidade usam o mesmo material dos objetos estáticos.
 const wakes=[0xffac35,0x59fbff,0xc4ffff].map((c,kind)=>{
  const src=new T.Group()
  for(const a of [-1,1])for(let j=0;j<7;j++){
   const v=(j%4)*.14
   if(kind===2){
    const z=.1+(j%3)*.58
    shape(src,tetra,j%2?c:0x75eaff,a*(1.17+v),.35+v*2,z,.04,.69+(j%3)*.31,.07,PI/2+.055,a*.14,.035)
   }else{
    const z=.78+j*.27
    shape(src,tetra,j%3?c:cream,a*(.51+j*.126),.16+v,z,.062,.34+v*.6,.064,1.34-j*.029,a*(.24+v),0)
    shape(src,lowOrbG,c,a*(.6+j*.085),.27+v+.17*sin(j),z+.11,.058,.058,.092)
   }
  }
  const mesh=bake(scene,src);mesh.visible=false;return mesh
 })
 const rivalLooks=[0,1].map(i=>[...defaultLook(),-1,i])
 const zoom=[0,0]
 function sampleFrame(dt){
  const before=effectiveScale()
  if(budget.update(dt)&&before!==effectiveScale())size()
 }
 function performanceReport(){
  const report=budget.report()
  if(!report)return ''
  const canvas=renderer.domElement
  return report.fps+' FPS · '+canvas.width+' × '+canvas.height+' · '+(context?'WebGL':'CPU')+' · P95 '+report.p95+' ms'
 }
 function draw(race,t,count,dt){
  setPanels(race.p2?2:1)
  advanceContacts(dt)
  select(race.p.breed);applyLook(drivers[0],race.look||defaultLook())
  rival(race.p2)
  const swap=race.p2?-1:race.look?.[4]
  applyLook(drivers[1],race.look2||rivalLooks[swap===1?0:1])
  for(let i=2;i<4;i++)switchPilot(drivers[i],swap===i?0:i)
  if(panels===1)return view(race,t,count,dt,0)
  // Uma cena, dois recortes. Física, ondas e partículas avançam uma vez.
  if(context)renderer.setScissorTest(true)
  try{
   for(let i=0;i<2;i++){
    if(context){
     const width=innerWidth/2
     renderer.setViewport(i*width,0,width,innerHeight)
     renderer.setScissor(i*width,0,width,innerHeight)
    }else renderer.setPanel(i)
    view(race,t,count,dt,i)
   }
  }finally{
   if(context){renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)}
   else renderer.setPanel(0)
  }
 }
 function view(race,t,count,dt,slot){
 const {frame,at,routeAt}=geometry
 let player=slot?race.p2:race.p,s=player.s,x=player.x
 for(let m of drivers)m.root.visible=false
 const portrait=camera.aspect<.74,compact=race.closeView!==false
 const camDist=portrait?9.8:(compact?7.6:9.2)+(player.breed===5?1.46:0)
 zoom[slot]+=((player.boost?1:0)-zoom[slot])*Math.min(1,dt*7)
 const y=portrait||!compact?6.8:5.8
 camera.position.copy(routeAt(s-camDist,x*.91,y+.47*player.h,player.path))
 const target=routeAt(s+9,x*.76,(compact&&!portrait?(player.breed===5?.84:1.05):1.35)+.22*player.h,player.path)
 const reveal=settings.reduced||race.practice?0:Math.max(0,(count-1.35)/1.65)
 if(reveal)camera.position.lerp(at(s-10,x*.5+reveal*2.4,6.2),reveal)
 if(player.done&&!settings.reduced&&!race.practice){
  camera.position.copy(at(s+5.9,x+3.65,2.8))
  target.copy(at(s,x,1.52))
 }
 if(race.photo){
  const angle=.73-.59*(race.progress||0),dist=portrait?8.3:7.1
  camera.position.copy(at(s+dist*cos(angle),dist*sin(angle),2.58))
  target.copy(at(s,0,1.65))
 }
 if(race.tour){
  camera.position.copy(at(s,0,3.1))
  target.copy(at(s+15,0,3.42))
 }
 skybox.position.copy(camera.position)
 if(mirrored){camera.position.x*=-1;target.x*=-1}
 camera.lookAt(target)
 camera.fov=race.photo?(portrait?53:45):(portrait?73:compact?64:61)+(settings.reduced?0:zoom[slot]*6)+reveal*5
 camera.updateProjectionMatrix()
 const launch=!race.practice&&race.time<1.15
 signal.visible=launch
 if(launch){
  signal.position.copy(at(5,0,5.63+.06*sin(t*4)+Math.pow(Math.max(0,race.time-.35),2)*13))
  signal.rotation.y=frame(5).yaw
  for(let i=0;i<3;i++)lights[i].material.color.setHex(count<=0?0x2eff96:i<4-Math.ceil(count)?0xff2847:0x382038)
 }
 confetti.visible=!settings.reduced&&!race.practice&&(race.photo||count>0||race.time<2.3)
 if(confetti.visible){
  confetti.position.copy(at(9,0,count>0?6.5+.4*sin(t*2):6.5-6.8*race.time))
  if(race.photo)confetti.position.copy(at(s-2,0,5.7-5.2*race.progress))
  confetti.rotation.y=.46*t
 }
 const front=weatherAt(t,s)
 for(let [mid,props,floor,detail] of chunks){
 const d=mod(mid-s+L/2)-L/2
 props.visible=d>-75&&d<(panels===2?context?140:106:effectiveScale()<.85?145:185)
 floor.visible=panels===2?d>-40&&d<148:Math.abs(d)<204
 detail.visible=props.visible&&Math.abs(d)<(panels===2?context?50:35:effectiveScale()<.85?60:100)
 }
 for(let fan of rotors)fan.rotation.z=settings.reduced?0:t*.8+.48*sin(t*.61)
 for(const [i,m] of eventModels.entries()){
  const d=hotCrossings[i],delta=mod(d-s+450)-450;m.root.visible=hasEvents(course)&&delta>-30&&delta<125
  if(!m.root.visible)continue
  const h=hazard(course.id,i,race.time);m.root.position.copy(routeAt(d,h.x,0,1));m.root.rotation.y=frame(d).yaw
  m.cart.visible=h.kind==='cart';m.allegory.visible=h.kind==='float';m.bellows.visible=h.kind==='bellows';m.plume.visible=m.bellows.visible&&h.active
  m.ferry.visible=h.kind==='ferry';m.moon.visible=h.kind==='platform';m.roof.visible=h.kind==='roof';m.flag.visible=h.kind==='wind';m.flag.rotation.y=h.side===-1?PI:0
  m.plume.scale.y=.75+.25*sin(t*18);m.allegory.position.y=-2.5+.2*sin(t*3+i)
  m.tell.material.color.setHex(h.kind==='bellows'?(h.active?0xff3c36:h.warning?0xffdb45:0x4effa1):['wind','ferry'].includes(h.kind)?0x58ffb9:0xffde59)
 }
 for(const obj of gates)obj.visible=false
 for(const b of race.movers){
  const delta=mod(b.s-s+450)-450
  if(delta< -14||delta>110)continue
  const broken=b.until-race.time
  if(broken>0&&broken<2.67)continue
  const obj=gates[b.family],q=broken>0?(3-broken)/.33:0
  obj.visible=true
  obj.position.copy(at(b.s,movingX(b,race.time),.05+1.8*sin(PI*q)))
  obj.rotation.set(0,frame(b.s).yaw,q*PI*1.5)
  obj.scale.setScalar(1-q)
 }
 const n=density(front,settings,panels===2,effectiveScale())
 if(n){
  field.mesh.position.copy(routeAt(s,0,0,player.path))
  field.mesh.rotation.set(Math.asin(frame(s).d.y),frame(s).yaw,0,'YXZ')
 }
 field.step(course.id,t,s,front,n)
 for(const ring of armor)ring.visible=false
 for(let i=0;i<vines.length;i++){
  const v=vines[i],c=race.springs[i]
  v.visible=!!c&&Math.abs(c.s-s)<80
  if(v.visible){v.position.copy(routeAt(c.s,c.x,.1,c.path));v.scale.y=1+.32*sin(t*16)}
 }
 const ghost=race.guide||race.trial?.pose(race.time-race.last)
 phantom.root.visible=!!ghost&&Math.abs(ghost.s-mod(s))<100&&Math.hypot(ghost.x-x,ghost.s-mod(s))>1.5
 if(phantom.root.visible){
  phantom.root.position.copy(routeAt(ghost.s,ghost.x,ghost.h,ghost.path))
  phantom.root.rotation.set(Math.asin(frame(ghost.s).d.y),frame(ghost.s).yaw-ghost.dx*.033,Math.atan(frame(ghost.s).bank),'YXZ')
  phantom.feet.forEach((foot,i)=>foot.rotation.x=sin(ghost.s+(i<2?PI:0)+i*.25)*.83)
  phantom.body.position.y=.1*Math.abs(sin(ghost.s))
 }
 for(let r of race.racers){
 const m=drivers[r.id],{root,body,ribbon,feet,shadow,face,rider,hop}=m
 root.visible=!race.tour&&(r===player||Math.abs(r.s-s)<(panels===2?85:115))
 if(!root.visible)continue
 const near=r===player||Math.abs(r.s-s)<(panels===2?context?32:17:effectiveScale()<.85?38:62);setNear(m,near)
 root.position.copy(routeAt(r.s,r.x,r.recovery?-1.8*sin(PI*r.recovery/1.2):0,r.path))
 if(r.armor||r.shield&&Math.sin(t*12)>0){
  const ring=armor[r.id];ring.visible=true;ring.position.copy(root.position)
  ring.position.y+=1+r.h+.32*sin(t*5);ring.rotation.y=t*3
 }
 let f=frame(r.s)
 root.rotation.order='YXZ';root.rotation.y=f.yaw-r.dx*.033;root.rotation.x=Math.asin(f.d.y);root.rotation.z=Math.atan(f.bank)
 const p=pose(r,t,count),{run,amp,ready,crouch,squash,impact,air,win,lose}=p
 if(!near){m.proxy.position.y=r.h+p.bounce;m.proxy.rotation.z=-p.lean;continue}
 const q=posture(r,p,t,r.path?0:geometry.curve(r.s+4),settings.reduced)
 const lean=q.turn
 face.rotation.x=q.pitch-.12*squash+.068*sin(run)*amp+.025*sin(t*3)+.12*lose-.06*win
 face.rotation.y=q.yaw-lean*.23-r.dx*.027+.038*sin(t*3)+.11*ready*sin(t*7+r.id)+.12*win*sin(t*4)
 rider.rotation.x=-.20*(r.boost?1:0)+.24*impact+.12*squash+.05*sin(run+.5)*amp-.14*ready-.12*Number(!!r.drift)+.14*lose
 rider.rotation.z=-.65*lean+.07*impact*sin(t*29)
 rider.rotation.y=0
 if(win&&!settings.reduced)celebrate(m,t,1)
 body.position.y=r.h+p.bounce-crouch-q.drop+.08*win*Math.abs(sin(t*5))
 body.rotation.z=-lean
 body.scale.set(1+crouch*.25,1-crouch*.38+q.breath,1+crouch*.18+q.stretch)
 body.rotation.x=.28*q.pitch+.05*cos(run)*amp+(r.jump?.2*cos((r.air-r.jump)/r.air*PI):0)
 ribbon.rotation.y=.24*sin(t*12)*(.25+amp)
 ribbon.rotation.x=.15*sin(t*17)*amp
 if(m.wheel)m.wheel.rotation.z=settings.reduced?0:t*2+r.s*.52
 animateAppendages(m,t,ready,air,lean)
 if(m.flex)m.flex.rotation.set(...motion(r.breed,p,t))
 for(let [i,leg] of feet.entries()){
 if(r.breed===3){
   const wave=sin(run*2+i*2)
   leg.position.y=r.h+.25+.055*wave*amp+.16*air
   leg.position.x=lean*.38*(i-1)
   leg.scale.set(1+.08*wave,.96-.19*wave,1+.15*amp)
   continue
  }
  const f=footPose(p,i,r),side=i%2?1:-1
  leg.position.x=leg.userData.rest+side*q.stance+lean*(i<2?-.07:.18)
  leg.position.y=f.height-q.drop*.28
  leg.rotation.x=f.x+(r.breed===6&&i<2?.33*air:0)
  leg.rotation.z=f.z
 }
 if(hop){
  const push=amp*(1-air)
  body.position.y=r.h+.035*sin(4*t)+.155*(1-cos(run))*push-crouch-q.drop
  rider.rotation.x+=.075*sin(run)*push
  face.rotation.x-=.08*push*cos(run)
  hop(t,run,push,air,lean,squash)
 }
 const spread=1-.135*r.h+.08*squash
 shadow.scale.set((r.breed===8?1.46:1.26)*spread,1,(r.breed===5?2.18:1.88)*spread)
 shadow.position.x=.11+.08*r.h+.14*lean
 shadow.position.z=.09+.08*r.h
 shadow.visible=!r.recovery
 }
 const paint=slot?race.look2:race.look
 trail.visible=!race.tour&&(paint?.[2]??-1)>=0&&player.v>5&&!settings.reduced; if(trail.visible)updateTrail(drivers[slot].root.position,t,paint[2],frame(s).yaw)
 for(let i=race.boxes.length;i<items.length;i++)items[i].visible=false
 race.boxes.forEach((b,i)=>{let o=items[i];o.visible=!b.cd&&mod(b.s-s+12)<120;if(o.visible){o.position.copy(at(b.s,b.x,1.44+.21*sin(t*4+i)));o.rotation.y=frame(b.s).yaw+.35*sin(t*3)}})
 bombs.forEach(({fruit,ring,inner},i)=>{
 let b=race.bombs[i]
 fruit.visible=ring.visible=inner.visible=!!b
 if(b){
 let u=Math.min(1,(1.2-b.t)/(b.drop?.16:.45))
 fruit.position.copy(routeAt(b.from+u*(b.s-b.from),b.x,.65+sin(u*PI)*(b.drop?.4:3),b.path))
 ring.position.copy(routeAt(b.s,b.x,.15,b.path));inner.position.copy(ring.position)
 ring.rotation.order=inner.rotation.order='YXZ'
 ring.rotation.y=inner.rotation.y=frame(b.s).yaw
 ring.rotation.x=inner.rotation.x=-PI/2+frame(b.s).d.y;ring.scale.setScalar(5);inner.scale.setScalar(5*b.t/1.2);fruit.scale.setScalar(1+.2*sin(t*26))
 }
 })
 if(!slot)for(let p of particles)if(p.visible){let d=p.userData;d.t-=dt;p.position.addScaledVector(d.v,dt);d.v.y-=16*dt;p.rotation.x+=dt*7;p.scale.setScalar(.34*d.t);p.visible=d.t>0}
 const left=gate-mod(s)
 wind.visible=course.id==='queda'&&left<115&&left>-13
 if(wind.visible){
  wind.position.copy(at(gate,3.72,.15))
  wind.rotation.y=t*2
 }
 marker.visible=!race.tour&&course===circuits[0]&&left<105&&left>0
 dashed.rotation.y=t*1.1
 hot.scale.setScalar(2.64*clamp(left/24,.05,1))
 beacon.position.y=1.2+.14*sin(t*6)
 for(let w of waves){
 if(!slot)w.life=Math.max(0,w.life-dt);w.obj.visible=w.life>0
 if(!w.obj.visible)continue
 let v=1-w.life/.52
 w.shell.scale.setScalar(.2+v*5.25);w.shell.position.y=.2+v*.7
 w.foam.scale.setScalar(.1+v*4);w.foam.position.y=.18+v*1.45
 }
 for(const wake of wakes)wake.visible=false
 if(!settings.reduced&&!player.done&&!player.recovery&&player.v>8){
  const which=player.drift>.08&&!player.jump?(player.drift>.55?1:0):player.boost?2:-1
  if(which>=0){
   const wake=wakes[which],mount=drivers[slot].root
   wake.visible=true;wake.position.copy(mount.position);wake.position.y+=player.h+.05
   wake.rotation.copy(mount.rotation);wake.rotation.y+=player.dx*.021
   wake.scale.set(1+.06*sin(t*28),1+.22*sin(t*38),.83+.22*cos(t*27)+.22*Number(which===2))
  }
 }
 if(!player.done&&(player.boost||player.drift>.44)&&dt>0&&!settings.reduced)burst(s-1,x,1,player.path)
 render()
 }
 function clean(){
 for(const pulse of contacts){pulse.life=0;pulse.obj.visible=false}
 for(const wake of wakes)wake.visible=false
 signal.visible=confetti.visible=false;zoom.fill(0)
 for(const obj of gates)obj.visible=false
 for(const m of eventModels)m.root.visible=false
 phantom.root.visible=wind.visible=field.mesh.visible=trail.visible=false
 for(const o of [...armor,...vines])o.visible=false
 marker.visible=false
 for(let item of items)item.visible=false
 for(let w of waves){w.life=0;w.obj.visible=false}
 for(let p of particles)p.visible=false
 for(let b of bombs)b.ring.visible=b.fruit.visible=b.inner.visible=false
 for(let m of choices){m.shadow.scale.set(1.26,1,1.88);m.shadow.position.set(0,.072,.05)}
 }
 return {sampleFrame,performanceReport,resetSamples:()=>budget.reset(),draw,burst,contact,show,select,explosion,clean,setCourse,configure,stats:()=>({panels,contacts:contacts.filter(c=>c.obj.visible).length,climate:settings.climate,intensity:lastFront?.strength,weatherParticles:field.mesh.visible?field.mesh.geometry.drawRange.count/6:0,wake:wakes.findIndex(w=>w.visible),pilot:drivers[0].pilotId,pilot2:drivers[1].pilotId,barriers:gates.filter(o=>o.visible).length,crowned:!!drivers[0].crown?.visible,webgl:!!context,scale:effectiveScale(),weather:identity[course.id].weather,visibleProxies:drivers.filter(m=>m.root.visible&&m.proxy.visible).length,trailVisible:trail.visible,ms:budget.avg,calls:renderer.info?.render.calls,triangles:renderer.info?.render.triangles,textures:renderer.info?.memory.textures,programs:renderer.info?.programs.length,mirrored,coreTriangles:chunks.reduce((n,c)=>n+c[1].geometry.attributes.position.count/3,0),detailTriangles:chunks.reduce((n,c)=>n+c[3].geometry.attributes.position.count/3,0),visibleDetailSectors:chunks.filter(c=>c[3].visible).length})}
}
