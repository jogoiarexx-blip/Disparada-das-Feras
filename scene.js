import {circuits,crossings,targets,tolerance} from './circuits.mjs'
import {road,gate,merge,split} from './route.mjs'
import {software} from './software.js'
import * as T from './three.js'
import {L,mod,clamp,colors} from './race.mjs'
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
  return f.p.clone().lerp(g.p,a-i).addScaledVector(f.rt,x).add(V(0,y,0))
 }
 const curve=s=>clamp(frame(s+6).d.clone().sub(frame(s-6).d).dot(frame(s).rt)*4,-1.25,1.25)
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
const boxG=new T.BoxGeometry(),orbG=new T.SphereGeometry(1,9,6),rockG=new T.DodecahedronGeometry(1),diskG=new T.CylinderGeometry(1,1,1,14),coneG=new T.ConeGeometry(1,1,8),poleG=new T.CylinderGeometry(.75,1,1,7)
const materials=new Map(),base=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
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
function bake(parent,source){
 let pos=[],col=[],v=V(),n=V(),normal=new T.Matrix3()
 source.updateMatrixWorld(true)
 source.traverse(o=>{
 if(!o.isMesh)return
 let geo=o.geometry,idx=geo.index,m=o.matrixWorld,c=o.material.color
 normal.getNormalMatrix(m)
 for(let j=0;j<(idx?idx.count:geo.attributes.position.count);j++){
 let i=idx?idx.getX(j):j
 v.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(m)
 n.fromBufferAttribute(geo.attributes.normal,i).applyMatrix3(normal).normalize()
 let l=.66+.43*Math.max(0,n.dot(light))+.13*n.y
 pos.push(v.x,v.y,v.z);col.push(c.r*l,c.g*l,c.b*(l+.07))
 }
 })
 return meshData(parent,pos,col)
}
function meshData(g,pos,col){
 let geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(col,3))
 let o=new T.Mesh(geom,base);g.add(o);return o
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
 box(g,wood,0,1.5,3.05,1.7,3,.2)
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
function track(scene,rotors,chunks,course,{frame,at,routeAt}){
 const {pads,obstacles,id}=course,port=id==='porto',orchard=id==='pomar'
 const trim=port?0x098baf:orchard?0x2e964e:0xe85736
 const deck=port?0xad693b:0xd78e4b
 for(let start=0;start<L;start+=30){
 let g=new T.Group(),pos=[],col=[]
 const local=(s,x,y=0)=>{let p=group(g);p.position.copy(at(s,x,y));p.rotation.y=frame(s).yaw;return p}
 function quad(s,e,a,b,y,c,shift=0,branch=0){
 let cl=new T.Color(c),v=[routeAt(s,a,y,branch),routeAt(s,b,y,branch),routeAt(e,b+shift,y,branch),routeAt(e,a+shift,y,branch)]
 for(let idx of [0,1,2,0,2,3]){pos.push(...v[idx].toArray());col.push(cl.r,cl.g,cl.b)}
 }
 for(let s=start;s<start+30;s++){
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
 if(bridge&&!port&&!orchard){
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
 if(!port&&(orchard?crossings.some(d=>s>=d-17&&s<d):s>=459&&s<gate)){
 const branch=s>gate?1:0
 quad(s,s+1,split,6.55,.045,s%4<2?0xfe8e29:0xff9934,0,branch)
 quad(s,s+1,split-.25,split,.06,cream,0,branch)
 if(s%6<2){
 let j=s%6
 for(let a of [-1,1]){
 let edge=3.65+a*(1.8-j*.76)
 quad(s,s+1,edge-.42,edge+.42,.075,cream,-a*.76,branch)
 }
 }
 }
 quad(s,s+1,-7.5,bridge?split:7.5,0,bridge||port?(s%2?deck:0xe39e5e):orchard?(s%2?0xe8b875:0xeab975):pick([0xf5b75f,0xf4b762,0xf4b761]))
 if(!bridge){
 if(!port)quad(s,s+1,orchard?-16:-29,orchard?16:29,-.105,orchard?0x66bb50:0x87c846)
 let a=random()*12-6;quad(s,s+.16,a,a+.38,.017,0xe8a555)
 }
 if(s%5===0&&!bridge){
 let a=random()*8-4
 for(let j of [-1,1])quad(s,s+.42,a+j*.26,a+j*.26+.17,.02,0xfbd083)
 }
 for(let sign of [-1,1]){
 if(bridge&&sign>0)continue
 let x=sign*7
 quad(s,s+1,x-.44,x+.44,.035,Math.floor(s/3)%2?cream:trim)
 quad(s,s+1,sign*5.38,sign*6.56,.014,bridge?0xba754a:0xe39b4a)
 if(s%4===0){
 let p=local(s,sign*7.65)
 box(p,bridge?0x894028:wood,0,.55,0,.31,1.65,.31)
 box(p,0xffcf70,0,1.35,0,.37,.16,.37)
 for(let h of [.43,1.02])box(p,bridge?0xfabd51:0xffdfa3,0,h,0,.21,.22,4.35)
 }
 if(!port&&!bridge&&s%3===0){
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
 if(!orchard&&!port&&s%10===0&&!bridge){
 let p=local(s,sign*(11.8+random()*2));p.rotation.y-=sign*PI/2
 if((s<120||s>765||s>=315&&s<440)&&random()>.26)stand(p)
 else tree(p)
 let back=local(s,sign*(19+random()*5));back.rotation.y-=sign*PI/2
 if(s<155||s>705||s>280&&s<455)house(back);else tree(back)
 }
 }
 if(!bridge&&(s%75===15||s===890))flags(local(s,0))
 if(!port&&!orchard&&[55,190,345,489,637,830].includes(s)){
 let p=local(s, s%2?-19:19)
 p.rotation.y+=s%2?.8:-.8
 shape(p,poleG,cream,0,4,0,3.4,13,3.4)
 shape(p,coneG,0xe24c32,0,12,0,3.9,4.5,3.9)
 let hub=group(p,0,9,3.3);g.updateMatrixWorld(true)
 let pivot=group(scene);hub.getWorldPosition(pivot.position);pivot.rotation.y=p.rotation.y
 let fan=new T.Group();blades(fan,5.5);rotors.push(bake(pivot,fan))
 }
 if(!port&&s%60===0){
 let q=local(s,s%120?-36:36,-9)
 rock(q,pick([0x319d7c,0x58af76,0x51a691]),0,0,0,14,19+random()*14,15)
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
 box(p,0xad5527,0,.57,0,1.45,1.15,1.32)
 for(let i of [-1,1]){
 box(p,0xffba53,0,.57,.67,1.64,.16,.07,0,0,i*.63)
 box(p,0xffcc75,0,.57+i*.5,0,1.6,.16,1.44)
 }}
 if(start===0){
 for(let j=0;j<3;j++)for(let i=-10;i<10;i++)quad(j*.7,(j+1)*.7,i*.7,(i+1)*.7,.045,(j+i)%2?0x212b43:0xfff8df)
 let gate=local(0,0)
 for(let sign of [-1,1]){
 box(gate,0xf54030,sign*7.2,3.8,0,.68,7.8,.7)
 for(let j=0;j<7;j++)box(gate,cream,sign*7.2,j+1,0,.71,.4,.72)
 orb(gate,0xffc41e,sign*7.2,8.5,0,.7,.7,.7)
 }
 box(gate,ink,0,7,0,15.5,2.35,.62)
 box(gate,0xffb300,0,8.2,0,15.7,.23,.8)
 for(let j=-1;j<2;j++)for(let i=-11;i<=11;i++)if(Math.abs(i)>6)box(gate,(i+j)%2?ink:cream,i*.65,7+j*.64,.33,.65,.65,.04)
 }
 chunks.push([start+15,bake(scene,g),meshData(scene,pos,col)])
 }
 let canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256
 let ctx=canvas.getContext('2d');ctx.fillStyle='#ffde35';ctx.font='175px Lilita';ctx.textAlign='center';ctx.fillText(port?'JANGADAS':orchard?'POMAR':'VENTANIA',512,188)
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 let sign=new T.Mesh(new T.PlaneGeometry(8.4,2.1),new T.MeshBasicMaterial({map:tex,transparent:true}));sign.position.copy(at(0,0,7));sign.rotation.y=frame(0).yaw;sign.translateZ(.38);scene.add(sign)
}
function mount(scene,id,breed=id%3){
 const root=group(scene),body=group(root),g=new T.Group(),coat=colors[id],brown=0x4a241e,gold=0xffba32
 let fur=[0xd58238,0x99604b,0xf1a34e,0x985137,0xe9bd7d,0xab6036,0xc38152,0xdf9252][id]
 if(breed===1)fur=0xb8571e
 if(breed===3)fur=0x61c997
 if(breed===2)fur=0x926a51
 orb(g,fur,0,.85,.08,.79,.76,1.18)
 orb(g,0xffc079,0,.65,.15,.71,.5,1.08)
 orb(g,coat,0,1.12,-.76,.81,.62,.5)
 const head=new T.Group()
 const face=group(body,0,1.25,-.8)
 const skull=group(head,0,-1.25,.8)
 orb(skull,fur,0,1.48,-1.01,.81,.79,.81)
 orb(skull,0xab6339,0,1.37,-1.59,.68,.51,.48)
 orb(skull,brown,0,1.47,-1.98,.46,.26,.15)
 orb(skull,0x331a24,0,1.12,-1.93,.29,.14,.088)
 for(let a of [-1,1]){
 orb(skull,fur,a*.56,2.02,-.79,.18,.235,.141,0,0,-a*.35)
 orb(skull,brown,a*.575,2.05,-.85,.126,.154,.102)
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
 }else if(breed===3){
  orb(g,0x553996,0,1.17,.92,.94,.92,.67)
  for(let i=0;i<26;i++){
   const a=i*.4,r=.74-i*.025
   rock(g,0xffcb3f,r*cos(a),1.17+r*sin(a),1.31+.29*(1-r),.12,.12,.12)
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
 orb(g,brown,0,1.44,.17,.72,.24,.78)
 orb(g,coat,0,1.5,.12,.72,.18,.74)
 bake(body,g)
 const rider=group(body,0,1.5,0),pilot=new T.Group(),torso=group(pilot,0,-1.5,0)
 // Pilot pivots at the saddle during accelerations, landings and impacts.
 let skin=0xb95e36,scarf=id===1?0x2ac8ce:0xed3632
 orb(torso,0x364675,0,1.69,.15,.49,.26,.4)
 orb(torso,0xffbd23,0,2,.005,.43,.52,.34,-.25)
 for(let a of [-1,1]){
 orb(torso,0x364675,a*.52,1.54,-.03,.24,.22,.44,.18)
 orb(torso,brown,a*.67,1.23,.03,.194,.38,.193,-.36)
 orb(torso,0x8b4627,a*.68,.98,-.09,.22,.2,.32)
 orb(torso,0xffbf25,a*.39,2,-.22,.2,.23,.31,-.42)
 orb(torso,skin,a*.47,1.87,-.5,.138,.14,.3,-.54)
 orb(torso,brown,a*.48,1.76,-.69,.18,.18,.19)
 }
 box(torso,0x79351f,0,1.98,.38,.66,.6,.28,-.2)
 box(torso,0xb5572c,0,2.09,.52,.69,.29,.14,-.2)
 box(torso,gold,0,2,.604,.14,.19,.07)
 orb(torso,scarf,0,2.29,-.1,.47,.18,.44)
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
 orb(torso,gold,a*.262,3.075,-.738,.279,.226,.12)
 orb(torso,0x163f5c,a*.262,3.075,-.788,.234,.175,.111)
 orb(torso,0x79f4fc,a*.28,3.122,-.88,.093,.046,.021,0,0,.46)
 orb(torso,0xffcf45,a*.599,2.824,-.135,.099,.172,.17)
 }
 orb(torso,cream,0,3.23,-.145,.089,.36,.615)
 for(let j=0;j<7;j++)orb(torso,0x462423,.19*sin(j*4),2.94+.16*cos(j*4)-j*.05,.54+j*.058,.217,.205,.235)
 bake(rider,pilot)
 const ribbon=group(rider,0,.83,.19)
 box(ribbon,scarf,0,.1,.64,.34,.075,1.35,-.16)
 box(ribbon,0xffaf28,0,.185,1.15,.35,.08,.08,-.16)
 let feet=[]
 for(let i=0;i<4;i++){
 let leg=group(root,i%2?.48:-.48,.64,i<2?.69:-.63)
 let f=new T.Group()
 orb(f,fur,0,-.1,0,.245,.37,.28)
 orb(f,0x653724,0,-.45,-.065,.2,.19,.277)
 bake(leg,f);feet.push(leg)
 }
 let shadow=cyl(root,new T.MeshBasicMaterial({color:0x582627,transparent:true,opacity:.34}),0,.06,0,.88,.01,1.4)
 return {root,body,ribbon,feet,shadow,face,rider}
}
function sky(scene){
 const sky=new T.Mesh(new T.SphereGeometry(405,32,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v; void main(){float t=smoothstep(-.03,.51,normalize(v).y); gl_FragColor=vec4(mix(vec3(.78,.95,1.),vec3(.09,.63,.98),t),1.);}' }))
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
 for(let i=0;i<18;i++){
 let clouds=new T.Group(),a=i*.35
 for(let j=-2;j<=2;j++)rock(clouds,0xfffef7,10*j,random()*3,random()*5,11,6+random()*7,9)
 let cloud=bake(sky,clouds);cloud.position.set(125*cos(a),29+random()*23,125*sin(a));cloud.rotation.y=-a+PI/2
 }
 const water=box(scene,0x03b8d8,-90,-3.5,0,620,.35,610)
 return sky
}
export function createWorld(container){
 let canvas=document.createElement('canvas'),opts={antialias:true,alpha:false,powerPreference:'high-performance'}
 let context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts)
 let renderer=context?new T.WebGLRenderer({canvas,context,...opts}):software()
 container.appendChild(renderer.domElement)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.12,490),rotors=[]
 scene.fog=new T.FogExp2(0xb5edff,.008)
 const skybox=sky(scene)
 scene.add(new T.HemisphereLight(0xfff9eb,0xffceac,1.95))
 let sun=new T.DirectionalLight(0xfff6e4,1.75);sun.position.copy(light);scene.add(sun)
 const chunks=[]
 let course,geometry,scenery
 function setCourse(next){
  if(course===next)return geometry
  if(scenery){
   scene.remove(scenery)
   scenery.traverse(o=>{
    if(!o.isMesh)return
    o.geometry.dispose()
    if(o.material!==base){o.material.map?.dispose();o.material.dispose()}
   })
  }
  chunks.length=rotors.length=0
  seed=199
  course=next
  geometry=course===circuits[0]?first:layout(course)
  scenery=group(scene)
  track(scenery,rotors,chunks,course,geometry)
  return geometry
 }
 setCourse(circuits[0])
 let drivers=colors.map((_,i)=>mount(scene,i))
 const choices=[drivers[0],mount(scene,0,1),mount(scene,0,2),mount(scene,0,3)]
 function select(id){for(let m of choices)m.root.visible=false;drivers[0]=choices[id];choices[id].root.visible=true}
 function show(id,t){
 const {at,frame}=geometry
 select(id)
 for(let m of drivers.slice(1))m.root.visible=false
 const m=drivers[0],s=41
 m.root.position.copy(at(s));m.root.rotation.set(0,frame(s).yaw,0)
 m.body.position.set(0,.046*sin(t*3),0);m.body.rotation.set(0,0,0)
 m.rider.rotation.set(-.033*sin(t*3),0,0)
 m.face.rotation.set(.04*sin(t*3),.14*sin(t*2),0)
 m.ribbon.rotation.x=.17*sin(t*7)
 for(let leg of m.feet){leg.rotation.x=0;leg.position.y=.665}
 camera.aspect=innerWidth/innerHeight
 const tiny=camera.aspect<=1
 camera.fov=tiny?52:43
 const pos=at(s+5.2,4.7+sin(t*.72)*.53,2.45)
 if(tiny)pos.lerp(at(s),-.36)
 camera.position.copy(pos)
 camera.lookAt(at(s,0,tiny?-.42:1.8))
 camera.updateProjectionMatrix()
 if(!tiny)camera.setViewOffset(innerWidth,innerHeight,-innerWidth*.188,0,innerWidth,innerHeight)
 else camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.075,innerWidth,innerHeight)
 skybox.position.copy(camera.position)
 for(let [mid,props,floor] of chunks)props.visible=floor.visible=Math.abs(mod(mid-s+450)-450)<210
 renderer.render(scene,camera)
 camera.clearViewOffset()
 }
 let fruit=new T.Group()
 orb(fruit,0xfc2630,0,0,0,.51,.55,.51)
 orb(fruit,0xfffaaf,.16,.22,.393,.105,.132,.085)
 orb(fruit,0x85da1e,.22,.62,0,.32,.136,.16,0,0,.46)
 box(fruit,wood,0,.53,0,.08,.37,.08)
 let model=bake(scene,fruit);model.visible=false
 let items=Array.from({length:15},()=>{
 let o=group(scene);let m=model.clone();m.visible=true;o.add(m)
 let ring=new T.Mesh(new T.TorusGeometry(.84,.056,6,24),new T.MeshBasicMaterial({color:0xffed58}));o.add(ring);return o})
 const marker=group(scene)
 marker.position.copy(first.at(gate,3.68,.16))
 marker.rotation.order='YXZ';marker.rotation.y=first.frame(gate).yaw;marker.rotation.x=first.frame(gate).d.y
 const beacon=model.clone();beacon.visible=true;marker.add(beacon);beacon.scale.setScalar(1.65)
 const dashed=group(marker)
 for(let i=0;i<16;i++){
 let a=i*PI/8
 box(dashed,new T.MeshBasicMaterial({color:i%2?0xffe743:0xffffff}),sin(a)*2.76,0,cos(a)*2.76,.78,.105,.28,0,a)
 }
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
 let pi=0
 function burst(s,x,n=15,path=0){
 const {routeAt}=geometry
 for(let i=0;i<n;i++){let p=particles[pi++%particles.length];p.position.copy(routeAt(s,x,.48,path));p.visible=true;p.userData={t:.62,v:V((Math.random()-.5)*10,Math.random()*8,(Math.random()-.5)*10)}}
 }
 function size(){
 let w=innerWidth,h=innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(1900000/(w*h))))
 renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 size();window.addEventListener('resize',size)
 function draw(race,t,count,dt){
 const {frame,at,routeAt}=geometry
 let player=race.p,s=player.s,x=player.x
 select(player.breed)
 for(let m of drivers)m.root.visible=false
 let camDist=innerHeight>innerWidth?9.8:8.15,shift=clamp((count-1.2)/1.8,0,1)
 let angle=shift*shift*2.18
 camera.position.copy(routeAt(s-camDist*cos(angle),x*.9+sin(angle)*camDist,5.55+.36*player.h-2.5*shift,player.path))
 if(player.path===2)camera.position.y-=.75
 let target=routeAt(s+8-8*shift,x*.78,1.72+.23*player.h,player.path)
 camera.lookAt(target)
 camera.fov=61+(camera.aspect<1?12:0)+(player.boost?5:0)
 camera.updateProjectionMatrix()
 skybox.position.copy(camera.position)
 for(let [mid,props,floor] of chunks){
 const d=mod(mid-s+L/2)-L/2
 props.visible=d>(shift>0?-165:-75)&&d<185
 floor.visible=Math.abs(d)<204
 }
 for(let fan of rotors)fan.rotation.z=t*.8
 for(let r of race.racers){
 const {root,body,ribbon,feet,shadow,face,rider}=drivers[r.id]
 root.visible=!r.id||Math.abs(r.s-s)<115
 if(!root.visible)continue
 root.position.copy(routeAt(r.s,r.x,r.recovery?-1.8*sin(PI*r.recovery/1.2):0,r.path))
 if(r.shield>0)root.visible=Math.floor(t*12)%4!==0
 let f=frame(r.s)
 root.rotation.order='YXZ';root.rotation.y=f.yaw-r.dx*.033;root.rotation.x=f.d.y
 let run=r.s*(r.breed===1?1.13:r.breed===2?.87:.99)+r.id,amp=clamp(r.v/10,0,1)
 const squash=sin(PI*r.land/.2),impact=r.slow?sin(PI*r.slow/.53):0
 face.rotation.x=-.12*squash+.068*sin(run)*amp+.025*sin(t*3)
 face.rotation.y=-r.dx*.027+.038*sin(t*3)
 rider.rotation.x=-.20*(r.boost?1:0)+.24*impact+.12*squash+.05*sin(run+.5)*amp
 rider.rotation.z=-.012*r.dx+.07*impact*sin(t*29)
 body.position.y=.065*sin(t*4+r.id)+r.h+Math.abs(sin(run))*.125*amp-.12*squash
 body.rotation.z=-r.dx*.023
 body.rotation.x=.05*cos(run)*amp+(r.jump?.2*cos((r.air-r.jump)/r.air*PI):0)
 ribbon.rotation.y=.24*sin(t*12)*(.25+amp)
 ribbon.rotation.x=.15*sin(t*17)*amp
 for(let [i,leg] of feet.entries()){
 leg.position.y=.68+r.h+amp*.1;leg.rotation.x=r.jump?(i<2?-.78:.65):sin(run+(i%2)*.8+(i<2?PI:0))*amp*.94
 }
 shadow.scale.x=.91-r.h*.13
 }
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
 for(let p of particles)if(p.visible){let d=p.userData;d.t-=dt;p.position.addScaledVector(d.v,dt);d.v.y-=16*dt;p.rotation.x+=dt*7;p.scale.setScalar(.34*d.t);p.visible=d.t>0}
 const left=gate-mod(s)
 marker.visible=course===circuits[0]&&left<105&&left>0
 dashed.rotation.y=t*1.1
 hot.scale.setScalar(2.64*clamp(left/24,.05,1))
 beacon.position.y=1.2+.14*sin(t*6)
 for(let w of waves){
 w.life=Math.max(0,w.life-dt);w.obj.visible=w.life>0
 if(!w.obj.visible)continue
 let v=1-w.life/.52
 w.shell.scale.setScalar(.2+v*5.25);w.shell.position.y=.2+v*.7
 w.foam.scale.setScalar(.1+v*4);w.foam.position.y=.18+v*1.45
 }
 if((player.boost||player.drift>.44)&&dt>0)burst(s-1,x,1,player.path)
 renderer.render(scene,camera)
 }
 function clean(){
 marker.visible=false
 for(let item of items)item.visible=false
 for(let w of waves){w.life=0;w.obj.visible=false}
 for(let p of particles)p.visible=false
 for(let b of bombs)b.ring.visible=b.fruit.visible=b.inner.visible=false
 for(let m of choices)m.shadow.scale.x=.91
 }
 return {draw,burst,show,select,explosion,clean,setCourse}
}
