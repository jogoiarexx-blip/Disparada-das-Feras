import {Matrix4,Frustum,Box3} from './three.js'
// CPU projection for devices without a WebGL context. Same scene, camera and simulation.
export function software(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})
 const colorCache=new WeakMap(),vp=new Matrix4(),mvp=new Matrix4(),fr=new Frustum()
 let W,H,f,image,pixels,depth,sky,themeKey,frgb=[181,237,255]
 let panels=1,offset=0,fogFactor=.000005
 function setSize(w,h,views=1,scale=1){
 panels=views
 const k=scale*Math.min(1,Math.sqrt((panels===2?310000:390000)/(w*h)))
 W=Math.ceil(w*k/panels);canvas.width=W*panels;canvas.height=H=Math.ceil(h*k);themeKey=null
 canvas.style.width=w+'px';canvas.style.height=h+'px'
 image=ctx.createImageData(W,H);pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(W*H)
 sky=new Uint32Array(W*H)
 for(let y=0;y<H;y++){
 let u=Math.min(1,y/(H*.46))
 let c=y>H*.38?0xffceba40:0xff000000|255<<16|(165+76*u)<<8|(36+178*u)
 sky.fill(c,y*W,(y+1)*W)
 }
 }
 function tri(ax,ay,az,bx,by,bz,cx,cy,cz,c){
 if(ay>by){let t=ay;ay=by;by=t;t=ax;ax=bx;bx=t;t=az;az=bz;bz=t}
 if(by>cy){let t=cy;cy=by;by=t;t=cx;cx=bx;bx=t;t=cz;cz=bz;bz=t}
 if(ay>by){let t=ay;ay=by;by=t;t=ax;ax=bx;bx=t;t=az;az=bz;bz=t}
 let y0=Math.max(0,Math.ceil(ay)),y1=Math.min(H,Math.ceil(cy))
 if(y0>=y1)return
 const xSlope=(cx-ax)/(cy-ay),zSlope=(cz-az)/(cy-ay)
 const dz=(bz-az-zSlope*(by-ay))/(bx-ax-xSlope*(by-ay))
 if(!Number.isFinite(dz))return
 for(let y=y0;y<y1;y++){
 let l=ax+(y-ay)*xSlope,r=y<by?ax+(bx-ax)*(y-ay)/(by-ay):bx+(cx-bx)*(y-by)/(cy-by)
 let s=Math.max(0,Math.ceil(Math.min(l,r))),e=Math.min(W,Math.ceil(Math.max(l,r)))
 let d=az+(y-ay)*zSlope+dz*(s-l)
 for(let i=y*W+s,end=y*W+e;i<end;i++,d+=dz)if(d>depth[i]){depth[i]=d;pixels[i]=c}
 }}
 function clip(x,y,z,u,v,w,a,b,d,c){
 if(z<.15){
 if(w<.15&&d<.15)return
 let p=[[x,y,z],[u,v,w],[a,b,d]],q=[]
 for(let i=0;i<3;i++){
 let j=p[i],k=p[(i+1)%3]
 if(j[2]>=.15)q.push(j)
 if((j[2]>=.15)!==(k[2]>=.15)){let t=(.15-j[2])/(k[2]-j[2]);q.push([j[0]+(k[0]-j[0])*t,j[1]+(k[1]-j[1])*t,.15])}
 }
 for(let i=2;i<q.length;i++)clip(...q[0],...q[i-1],...q[i],c)
 return
 }
 if(w<.15)return clip(u,v,w,a,b,d,x,y,z,c)
 if(d<.15)return clip(a,b,d,x,y,z,u,v,w,c)
 let i=1/z,j=1/w,k=1/d
 tri(W*.5+x*i,H*.5+y*i,i,W*.5+u*j,H*.5+v*j,j,W*.5+a*k,H*.5+b*k,k,c)
 }
 const encode=x=>Math.min(255,Math.round(255*Math.pow(Math.max(x,0),.455)))
 // Projeta a sombra no piso após as superfícies sólidas. O teste de
 // profundidade preserva as patas e as bordas. Não requer mapa de sombras.
 const contacts=[]
 function contact(o){
  const m=mvp.multiplyMatrices(vp,o.matrixWorld).elements
  const z=m[15]
  if(z<2||z>58)return
  const x0=W*.5*m[0],x2=W*.5*m[8],x3=W*.5*m[12]
  const y0=-H*.5*m[1],y2=-H*.5*m[9],y3=-H*.5*m[13]
  const z0=m[3],z2=m[11]
  let l=W,r=0,t=H,b=0
  for(let i=0;i<4;i++){
   const u=i%2?1:-1,v=i<2?1:-1,w=z+u*z0+v*z2
   if(w<.25)return
   const x=W*.5+(x3+x0*u+x2*v)/w,y=H*.5+(y3+y0*u+y2*v)/w
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
  }
  l=Math.max(0,Math.floor(l));r=Math.min(W,Math.ceil(r));t=Math.max(0,Math.floor(t));b=Math.min(H,Math.ceil(b))
  for(let y=t;y<b;y++){
   const py=y-H*.5,d=y0-py*z0,e=y2-py*z2,f=py*z-y3
   for(let x=l,i=y*W+l;x<r;x++,i++){
    const px=x-W*.5,a=x0-px*z0,h=x2-px*z2,k=px*z-x3,det=a*e-h*d
    if(Math.abs(det)<1e-5)continue
    const u=(k*e-h*f)/det,v=(a*f-k*d)/det,r2=u*u+v*v
    if(r2>=1||!depth[i]||depth[i]*(z+u*z0+v*z2)>1.002)continue
    const q=1-.57*(1-r2)**2,c=pixels[i]
    pixels[i]=0xff000000|((c&255)*q)|(((c>>8&255)*q)<<8)|(((c>>16&255)*(.09+.91*q))<<16)
   }
  }
 }
 // Subdivisão exclusiva da CPU, sem mudar os lotes ou os buffers da GPU.
 // O frustum no espaço local também funciona com a cena espelhada.
 const spatial=new WeakMap(),localFrustum=new Frustum()
 const block=48*3
 function bounds(geo,attr){
  let ranges=spatial.get(geo)
  if(!ranges){
   ranges=[]
   for(let i=0;i<attr.length;i+=block*3){
    const box=new Box3().setFromArray(attr.subarray(i,i+block*3))
    ranges.push(box)
   }
   spatial.set(geo,ranges)
  }
  localFrustum.setFromProjectionMatrix(mvp)
  return ranges
 }
 function draw(o){
 if(o.userData.contact){contacts.push(o);return}
 if(!o.isMesh||o.material.isShaderMaterial||(o.material.map&&!o.geometry.attributes.color)||o.scale.x>500||(o.frustumCulled&&!fr.intersectsObject(o)))return
 const geo=o.geometry,attr=geo.attributes.position.array,idx=geo.index?.array,colors=geo.attributes.color?.array
 let cached=colors&&colorCache.get(geo),list=cached&&cached.version===geo.attributes.color.version?cached.list:null
 let fixed=0
 if(colors&&!list){
 list=new Uint32Array(idx?idx.length/3:colors.length/9)
 for(let i=0;i<list.length;i++){
 let j=9*i
 if(idx){const a=idx[i*3]*3;list[i]=encode(colors[a])|encode(colors[a+1])<<8|encode(colors[a+2])<<16;continue}
 list[i]=encode((colors[j]+colors[j+3]+colors[j+6])/3)|encode((colors[j+1]+colors[j+4]+colors[j+7])/3)<<8|encode((colors[j+2]+colors[j+5]+colors[j+8])/3)<<16
 }
 colorCache.set(geo,{list,version:geo.attributes.color.version})
 }else if(!colors)fixed=o.material.color.getHex()
 fixed=(fixed&255)<<16|(fixed&65280)|fixed>>16
 mvp.multiplyMatrices(vp,o.matrixWorld)
 const m=mvp.elements,x0=m[0]*W*.5,x1=m[4]*W*.5,x2=m[8]*W*.5,x3=m[12]*W*.5
 const y0=m[1]*H*-.5,y1=m[5]*H*-.5,y2=m[9]*H*-.5,y3=m[13]*H*-.5
 const z0=m[3],z1=m[7],z2=m[11],z3=m[15]
 const count=Math.min(geo.drawRange.count,idx?idx.length:attr.length/3)
 const sign=geo.userData.closed?(o.matrixWorld.determinant()<0?-1:1):0
 const ranges=!idx&&count>block*2?bounds(geo,attr):null
 for(let first=0;first<count;first+=block){
 if(ranges&&!localFrustum.intersectsBox(ranges[first/block]))continue
 const stop=Math.min(count,first+block)
 for(let i=first;i<stop;i+=3){
 let k=idx?idx[i]*3:i*3,j=idx?idx[i+1]*3:k+3,l=idx?idx[i+2]*3:k+6
 let x=attr[k],y=attr[k+1],z=attr[k+2],a=attr[j],b=attr[j+1],d=attr[j+2],u=attr[l],v=attr[l+1],w=attr[l+2]
 let az=z0*x+z1*y+z2*z+z3,bz=z0*a+z1*b+z2*d+z3,cz=z0*u+z1*v+z2*w+z3
 if(az<.15&&bz<.15&&cz<.15)continue
 let ax=x*x0+y*x1+z*x2+x3,bx=a*x0+b*x1+d*x2+x3,cx=u*x0+v*x1+w*x2+x3
 if(ax>W*.5*az&&bx>W*.5*bz&&cx>W*.5*cz||ax<-W*.5*az&&bx<-W*.5*bz&&cx<-W*.5*cz)continue
 let ay=x*y0+y*y1+z*y2+y3,by=a*y0+b*y1+d*y2+y3,cy=u*y0+v*y1+w*y2+y3
 if(ay>H*.5*az&&by>H*.5*bz&&cy>H*.5*cz||ay<-H*.5*az&&by<-H*.5*bz&&cy<-H*.5*cz)continue
 // Os volumes fechados ocultam a própria face traseira.
 if(sign&&az>=.15&&bz>=.15&&cz>=.15&&sign*((bx*az-ax*bz)*(cy*az-ay*cz)-(by*az-ay*bz)*(cx*az-ax*cz))>=0)continue
 let c=list?list[i/3]:fixed
 let fog=Math.min(.91,(az+bz+cz)**2*fogFactor)
 if(fog>.005)c=((c&255)*(1-fog)+frgb[0]*fog)|(((c>>8&255)*(1-fog)+frgb[1]*fog)<<8)|(((c>>16&255)*(1-fog)+frgb[2]*fog)<<16)
 c|=0xff000000
 if(az<.15||bz<.15||cz<.15){clip(ax,ay,az,bx,by,bz,cx,cy,cz,c);continue}
 let A=1/az,B=1/bz,C=1/cz
 tri(W*.5+ax*A,H*.5+ay*A,A,W*.5+bx*B,H*.5+by*B,B,W*.5+cx*C,H*.5+cy*C,C,c)
 }}}
 return {domElement:canvas,setSize,setPanel(i){offset=i*W},setPixelRatio(){},render(scene,camera){
 scene.updateMatrixWorld();camera.updateMatrixWorld()
 vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);fr.setFromProjectionMatrix(vp)
 fogFactor=scene.fog.density**2*.078125
 const theme=scene.userData.theme
 if(theme&&themeKey!==theme){
 themeKey=theme;const rgb=h=>[h>>16&255,h>>8&255,h&255];frgb=rgb(theme.fog)
 const top=rgb(theme.top),bottom=rgb(theme.bottom)
 for(let y=0;y<H;y++){const u=Math.min(1,y/(H*.5)),c=top.map((x,i)=>Math.round(x+(bottom[i]-x)*u));sky.fill(0xff000000|c[2]<<16|c[1]<<8|c[0],y*W,(y+1)*W)}
 }
 pixels.set(sky);depth.fill(0)
 contacts.length=0;scene.traverseVisible(draw)
 for(const o of contacts)contact(o)
 ctx.putImageData(image,offset,0)
 }}
}
