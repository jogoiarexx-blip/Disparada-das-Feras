import {breeds,gate,split,windowTime} from './route.mjs'
import {Race,L,mod,fmt,colors} from './race.mjs'
import {curve,createWorld,mini} from './scene.js'
const $=id=>document.getElementById(id),ctx=$('map').getContext('2d')
let selected=0,practice=false,heldItem=-1,stableFrame=0
let status='home',race,world,clock=0,count=0,elapsed=0,tipTime=0,muted=false,sound,best=0
try{best=Number(localStorage.getItem('ferasBest1'))||0;muted=localStorage.getItem('ferasSound')==='off'}catch{}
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
 status='home';modal();reset();$('stable').hidden=true
 $('home').hidden=false;$('hud').hidden=$('pause').hidden=true
 $('record').hidden=!best;$('record').textContent='Recorde  '+fmt(best)
}
function choose(dir){
 selected=(selected+dir+breeds.length)%breeds.length
 const info=breeds[selected]
 $('breed').textContent=info.name
 $('species').textContent=info.kind+' • '+info.note
 const stats=[[3,3,3,3],[2,5,4,2],[4,2,2,5]][selected]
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
 world.clean();choose(0);world.show(selected,0)
 $('home').hidden=true;$('stable').hidden=false;status='stable'
 }catch(e){console.error(e);status='failed';modal('failed')}
 $('start').lastChild.textContent='JOGAR'
 }))
}
function start(train=false){
 practice=train
 reset();modal();world.clean()
 race=new Race(curve,emit,selected,train);clock=0;count=train?1:3;elapsed=0;last=performance.now()
 $('stable').hidden=true;$('home').hidden=true;$('hud').hidden=$('pause').hidden=false;status='run'
 $('hud').classList.toggle('training',train)
 message('',0);fx('tick');world.draw(race,clock,count,0);hud()
}
$('leave').onclick=menu
$('prev').onclick=()=>choose(-1)
$('next').onclick=()=>choose(1)
$('raceNow').onclick=$('afterTrain').onclick=()=>start()
$('learn').onclick=()=>start(true)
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
 $('summary').textContent=breeds[selected].name+' • Toldos '+race.p.shortcuts+'/3 • Ondas surfadas '+race.p.surfs
 const now=race.p.done,record=!best||now<best
 if(record){best=now;try{localStorage.setItem('ferasBest1',now)}catch{}}
 $('place').textContent=race.p.rank===1?'Vitória!':race.p.rank+'º lugar'
 $('total').textContent=fmt(now)+(record?'   •   Novo recorde!':'   •   Recorde '+fmt(best))
 $('splits').innerHTML=race.laps.map((l,i)=>'<span>Volta '+(i+1)+'</span><b>'+fmt(l)+'</b>').join('')
 modal('result')
}
$('start').onclick=stable;$('how').onclick=()=>{status='guide';modal('guide')};$('back').onclick=menu
$('pause').onclick=$('resume').onclick=pause
for(let e of document.querySelectorAll('.again'))e.onclick=()=>start(practice)
for(let e of document.querySelectorAll('.menu'))e.onclick=menu
$('audio').onclick=()=>{muted=!muted;initAudio();fx('click');drawSound();try{localStorage.setItem('ferasSound',muted?'off':'on')}catch{}}
if(!document.fullscreenEnabled)$('expand').hidden=true
$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
const mapKeys={KeyA:'left',KeyD:'right',KeyW:'gas',KeyS:'brake',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'gas',ArrowDown:'brake',Space:'jump',KeyQ:'boost',KeyE:'item',ShiftLeft:'drift',ShiftRight:'drift'}
function setKey(k,v){if(v&&!held[k])push[k]=true;held[k]=v}
window.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(status==='stable'){
 if(e.code==='ArrowLeft'||e.code==='KeyA')choose(-1)
 if(e.code==='ArrowRight'||e.code==='KeyD')choose(1)
 if(e.code==='Escape')menu()
 if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON')start()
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
 else if(status==='result')start(practice)
 else if(status==='stable')start()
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
 if(status==='stable'&&Math.abs(pad.steer)>.55&&!(Math.abs(old.steer)>.55))choose(Math.sign(pad.steer))
 if(status==='stable'&&pad.boost&&!old.boost)menu()
 else if(status==='stable'&&pad.item&&!old.item)start(true)
 else if(pad.pause&&!old.pause)pause()
 else if(pad.jump&&!old.jump&&status!=='run')accept()
 else for(let k of ['jump','boost','item'])if(pad[k]&&!old[k])push[k]=true
 old=next
}
const route=Array.from({length:225},(_,i)=>mini(i*4))
function hud(){
 const r=race.p
 $('pos').textContent=r.rank+'º';$('lap').textContent=practice?'Treino':Math.min(3,1+Math.floor(r.s/L))+'/3'
 $('clock').textContent=fmt(race.time)
 const left=gate-mod(r.s),right=r.x>=split,eta=left/Math.max(1,r.v)
 const prompt=$('approach')
 prompt.hidden=left<=0||left>47
 if(!prompt.hidden){
 const now=eta<=windowTime-.009
 prompt.classList.toggle('active',now&&right)
 $('where').textContent=!right?'Ponte  •  Atalho à direita →':now?'SALTE AGORA!':left>24?'Toldos  •  Salte no verde':'Prepare o salto!'
 $('remaining').style.width=Math.min(100,eta*18/windowTime)+'%'
 }
 ;$('km').textContent=Math.round(r.v*3.6)
 $('power').style.width=r.energy+'%';$('power').style.background=r.energy>=35?'#2be9cf':'#f7794a'
 $('inventory').classList.toggle('ready',!!r.item);document.querySelector('[data-key=item]').classList.toggle('ready',!!r.item)
 $('cue').textContent=count>0?Math.ceil(count):race.time<.7?'VAI!':''
 ctx.clearRect(0,0,330,245);ctx.beginPath()
 for(let v of route)ctx.lineTo(...v)
 ctx.closePath();ctx.lineJoin='round';ctx.strokeStyle='#0a264fe0';ctx.lineWidth=24;ctx.stroke();ctx.strokeStyle='#fff6ce';ctx.lineWidth=10;ctx.stroke()
 for(let i=race.racers.length-1;i>=0;i--){
 let q=race.racers[i];ctx.beginPath();ctx.arc(...mini(q.s,q.x,q.path),i?8:13,0,7);ctx.fillStyle=colors[i];ctx.fill();ctx.strokeStyle=i?'#14233d':'white';ctx.lineWidth=i?3:5;ctx.stroke()
 }
}
function tick(){
 clock+=step
 if(count>0){
 let n=Math.ceil(count);count=Math.max(0,count-step)
 if(Math.ceil(count)<n)fx(count?'tick':'go')
 if(!count)push={}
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
 if(tipTime<=0)$('tip').textContent=p.off?'Volte para o centro!':p.s<3&&!auto?'↑ ou W para acelerar':''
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
