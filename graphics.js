import {exposure} from './passages.mjs'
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
  if(!road){bytes.set([v,v,v,255],i);continue}
  // Uma leitura RGBA fornece terra, tábua, pedra e mosaico.
  const row=y>>3,grainLine=Math.sin(.39*x+2.2*y+.7*Math.sin(.5*x))
  const px=(x+8*(row%2))%16,py=y%8
  const earth=v-11+8*Math.sin(.39*x+.9*Math.sin(.39*y))+6*Math.cos(.3*y)
  const wood=py===0?135:py===1?252:213+15*grainLine+grain*18+7*Math.cos(row*3)
  const stone=px===0||py===0?148:px===1||py===1?248:206+grain*25+12*Math.sin(row*19+((x+8*(row%2))>>4)*4)
  const rhombus=Math.abs(x%16-8)+Math.abs(y%16-8)
  const tile=rhombus===8?149:rhombus===7?252:rhombus<3?251:rhombus<8?207+grain*9:229+grain*11
  bytes.set([Math.min(255,earth),wood,stone,tile],i)
 }
 const map=new T.DataTexture(bytes,side,side,T.RGBAFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
function shadowMap(){
 const side=64,data=new Uint8Array(side*side*4)
 for(let y=0;y<side;y++)for(let x=0;x<side;x++){
  const r=Math.hypot((x+.5)/32-1,(y+.5)/32-1),v=Math.round(255*Math.max(0,1-r)**.7),i=(y*side+x)*4
  data.set([v,v,v,255],i)
 }
 const tex=new T.DataTexture(data,side,side,T.RGBAFormat)
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
export const detailMaps={props:detail(148,false),road:detail(771,true),shadow:shadowMap()}
export const contactMaterial=new T.MeshBasicMaterial({color:0x582627,transparent:true,opacity:.55,alphaMap:detailMaps.shadow,depthWrite:false})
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
 carnaval:{top:0x41316e,bottom:0xf6b4b6,fog:0xc1a0c9,water:0x654b98,density:.010},
 observatorio:{top:0x192963,bottom:0x8ab9ed,fog:0x829fcf,water:0x4363a1,density:.009,night:.45},
 lua:{top:0x1d2051,bottom:0x897fae,fog:0x8684bc,water:0x303869,density:.011,night:1},
 coroa:{top:0x5251a4,bottom:0xffdaa5,fog:0xcab1bf,water:0x57799f,density:.009,night:.2}
}
// Média estável, com histerese, para reduzir pixel ratio sem mudar a física.
export class RenderBudget{
 constructor(){
  this.scale=1
  this.samples=new Float32Array(120)
  this.reset()
 }
 reset(){
  this.avg=16.7
  this.frames=this.slow=this.fast=this.cooldown=0
 }
 update(dt){
  if(!Number.isFinite(dt)||dt<=0)return false
  const ms=dt*1000
  this.samples[this.frames++%this.samples.length]=ms
  this.avg=this.avg*.9+Math.min(ms,100)*.1
  if(this.cooldown>0){this.cooldown-=dt;return false}
  // Quedas contínuas exigem reação rápida. Subir a resolução exige folga estável.
  this.slow=ms>25?this.slow+1:0
  this.fast=this.avg<17.5&&ms<22?this.fast+dt:0
  const prev=this.scale
  if(this.slow>=8||(this.frames>=30&&this.avg>23)){
   this.scale=Math.max(.63,prev-(this.avg>35?.18:.12))
  }else if(this.fast>=2.5){
   this.scale=Math.min(1,prev+.08)
  }
  if(prev===this.scale)return false
  this.slow=this.fast=0
  this.cooldown=.75
  return true
 }
 report(){
  const n=Math.min(this.frames,this.samples.length)
  if(n<8)return null
  const sorted=this.samples.slice(0,n).sort()
  return {fps:Math.round(1000*n/sorted.reduce((a,b)=>a+b,0)),p95:Math.round(sorted[Math.ceil(n*.95)-1])}
 }
}

// Uma variante leve de material para água. O shader usa iluminação/fog padrão
// de Three; no fallback CPU a cor Lambert continua visível.
export function animatedWater(){
 const clock={value:0},foamMix={value:.27},mat=new T.MeshLambertMaterial({color:0x03b8d8})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.waterTime=clock;shader.uniforms.foamMix=foamMix
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 waterUV;').replace('#include <begin_vertex>','#include <begin_vertex>\nwaterUV=(modelMatrix*vec4(transformed,1.0)).xz;')
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 waterUV;uniform float waterTime;uniform float foamMix;').replace('#include <color_fragment>',`#include <color_fragment>
  float waves=sin(waterUV.x*.19+waterUV.y*.11+waterTime*1.2)*.5+sin(waterUV.y*.24-waterUV.x*.13-waterTime*.8)*.5;
  float foam=smoothstep(.78,.99,waves);
  diffuseColor.rgb*=.94+.17*waves;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.82,.94),foam*foamMix);`)
 }
 mat.customProgramCacheKey=()=> 'feras-water-v2'
 return {mat,clock,foamMix}
}
// Partição dos lotes: detalhes pequenos ficam em um segundo lote, sem duplicar
// triângulos. O longe conserva o núcleo da silhueta.
export function isDetailMesh(o){
 const x=Math.abs(o.scale.x),y=Math.abs(o.scale.y),z=Math.abs(o.scale.z)
 return Math.max(x,y,z)<1.35||Math.max(x,y,z)<2.2&&Math.min(x,y,z)<.18
}

// A pista usa um único programa para tempo seco e molhado. O grão de piso
// também mascara as poças, sem textura de reflexo nem uma segunda câmera.
export const roadWeather={value:new T.Vector2()}
floorMaterial.onBeforeCompile=shader=>{
 shader.uniforms.roadWeather=roadWeather
 shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
 attribute float roadLayer;
 varying float layerId;`).replace('#include <begin_vertex>',`#include <begin_vertex>
 layerId=roadLayer;`)
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 roadWeather;varying float layerId;')
 .replace('#include <map_fragment>',`
 vec4 grain=texture2D(map,vMapUv);
 float tone=layerId<.5?grain.r:layerId<1.5?grain.g:layerId<2.5?grain.b:grain.a;
 diffuseColor.rgb*=layerId>3.5?vec3(.97):vec3(tone*1.07);`)
 .replace('#include <color_fragment>',`#include <color_fragment>
 if(roadWeather.y>0.001&&layerId<3.5){
  vec2 p=vMapUv*vec2(2.4,1.7);
  float pool=smoothstep(.48,1.6,sin(p.x+.6*sin(p.y))+cos(p.y));
  float ripple=sin(p.y*8.+p.x*2.+roadWeather.x*3.);
  float glint=smoothstep(.68,1.,ripple)*.22;
  diffuseColor.rgb=mix(diffuseColor.rgb*.91,vec3(.31,.61,.79)+glint,pool*.45*roadWeather.y);
 }`)
}
floorMaterial.customProgramCacheKey=()=> 'feras-floor-pack-2'
export function fronts(course,time,reduced,climate='auto',s=0){
 const pulse=.5+.31*Math.sin(.28*time)+.19*Math.sin(.61*time+1.5)
 const strength=reduced?.35:climate==='calm'?0:climate==='intense'?.8+.2*pulse:
  Math.min(1,pulse*.82+.38*exposure(s))
 const rain=course.rain,fire=course.cup==='brasa',wind=course.cup==='vendaval'
 return {strength,fog:1+strength*(rain?.32:fire?.18:.09),light:1-strength*(rain?.24:wind?.13:.07),
  wet:climate==='calm'?0:rain?.48+.51*strength:course.id==='porto'?.23+.19*strength:0,
  gust:.64+strength*(wind?1.52:1.05),foam:.28+strength*(rain?.54:.22)}
}
