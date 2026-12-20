import {circuits,crossings,targets,tolerance} from './circuits.mjs'
import {profile,profileKey,award} from './cup.mjs'
import {breeds,gate,split,windowTime} from './route.mjs'
import {Race,L,mod,fmt,colors} from './race.mjs'
import {layout,createWorld} from './scene.js'
const $=id=>document.getElementById(id),ctx=$('map').getContext('2d')
let selected=0,practice=false,heldItem=-1,stableFrame=0
let status='home',race,world,clock=0,count=0,elapsed=0,tipTime=0,muted=false,sound
let index=0,cup=null,data=profile(),mini,route,branch,launch=false,gasLast=false
try{
 data=profile(localStorage.getItem(profileKey),localStorage.getItem('ferasBest1'))
 muted=localStorage.getItem('ferasSound')==='off'
}catch{}
let held={},push={},pad={},old={},last=performance.now(),step=1/60
function drawSound(){
 $('audio').querySelector('use').setAttribute('href',muted?'#silent':'#speaker')
 $('audio').ariaLabel=muted?'Ligar som':'Desligar som'
}
function initAudio(){
 try{if(!sound)sound=new AudioContext();if(sound.state==='suspended')sound.resume()}catch{}
}
function fx(id){
 if(muted||!sound)return
 const opts={click:[530,.06],jump:[380,.18],boost:[195,.29],pop:[100,.23],hit:[80,.25],lap:[970,.22],pick:[740,.12],throw:[320,.13],charge:[660,.15],tick:[430,.13],go:[850,.35],hoof:[81,.05]}
 let [f,d]=id==="land"?[99,.09]:opts[id]||opts.click
 const o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime
 o.type=id==='hit'||id==='pop'?'sawtooth':'sine'
 o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*(['boost','jump','charge'].includes(id)?2.4:.48),t+d)
 g.gain.value=id==='hoof'?.045:.095;g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(sound.destination);o.start();o.stop(t+d)
}
function message(m,time=1.2){$('tip').textContent=m;tipTime=time}
function emit(type,msg,b){
 if(type!=='route')fx(type)
 if(msg)message(msg)
 if(b)world.explosion(b)
 if(type==='hit'||type==='boost')world.burst(race.p.s,race.p.x,9,race.p.path)
}
function modal(id){
 $('shade').hidden=!id
 for(let e of $('shade').children)e.hidden=e.id!==id
}
function reset(){heldItem=-1;held={};push={};pad={};for(let e of document.querySelectorAll('.held'))e.classList.remove('held')}
function menu(){
 status='home';modal();reset();$('tour').hidden=true;$('stable').hidden=true
 $('home').hidden=false;$('hud').hidden=$('pause').hidden=true
 $('record').hidden=!data.coins
 $('record').textContent=data.coins+' fichas'+(data.cup?' • Copa em andamento':'')
}
function choose(dir){
 const count=data.bestPlace?breeds.length:3
 selected=(selected+dir+count)%count
 const info=breeds[selected]
 $('breed').textContent=info.name
 $('species').textContent=info.kind+' • '+info.note
 const stats=[[3,3,3,3],[2,5,4,2],[4,2,2,5],[2,2,5,4]][selected]
 $('stats').innerHTML=['Velocidade','Arrancada','Controle','Resistência'].map((name,i)=>'<span>'+name+'</span><div aria-label="'+stats[i]+' de 5">'+[1,2,3,4,5].map(j=>'<i class="'+(j<=stats[i]?'filled':'')+'"></i>').join('')+'</div>').join('')
 if(dir)fx('click')
 stableFrame=0
}
function stable(){
 if(status==='loading')return
 initAudio();fx('click');status='loading';reset();modal()
 $('start').lastChild.textContent='ABRINDO…'
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
 try{
 if(!world)world=createWorld($('world'))
 $('tour').hidden=true;world.clean();choose(0);world.show(selected,0)
 $('home').hidden=true;$('stable').hidden=false;status='stable'
 }catch(e){console.error(e);status='failed';modal('failed')}
 $('start').lastChild.textContent='JOGAR'
 }))
}
const maps=circuits.map(c=>{
 const shape=layout(c)
 return Array.from({length:180},(_,j)=>shape.mini(j*5).map(Math.round).join(','))
})
function browse(){
 status='tour';reset();modal()
 $('home').hidden=$('stable').hidden=$('hud').hidden=$('pause').hidden=true
 $('tour').hidden=false
 $('riderName').textContent='LINA + '+breeds[selected].name.toUpperCase()
 $('wallet').textContent=data.coins+' fichas'
 $('courses').innerHTML=circuits.map((c,i)=>{
  const best=data.records[i],line='M'+maps[i].join(' L')+' Z'
  const [x,y]=maps[i][0].split(',')
  return '<button style="--accent:'+c.color+'"><small>0'+(i+1)+' • '+c.difficulty+'</small>'+
   '<svg viewBox="0 0 330 245" aria-hidden="true"><path d="'+line+'" stroke="#071d3b" stroke-width="31"/>'+
   '<path d="'+line+'" stroke="'+c.color+'" stroke-width="16"/><circle cx="'+x+'" cy="'+y+'" r="12" fill="white" stroke="#11294b" stroke-width="6"/></svg>'+
   c.name+'<span>'+(best?'Recorde '+fmt(best):'3 voltas • ≈ 2min15')+'</span></button>'
 }).join('')
 Array.from($('courses').children).forEach((btn,i)=>btn.onclick=()=>pickTrack(i))
 const saved=data.cup
 $('championship').textContent=saved?'Continuar copa':'Iniciar copa'
 $('cupInfo').textContent=saved?'Prova '+(saved.results.length+1)+'/3 • '+circuits[saved.results.length].name+' com '+breeds[saved.mount].name:
  data.bestPlace?'Melhor copa • '+data.bestPlace+'º lugar':'Complete as três provas para liberar Aruá.'
 pickTrack(index)
}
function pickTrack(i){
 index=(i+circuits.length)%circuits.length
 Array.from($('courses').children).forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===index)))
 $('trackTip').textContent=circuits[index].tip
 fx('click')
}
function enterCup(){
 cup=data.cup||{mount:selected,results:[]}
 selected=cup.mount;index=cup.results.length
 start()
}
function free(train=false){
 cup=null
 if(train)index=0
 start(train)
}
function again(){
 if(status==='result'&&cup){
  if(data.cup)enterCup()
  else browse()
 }else start(practice)
}
$('free').onclick=()=>free()
$('championship').onclick=enterCup
$('returnStable').onclick=stable
$('change').onclick=browse
function start(train=false){
 launch=false;gasLast=false
 $('tour').hidden=true
 const course=circuits[index]
 const shape=world.setCourse(course)
 mini=shape.mini
 branch=Array.from({length:31},(_,i)=>mini(gate+i*5,4,1))
 route=Array.from({length:225},(_,i)=>mini(i*4))
 practice=train
 reset();modal();world.clean()
 race=new Race(shape.curve,emit,selected,train,course);clock=0;count=train?1:3;elapsed=0;last=performance.now()
 $('stable').hidden=true;$('home').hidden=true;$('hud').hidden=$('pause').hidden=false;status='run'
 $('hud').classList.toggle('training',train)
 message('',0);fx('tick');world.draw(race,clock,count,0);hud()
}
$('leave').onclick=menu
$('prev').onclick=()=>choose(-1)
$('next').onclick=()=>choose(1)
$('raceNow').onclick=browse
$('afterTrain').onclick=()=>free()
$('learn').onclick=()=>free(true)
function pause(){
 if(status==='run'){status='paused';reset();modal('paused')}
 else if(status==='paused'){reset();status='run';modal();last=performance.now()}
}
function finish(){
 status='result';fx('lap');reset()
 if(practice){
 const ok=race.p.shortcuts>0
 $('rating').textContent=ok?'Salto perfeito!':'Tente de novo'
 $('advice').textContent=ok?'Você surfou o estouro e cruzou os toldos em '+fmt(race.p.done)+'.':race.p.routeHint+'. Fique à direita e salte quando a barra entrar no verde.'
 modal('learned');return
 }
 const c=circuits[index],p=race.p,now=p.done
 if(cup)race.settle()
 const result=award(data,race,index,cup)
 let saved=true
 try{localStorage.setItem(profileKey,JSON.stringify({...data,version:1}))}catch{saved=false}
 const feats=index===0?p.shortcuts+'/3':p.cleared+'/9'
 $('summary').textContent=c.name+' • '+c.feature+' '+feats+' • '+p.surfs+' ondas'
 $('place').textContent=p.rank===1?'Vitória!':p.rank+'º lugar'
 $('total').textContent=fmt(now)+(result.record?'   •   Novo recorde!':'   •   Recorde '+fmt(data.records[index]))
 const fastest=Math.min(...race.laps)
 $('splits').innerHTML=race.laps.map((l,i)=>'<span>Volta '+(i+1)+(l===fastest?' • Melhor':'')+'</span><b class="'+(l===fastest?'fastest':'')+'">'+fmt(l)+'</b>').join('')
 $('prize').textContent='+'+result.reward+' fichas'+(p.cleanLaps?' • Volta limpa!':'')+(result.unlock?'\nAruá liberado!':'')+(saved?'':'\nSem espaço para salvar. Progresso só nesta sessão.')
 $('league').hidden=!cup
 if(cup){
  $('leagueTitle').textContent='Copa Brisa • '+(result.final?result.place+'º lugar final':'Prova '+(index+1)+'/3')
  $('table').innerHTML=result.rows.map((r,i)=>'<div class="'+(r.id?'':'me')+'"><span>'+(i+1)+'º '+race.racers[r.id].name+'</span><b>'+r.total+' pts</b></div>').join('')
 }
 $('feedback').textContent=p.cleanLaps===3?'Três voltas limpas!':
  (index===0?!p.shortcuts:p.cleared<3)?c.tip:p.cleanLaps?'Solte a derrapagem após as faíscas para recuperar fôlego.':'Evite as caixas e as bordas por uma volta para ganhar 5 fichas.'
 $('advance').textContent=!cup?'Correr de novo':result.final?'Voltar às pistas':'Próxima prova'
 $('change').hidden=!!result.final
 modal('result');$('result').scrollTop=0
}
$('start').onclick=stable;$('how').onclick=()=>{status='guide';modal('guide')};$('back').onclick=menu
$('pause').onclick=$('resume').onclick=pause
for(let e of document.querySelectorAll('.again'))e.onclick=again
for(let e of document.querySelectorAll('.menu'))e.onclick=menu
$('audio').onclick=()=>{muted=!muted;initAudio();fx('click');drawSound();try{localStorage.setItem('ferasSound',muted?'off':'on')}catch{}}
if(!document.fullscreenEnabled)$('expand').hidden=true
$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
const mapKeys={KeyA:'left',KeyD:'right',KeyW:'gas',KeyS:'brake',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'gas',ArrowDown:'brake',Space:'jump',KeyQ:'boost',KeyE:'item',ShiftLeft:'drift',ShiftRight:'drift'}
function setKey(k,v){if(v&&!held[k])push[k]=true;held[k]=v}
window.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(status==='tour'){
  if(e.code==='Escape')stable()
  if(e.code==='KeyC')enterCup()
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();pickTrack(index+(e.code==='ArrowLeft'?-1:1))}
  if(e.code==='Enter'&&(document.activeElement.tagName!=='BUTTON'||$('courses').contains(document.activeElement))){e.preventDefault();free()}
  return
 }
 if(status==='stable'){
 if(e.code==='ArrowLeft'||e.code==='KeyA')choose(-1)
 if(e.code==='ArrowRight'||e.code==='KeyD')choose(1)
 if(e.code==='Escape')menu()
 if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON')browse()
 return
 }
 if(e.code==='Escape'||e.code==='KeyP'){if(status==='guide')menu();else pause();return}
 if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'){accept();return}
 if(!mapKeys[e.code]||status!=='run')return
 e.preventDefault();setKey(mapKeys[e.code],true)
})
window.addEventListener('keyup',e=>{if(mapKeys[e.code])setKey(mapKeys[e.code],false)})
window.addEventListener('blur',()=>{if(status==='run')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&status==='run')pause()})
for(let e of document.querySelectorAll('[data-key]')){
 e.onpointerdown=ev=>{ev.preventDefault();e.setPointerCapture(ev.pointerId);e.classList.add('held');setKey(e.dataset.key,true)}
 e.onlostpointercapture=e.onpointercancel=e.onpointerup=()=>{e.classList.remove('held');setKey(e.dataset.key,false)}
}
function accept(){
 if(status==='home')stable()
 else if(status==='result')again()
 else if(status==='stable')browse()
 else if(status==='tour')free()
 else if(status==='guide')menu()
 else if(status==='paused')pause()
}
function pollPad(){
 let p
 try{p=Array.from(navigator.getGamepads?.()||[]).find(Boolean)}catch{}
 if(!p){pad={};old={};return}
 let down=i=>!!p.buttons[i]?.pressed
 pad={jump:down(0),boost:down(1),item:down(2),drift:down(5),brake:down(6),gas:down(7),pause:down(9),steer:down(14)?-1:down(15)?1:Math.abs(p.axes[0])>.15?p.axes[0]:0}
 let next=pad
 if(status==='tour'){
  if(Math.abs(pad.steer)>.55&&!(Math.abs(old.steer)>.55))pickTrack(index+Math.sign(pad.steer))
  if(pad.boost&&!old.boost)stable()
  else if(pad.item&&!old.item)enterCup()
  else if(pad.jump&&!old.jump)free()
  old=next;return
 }
 if(status==='stable'&&Math.abs(pad.steer)>.55&&!(Math.abs(old.steer)>.55))choose(Math.sign(pad.steer))
 if(status==='stable'&&pad.boost&&!old.boost)menu()
 else if(status==='stable'&&pad.item&&!old.item)free(true)
 else if(pad.pause&&!old.pause)pause()
 else if(pad.jump&&!old.jump&&status!=='run')accept()
 else for(let k of ['jump','boost','item'])if(pad[k]&&!old[k])push[k]=true
 old=next
}
function hud(){
 const r=race.p
 $('pos').textContent=r.rank+'º';$('lap').textContent=practice?'Treino':Math.min(3,1+Math.floor(r.s/L))+'/3'
 $('clock').textContent=fmt(race.time)
 const d=mod(r.s),right=r.x>=split
 const n=index===0||!r.path?0:crossings.findIndex(s=>s>d)
 const left=crossings[n]-d,eta=left/Math.max(1,r.v*(index===2&&r.path&&d>=500?120/99:1))
 const prompt=$('approach')
 prompt.hidden=n<0||left<=0||left>47||!!r.recovery
 if(!prompt.hidden){
  const dock=index===2,aligned=Math.abs(r.x-targets[n])<=tolerance,now=eta<=windowTime-.009
  prompt.classList.toggle('active',dock?aligned:now&&right)
  $('where').textContent=!right?['Ponte  •  Toldos à direita →','Frutas  •  Rampas à direita →','Cais  •  Balsas à direita →'][index]:
   dock?(aligned?'Balsa '+(n+1)+' • Alinhada!':eta<.35?'SALTE AGORA!':r.x<targets[n]?'Balsa  •  Direita →':'← Esquerda  •  Balsa'):
   now?'SALTE AGORA!':index===1?'Rampa '+(n+1)+'/3  •  Salte no verde':left>24?'Toldos  •  Salte no verde':'Prepare o salto!'
  $('remaining').style.width=Math.min(100,eta*18/windowTime)+'%'
 }
 $('raceName').textContent=count>0?(!practice&&count<=.35?'ACELERE AGORA!':(cup?'Prova '+(index+1)+'/3 • ':'')+circuits[index].name):''
 $('km').textContent=Math.round(r.v*3.6)
 $('power').style.width=r.energy+'%';$('power').style.background=r.energy>=35?'#2be9cf':'#f7794a'
 $('inventory').classList.toggle('ready',!!r.item);document.querySelector('[data-key=item]').classList.toggle('ready',!!r.item)
 $('cue').textContent=count>0?Math.ceil(count):race.time<.7?'VAI!':''
 ctx.clearRect(0,0,330,245);ctx.beginPath()
 for(let v of route)ctx.lineTo(...v)
 ctx.closePath();ctx.lineJoin='round';ctx.strokeStyle='#0a264fe0';ctx.lineWidth=24;ctx.stroke();ctx.strokeStyle='#fff6ce';ctx.lineWidth=10;ctx.stroke()
 ctx.beginPath()
 for(let v of branch)ctx.lineTo(...v)
 ctx.strokeStyle=circuits[index].color;ctx.lineWidth=7;ctx.stroke()
 ctx.beginPath();ctx.arc(...route[0],7,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#10284c';ctx.stroke()
 for(let i=race.racers.length-1;i>=0;i--){
 let q=race.racers[i];ctx.beginPath();ctx.arc(...mini(q.s,q.x,q.path),i?8:13,0,7);ctx.fillStyle=colors[i];ctx.fill();ctx.strokeStyle=i?'#14233d':'white';ctx.lineWidth=i?3:5;ctx.stroke()
 }
}
function tick(){
 clock+=step
 if(count>0){
 if(push.gas||pad.gas&&!gasLast)launch=count<=.35&&!practice
 gasLast=!!pad.gas
 push.gas=false
 let n=Math.ceil(count);count=Math.max(0,count-step)
 if(Math.ceil(count)<n)fx(count?'tick':'go')
 if(!count){push={};if(launch&&(held.gas||pad.gas))race.boost(race.p,.7,'Boa largada!')}
 return
 }
 let p=race.p,prev=p.s,auto=matchMedia('(pointer:coarse),(max-width:760px)').matches
 let steer=held.left?-1:held.right?1:pad.steer||0
 if(push.item&&p.item)heldItem=0
 if(heldItem>=0)heldItem+=step
 const release=heldItem>=0&&!held.item&&!pad.item
 if(heldItem>.35&&!release)message('Solte para deixar atrás',.18)
 race.tick(step,{...push,item:release,drop:heldItem>=.35,gas:held.gas||pad.gas||auto||practice,brake:held.brake||pad.brake,steer,drift:held.drift||pad.drift||(auto&&Math.abs(steer)>.75)})
 if(release)heldItem=-1
 push={}
 if(Math.floor(p.s/4)!==Math.floor(prev/4)&&!p.jump)fx('hoof')
 tipTime-=step
 if(tipTime<=0)$('tip').textContent=p.drift>.55?'Solte • +15 de fôlego':p.off?'Volte para o centro!':p.s<3&&!auto?'↑ ou W para acelerar':''
 if(race.bombs.some(b=>(b.path||0)===p.path&&b.t<.22&&Math.hypot(p.s+b.t*p.v-b.s,p.x-b.x)<5)&&!p.jump)message('Salte agora!',.29)
 if(p.done)finish()
}
function animate(now){
 requestAnimationFrame(animate)
 pollPad()
 if(status==='stable'&&now-stableFrame>33){world.show(selected,now/1000);stableFrame=now}
 if(status!=='run')return
 let dt=Math.min(.25,(now-last)*.001);last=now;const trainingSlow=practice&&race.p.s>482&&race.p.s<gate&&!race.p.jump
 elapsed+=Math.max(0,dt)*(trainingSlow?.34:1)
 while(elapsed>=step&&status==='run'){tick();elapsed-=step}
 world.draw(race,clock,count,dt);hud()
}
menu();drawSound();requestAnimationFrame(animate)
