// Fluxo completo de três voltas com relógio controlado e canvas por CPU.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {profileKey} from './cup.mjs'
import {exportBackup} from './backup.mjs'
const handlers={}
let now=0,queue=[],writes=0
const noop=()=>{},ctx={fillText:noop,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:noop,
 clearRect:noop,lineTo:noop,beginPath:noop,closePath:noop,arc:noop,fill:noop,stroke:noop}
const element=()=>({dataset:{},classList:{toggle:noop,add:noop,remove:noop},querySelector:()=>element(),style:{setProperty:noop},children:[],appendChild:noop,
 setAttribute:noop,getContext:k=>k==='2d'?ctx:null,blur:noop,hidden:true,lastChild:{}})
const all=new Map(Array.from(readFileSync(new URL('index.html',import.meta.url),'utf8').matchAll(/\bid="([^"]+)"/g),m=>[m[1],element()]))
const el=id=>all.get(id)
const touchKeys=['left','right','brake','item','boost','jump','gas'].map(key=>Object.assign(element(),{dataset:{key},setPointerCapture:noop}))
el('shade').children=['result','paused','failed','school','learned','settingsPanel'].map(id=>Object.assign(el(id),{id}))
const saved=new Map([['ferasOptions','{"autoGas":true}']])
Object.assign(globalThis,{innerWidth:400,innerHeight:224,devicePixelRatio:1,
 window:{confirm:()=>true,addEventListener:(k,v)=>handlers[k]=v},document:{getElementById:el,querySelector:element,querySelectorAll:s=>s==='.again'?[el('advance'),el('repeatLesson')]:s==='.menu'?[el('back')]:s==='[data-key]'?touchKeys:[],body:element(),createElement:element,addEventListener:noop},
 localStorage:{getItem:k=>saved.get(k),setItem(k,v){if(k===profileKey)writes++;saved.set(k,v)}},
 matchMedia:()=>({matches:false}),requestAnimationFrame:f=>queue.push(f),performance:{now:()=>now}})
function frame(dt=250){
 now+=dt
 const tasks=queue;queue=[]
 for(const task of tasks)task(now)
}
await import('./game.js')
el('course').onclick();frame();frame()
assert(!el('visit').hidden&&el('failed').hidden)
el('visitRun').onclick()
for(let i=0;i<1400&&el('finishStage').hidden;i++)frame()
assert(!el('finishStage').hidden)
const result=saved.get(profileKey)
assert(JSON.parse(result).coins>=30)
assert(JSON.parse(result).mastery[0].xp>=3)
el('skipPhoto').onclick()
assert(!el('result').hidden&&el('finishStage').hidden)
for(let i=0;i<3;i++){
 el('reviewPhoto').onclick()
 assert(!el('finishStage').hidden)
 for(let j=0;j<12;j++)frame()
 assert(!el('result').hidden&&el('finishStage').hidden)
 assert.equal(saved.get(profileKey),result)
}
assert.equal(writes,1)
el('advance').onclick()
assert(!el('hud').hidden&&el('shade').hidden)
console.log('CP15 • Passeio, corrida completa, gravação única, pular, três reprises e nova largada OK.')
// Exercita a interface com entradas de teclado, sem alterar o estado interno da corrida.
const key=(code,down=true)=>handlers[down?'keydown':'keyup']({code,preventDefault:noop})
function until(check,n=130){
 for(let j=0;j<n&&!check();j++)frame(50)
 assert(check(),el('where').textContent)
}
const resultReady=()=>!el('learned').hidden
el('pause').onclick();el('back').onclick()
el('homeTrain').onclick();frame();frame()
assert(!el('school').hidden)
el('lesson0').onclick()
key('ArrowLeft');key('ShiftLeft')
until(()=>el('where').textContent==='Solte agora!')
key('ArrowLeft',false);key('ShiftLeft',false)
until(resultReady)
assert.equal(el('rating').textContent,'Aula concluída!')
el('nextLesson').onclick()
until(resultReady)
assert.equal(el('rating').textContent,'Tente de novo')
assert.equal(writes,2)
el('repeatLesson').onclick()
until(()=>el('where').textContent.includes('Salte agora'))
key('Space');frame();key('Space',false)
until(resultReady)
assert.equal(el('rating').textContent,'Aula concluída!')
el('nextLesson').onclick()
until(()=>el('clock').textContent>'00:00.50')
key('KeyE');frame();key('KeyE',false)
until(resultReady)
assert.equal(el('rating').textContent,'Aula concluída!')
el('nextLesson').onclick()
until(()=>el('where').textContent.includes('continuar'))
const frozen=el('clock').textContent
frame();frame()
assert.equal(el('clock').textContent,frozen)
el('pause').onclick();el('resume').onclick()
key('Space');frame();key('Space',false)
until(resultReady)
const graduado=JSON.parse(saved.get(profileKey))
assert.equal(graduado.school,15);assert(graduado.trained)
assert.equal(graduado.coins,JSON.parse(result).coins)
assert.equal(writes,5)
el('listLessons').onclick()
assert.equal(el('schoolCount').textContent,'4 / 4')
el('back').onclick();el('homeSettings').onclick()
el('freeLaps').value='1';el('freeItems').checked=false;el('freeLaps').onchange()
assert.equal(JSON.parse(saved.get('ferasOptions')).laps,1)
el('back').onclick();el('course').onclick();frame();frame();el('visitRun').onclick()
assert.equal(el('lap').textContent,'1/1')
for(let j=0;j<500&&el('finishStage').hidden;j++)frame()
assert(!el('finishStage').hidden)
assert.deepEqual(JSON.parse(saved.get(profileKey)).records,graduado.records)
console.log('CP16 • Menu, falha, repetição, pausa guiada, formatura, opções e corrida de 1 volta OK.')
el('skipPhoto').onclick();el('back').onclick();el('homeSettings').onclick()
const before=saved.get(profileKey)
el('backupFile').files=[{size:4,text:async()=>'{bad'}];await el('backupFile').onchange()
assert.equal(saved.get(profileKey),before)
const backup=exportBackup(JSON.parse(before))
el('backupFile').files=[{size:backup.length,text:async()=>backup}];await el('backupFile').onchange()
assert.match(el('settingsNotice').textContent,/restaurado/)
el('autoGas').checked=false;el('touchSize').value='large';el('touchSide').value='swapped';el('autoGas').onchange()
assert.equal(el('touch').dataset.size,'large');assert.equal(el('touch').dataset.side,'swapped');assert.equal(el('touchGas').hidden,false)
globalThis.matchMedia=()=>({matches:true})
el('back').onclick();el('course').onclick();frame();frame();el('visitRun').onclick()
for(let i=0;i<22;i++)frame(250)
const speed=Number(el('km').textContent),gas=touchKeys.find(e=>e.dataset.key==='gas')
gas.onpointerdown({pointerId:5,preventDefault:noop})
for(let i=0;i<6;i++)frame(250)
assert(Number(el('km').textContent)>speed,'GÁS acelera com a opção automática desligada')
gas.onpointerdown({pointerId:6,preventDefault:noop});gas.onpointerup({pointerId:5});const stillHeld=Number(el('km').textContent)
for(let i=0;i<2;i++)frame(250)
assert(Number(el('km').textContent)>stillHeld,'um segundo dedo mantém o acelerador pressionado')
gas.onpointercancel({pointerId:6});const released=Number(el('km').textContent)
for(let i=0;i<4;i++)frame(250)
assert(Number(el('km').textContent)<released,'cancelar toque solta o acelerador')
console.log('CP17 • Importação de backup, aceleração manual, cancelamento e opções de toque OK.')

el('pause').onclick()
assert.match(el('frameReport').textContent,/FPS .* CPU .* P95/)
console.log('CP19 • Relatório de desempenho na pausa OK.')
