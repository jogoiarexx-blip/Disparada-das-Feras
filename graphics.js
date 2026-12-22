import * as T from './three.js'
// Duas texturas repetíveis e compartilhadas. 64², apenas 16 KiB RGBA cada.
// O grão neutro multiplica a cor baked, preservando a paleta de cada cenário.
function detail(seed,road){
 const side=64,bytes=new Uint8Array(side*side*4)
 for(let y=0;y<side;y++)for(let x=0;x<side;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const grain=(seed>>>24)/255
  const pattern=road?Math.sin(x*.36+y*.28)*5+Math.cos(x*.8-y*.57)*3:Math.sin(x*.59)*4+Math.cos(y*.43)*5
  const v=Math.round(220+grain*27+pattern),i=(y*side+x)*4
  bytes.set([v,v,v,255],i)
 }
 const map=new T.DataTexture(bytes,side,side,T.RGBAFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
export const detailMaps={props:detail(148,false),road:detail(771,true)}
export const propsMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map:detailMaps.props})
export const floorMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map:detailMaps.road})
export const palette={
 feira:{top:0x169bfa,bottom:0xc8f5ff,fog:0xb5edff,water:0x03b8d8,density:.008},
 pomar:{top:0x399cdd,bottom:0xd8f9bc,fog:0xbfe8bc,water:0x50baa5,density:.008},
 porto:{top:0x2388c9,bottom:0xb7e9f6,fog:0xa9dfe6,water:0x168caf,density:.009},
 vila:{top:0x526d9b,bottom:0xb1c9df,fog:0x8bc1dc,water:0x326e9c,density:.011},
 mangue:{top:0x367f84,bottom:0xbae5cf,fog:0x96c7b9,water:0x25776c,density:.011},
 queda:{top:0x686dcc,bottom:0xc9e8fa,fog:0x9dc2e0,water:0x388fba,density:.0105},
 fornos:{top:0x682d48,bottom:0xffbd79,fog:0xe2a47b,water:0x873d38,density:.011},
 mina:{top:0x4d3659,bottom:0xe4bb87,fog:0xb49ba2,water:0x60516a,density:.012},
 carnaval:{top:0x41316e,bottom:0xf6b4b6,fog:0xc1a0c9,water:0x654b98,density:.010}
}
// Média estável, com histerese, para reduzir pixel ratio sem mudar a física.
export class RenderBudget{
 constructor(){this.scale=1;this.avg=16.7;this.frames=0}
 update(dt){
  if(dt<=0)return false
  this.avg=this.avg*.95+Math.min(dt,.12)*1000*.05
  if(++this.frames<90)return false
  this.frames=0
  const prev=this.scale
  if(this.avg>23)this.scale=Math.max(.63,this.scale-.12)
  else if(this.avg<17.5)this.scale=Math.min(1,this.scale+.06)
  return prev!==this.scale
 }
}
