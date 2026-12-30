import {lessons,marks,nextLesson,beginLesson,waitForJump,lessonStep,cueFor} from './school.mjs'
import {exportBackup,importBackup} from './backup.mjs'
import {freeRules,lapText} from './rules.mjs'
let rules=freeRules(),activeRules=rules
import {arrival,photoTime,duration} from './arrival.mjs'
import {mixer,volumeOf,listener,contactEvent} from './soundscape.mjs'
import {surfaces} from './surfaces.mjs'
import {districts,climateMode} from './passages.mjs'
import {progress,stars} from './missions.mjs'
import {pilots,equipPilot,nameGrid} from './pilots.mjs'
import {crowns,tier,equipCrown} from './mastery.mjs'
import {approach,promptFor} from './events.mjs'
import {difficulty} from './rivals.mjs'
import {Controls,duelStatus} from './duel.mjs'
import {categories,costs,collection,fit,preferences} from './cosmetics.mjs?v=17'
import {identity} from './identity.mjs'
import {portrait,badge,pricesStart,hints,payForStart} from './badges.mjs'
import {items} from './items.mjs'
import {readGhost,ghostKey} from './trial.mjs'
import {circuits,crossings,targets,tolerance} from './circuits.mjs'
import {hazard,hazardMessage,hotCrossings,hazardPass} from './hazards.mjs'
import {mirrorSteer,mirrorMini,mirrorText} from './mirror.mjs'
import {profile,profileKey,award,owns,purchase,cups,cupAvailable,mirrorAvailable,recordBook} from './cup.mjs?v=16'
import {breeds,stableOrder,ratings,prices,gate,split,windowTime} from './route.mjs'
import {Race,L,mod,fmt,colors} from './race.mjs?v=16'
import {layout,createWorld} from './scene.js?v=19'
const $=id=>document.getElementById(id),ctx=$('map').getContext('2d')
let duel=null,controls=new Controls(),padLabel=''
let audioBus,volume=.75,ears=[],audition=0
let level=1,settings={...preferences(),climate:'auto'},intent='',wardCat=0,wardChoice=-1,preview=null
let kitChoice=0,initialItem=0,lastItem=-1,closeView=true,mirror=false
let selected=0,practice=false,heldItem=-1,stableFrame=0
let status='home',race,world,clock=0,count=0,elapsed=0,tipTime=0,muted=false,sound
let solo=false,index=0,cup=null,data=profile(),mini,route,branch,launch=false,gasLast=false
try{
 closeView=localStorage.getItem('ferasView')!=='wide'
 data=profile(localStorage.getItem(profileKey),localStorage.getItem('ferasBest1'))
 muted=localStorage.getItem('ferasSound')==='off'
 const savedOptions=JSON.parse(localStorage.getItem('ferasOptions')||'null')
 rules=freeRules(savedOptions)
 volume=volumeOf(savedOptions?.volume)
 settings={...preferences(savedOptions),climate:climateMode(savedOptions?.climate)};level=difficulty(savedOptions?.level)
 if(typeof savedOptions?.autoGas!=='boolean')settings.autoGas=matchMedia('(pointer:coarse),(max-width:760px)').matches
 const lastMount=Number(localStorage.getItem('ferasMount'));if(owns(data,lastMount))selected=lastMount
}catch{}
let held={},push={},pad={},old={},last=performance.now(),step=1/60
import {bindTouch} from './touch.mjs'
const pressed={}
const resetTouch=bindTouch(document.querySelectorAll('[data-key]'),()=>status==='run'&&!duel,(key,down)=>{
 if(down&&!pressed[key]&&!held[key])push[key]=true
 pressed[key]=down
})
function drawSound(){
 $('audio').querySelector('use').setAttribute('href',muted?'#silent':'#speaker')
 $('audio').ariaLabel=muted?'Ligar som':'Desligar som'
}
function initAudio(){
 try{
  if(!sound){sound=new AudioContext();audioBus=mixer(sound)}
  audioBus.level(muted?0:volume)
  if(sound.state==='suspended')sound.resume().catch(()=>{})
 }catch{sound=null;audioBus=null}
}
function fx(id){
 if(muted||!sound||!audioBus||!volume)return
 const opts={click:[530,.06],jump:[380,.18],boost:[195,.29],pop:[100,.23],hit:[80,.25],lap:[970,.22],pick:[740,.12],throw:[320,.13],charge:[660,.15],tick:[430,.13],go:[850,.35]}
 let [f,d]=opts[id]||opts.click
 const o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime
 o.type=id==='hit'||id==='pop'?'sawtooth':'sine'
 o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*(['boost','jump','charge'].includes(id)?2.4:.48),t+d)
 g.gain.value=.095;g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(audioBus.output);o.start();o.stop(t+d)
}
function message(m,time=1.2){$('tip').textContent=mirrorText(m,mirror);tipTime=time}
function emit(type,msg,b){
 if(type==='break'){
  if([race.p,race.p2].some(r=>r&&Math.abs(r.s-b.s)<40)){fx('pop');world.burst(b.s,b.x,14)}
  return
 }
 if(type!=='route'&&type!=='hit'&&type!=='land')fx(type)
 if(msg)message(msg)
 if(b)world.explosion(b)
 if(type==='boost')world.burst(race.p.s,race.p.x,9,race.p.path)
}
function hear(r){
 const event=contactEvent(ears[r.id],r,race.course)
 if(!event)return
 const {ground,kind,beat}=event
 if(!muted&&volume)audioBus?.contact(r.breed,ground,kind,duel?(r.id?1:-1):0,beat)
 if(kind!=='step')world.contact(r,kind,ground)
}
function modal(id){
 $('shade').hidden=!id
 $('home').inert=!!id
 for(let e of $('shade').children)e.hidden=e.id!==id
}
function reset(){controls.reset();heldItem=-1;held={};push={};pad={};resetTouch();for(let e of document.querySelectorAll('.held'))e.classList.remove('held')}
function menu(){
 lesson=-1;$('schoolProgress').textContent=marks(data.school)+' / 4 aulas'
 photo=null;$('finishStage').hidden=true
 $('visit').hidden=true;visitRace=null;visitPlaying=false
 duel=null;document.body.classList.remove('dueling');$('duoHud').hidden=true;$('hud').classList.remove('split')
 $('padNotice').hidden=true
 status='home';intent='';preview=null;modal();reset();$('wardrobe').hidden=true;$('tour').hidden=true;$('stable').hidden=true
 $('home').hidden=false;$('hud').hidden=$('pause').hidden=true
 $('missionScore').textContent=totalStars()+' / 36 estrelas'
 $('pilotLabel').textContent=pilots[data.pilot][0]+' • Trocar'
 $('record').hidden=!data.coins
 $('record').textContent=data.coins+' fichas'+(data.cup||data.rainCup||data.fireCup||data.windCup?' • Copa em andamento':'')
}
function look(){return preview||outfit(selected)}
function choose(dir){
 if(status==='buy')return
 const count=stableOrder.length,pos=(stableOrder.indexOf(selected)+dir+count)%count
 selected=stableOrder[pos]
 preview=null
 const owned=owns(data,selected),cost=prices[selected],missing=cost-data.coins
 $('number').textContent='ESTREBARIA  '+(pos+1)+' / '+count
 $('purse').textContent=data.coins+' fichas'
 $('ownership').textContent=owned?(selected===5?'Salto 12% mais alto':'Disponível'):[
   missing>0?'Faltam '+missing+(missing===1?' ficha':' fichas'):'Compra permanente',
   selected===3?'ou conclua a Brisa':selected===4?'ou conclua a Chuva':selected===6?'ou conclua a Brasa':selected===7?'ou acerte o treino de salto':selected===8?'ou conclua a Vendaval':''
 ].join(' ')
 $('raceNow').hidden=!owned
 $('raceNow').lastChild.textContent=intent==='train'?'Escolher aula':'Escolher pista'
 $('buy').hidden=owned
 $('buy').disabled=missing>0
 $('buy').textContent='Comprar • '+cost+' fichas'
 $('learn').textContent=owned?'Treinar salto':'Testar grátis'
 $('customize').disabled=!owned
 if(!$('wardrobe').hidden){if(owned){wardChoice=outfit(selected)[wardCat];wardRender()}else closeWardrobe()}
 const info=breeds[selected]
 $('breed').textContent=info.name
 $('species').textContent=info.kind+' • '+info.note
 const stats=ratings[selected]
 $('stats').innerHTML=['Velocidade','Arrancada','Controle','Salto','Resistência'].map((name,i)=>'<span>'+name+'</span><div aria-label="'+stats[i]+' de 5">'+[1,2,3,4,5].map(j=>'<i class="'+(j<=stats[i]?'filled':'')+'"></i>').join('')+'</div>').join('')
 if(dir)fx('click')
 stableFrame=0
}
function closeDeal(){
 $('stable').inert=false;status='stable';modal();choose(0)
}
function confirmDeal(){
 if(status!=='buy')return
 const success=purchase(data,selected,raw=>localStorage.setItem(profileKey,raw))
 if(!success){
  $('dealResult').textContent='Compra não salva. Seu saldo foi mantido.'
  return
 }
 closeDeal()
 $('ownership').textContent='Compra concluída • '+breeds[selected].name+' já pode correr!'
 fx('lap')
}
function selectMount(){
 if(status!=='stable')return
 if(owns(data,selected)){try{localStorage.setItem('ferasMount',selected)}catch{};if(intent==='train')return schoolMenu();return browse()}
 const cost=prices[selected]
 if(data.coins<cost)return
 $('dealTitle').textContent='Comprar '+breeds[selected].name+'?'
 $('dealCost').textContent=cost+' fichas • Saldo final de '+(data.coins-cost)+' fichas'
 $('dealResult').textContent='A montaria fica disponível neste navegador.'
 status='buy';modal('deal');$('stable').inert=true;fx('click')
}
$('buy').onclick=selectMount
$('pay').onclick=confirmDeal
$('cancelDeal').onclick=closeDeal
// A visita usa uma câmera sobre o eixo da pista. A física e as recompensas
// pertencem somente à prova iniciada em Correr.
let visitRace=null,visitIndex=0,visitPlaying=false,visitLast=0
function enterVisit(next){
 if(status==='loading')return
 status='loading';reset();modal()
 visitIndex=(next+circuits.length)%circuits.length
 const c=circuits[visitIndex]
 $('visitTitle').textContent=c.name
 $('visitPlace').textContent=districts[c.id][0]+'  ·  '+districts[c.id][1]
 $('visitTag').textContent='PASSEIO 3D   /   '+String(visitIndex+1).padStart(2,'0')+' DE 12'
 $('visit').style.setProperty('--accent',c.color)
 $('visit').hidden=false;$('visitLoad').hidden=false
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try{
   if(!world)world=createWorld($('world'))
   world.configure(settings)
   const shape=world.setCourse(c)
   world.clean()
   visitRace=new Race(shape.curve,undefined,0,false,c,true)
   visitRace.tour=true;visitRace.time=4;visitRace.p.s=151
   $('home').hidden=true;$('visitLoad').hidden=true;status='visit'
   visitToggle(!settings.reduced);visitDraw(0)
  }catch(e){console.error(e);$('visit').hidden=true;status='failed';modal('failed')}
 }))
}
function visitToggle(play){
 visitPlaying=play;visitLast=performance.now()
 $('visitPlay').textContent=play?'Pausar':'Avançar'
}
function visitDraw(dt){
 const r=visitRace
 r.time+=dt;r.p.s=(r.p.s+dt*10)%L
 world.draw(r,r.time,0,dt)
 $('visitRange').value=Math.floor(r.p.s)
 $('visitMeter').textContent=Math.floor(r.p.s)+' m'
}
function visitStart(){
 if(status!=='visit')return
 index=visitIndex;mirror=false;visitRace=null
 if(!owns(data,selected))selected=0
 $('visit').hidden=true;initAudio();free()
}
$('course').onclick=()=>enterVisit(index)
$('visitPrev').onclick=()=>enterVisit(visitIndex-1)
$('visitNext').onclick=()=>enterVisit(visitIndex+1)
$('visitRun').onclick=visitStart
$('visitPlay').onclick=()=>{if(status==='visit')visitToggle(!visitPlaying)}
$('visitRange').oninput=e=>{
 if(status!=='visit')return
 visitToggle(false);visitRace.p.s=Number(e.target.value);visitDraw(0)
}
window.addEventListener('resize',()=>{if(status==='visit')requestAnimationFrame(()=>{if(status==='visit')visitDraw(0)})})
function stable(mode=''){
 if(typeof mode!=='string')mode=''
 if(mode)intent=mode
 else if(intent==='train')intent='play'
 $('wardrobe').hidden=true;$('choose').classList.remove('wardOpen');preview=null
 if(status==='loading')return
 initAudio();fx('click');status='loading';reset();modal()
 $('start').lastChild.textContent='ABRINDO…'
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
 try{
 if(!world)world=createWorld($('world'))
 world.configure(settings)
 world.setCourse(circuits[0])
 $('hud').hidden=$('pause').hidden=$('tour').hidden=true;world.clean();choose(0);world.show(selected,0,look())
 $('home').hidden=true;$('stable').hidden=false;status='stable'
 if(intent==='mission'){intent='free';free(false,false,0,true)}
 else if(intent==='school')schoolMenu()
 else if(intent==='style'&&owns(data,selected)){openWardrobe();intent='stable'}
 else if(['free','trial','cup'].includes(intent)&&owns(data,selected)&&mode)browse()
 }catch(e){console.error(e);status='failed';modal('failed')}
 $('start').lastChild.textContent='JOGAR'
 }))
}
const maps=circuits.map(c=>{
 const shape=layout(c)
 return Array.from({length:180},(_,j)=>shape.mini(j*5).map(Math.round).join(','))
})
const cupOffset=()=>Math.floor(index/3)*3
const currentSave=()=>data[cups[Math.floor(index/3)].key]
const canRace=()=>cupAvailable(data,Math.floor(index/3))
function changeCup(next){
 index=next
 browse()
}
$('sunCup').onclick=()=>changeCup(0)
$('rainCup').onclick=()=>changeCup(3)
$('fireCup').onclick=()=>changeCup(6)
$('windCup').onclick=()=>changeCup(9)
$('mirrorMode').onclick=()=>{if(mirrorAvailable(data)){mirror=!mirror;browse()}}
function browse(){
 $('kitOpen').disabled=!rules.items
 $('kitOpen').textContent=rules.items?'Itens de largada':'Itens desligados'
 $('free').textContent=rules.custom?'Livre • '+lapText(rules.laps):'Corrida livre'
 status='tour';reset();modal();preview=null;$('wardrobe').hidden=true
 ;['free','trial','championship'].forEach(id=>$(id).classList.toggle('primary',id===(intent==='trial'?'trial':intent==='cup'?'championship':'free')))
 $('home').hidden=$('stable').hidden=$('hud').hidden=$('pause').hidden=true
 $('tour').hidden=false
 $('riderName').textContent=pilots[data.pilot][0].toUpperCase()+' + '+breeds[selected].name.toUpperCase()
 $('wallet').textContent=data.coins+' fichas'
 const offset=cupOffset()
 $('tour').classList.toggle('rain',offset===3)
 $('tour').classList.toggle('fire',offset===6)
 $('tour').classList.toggle('wind',offset===9)
 if(!mirrorAvailable(data))mirror=false
 $('mirrorMode').disabled=!mirrorAvailable(data)
 $('mirrorMode').textContent=mirror?'Espelhado: ligado':mirrorAvailable(data)?'Espelhado: desligado':'Espelhado • Vença as 4 copas'
 $('mirrorMode').setAttribute('aria-pressed',String(mirror))
 ;['sunCup','rainCup','fireCup','windCup'].forEach((id,i)=>$(id).setAttribute('aria-pressed',String(offset===i*3)))
 $('courses').innerHTML=circuits.slice(offset,offset+3).map((c,j)=>{
  const i=offset+j
  const coords=maps[i].map(p=>mirrorMini(p.split(',').map(Number),mirror).join(','))
  const best=recordBook(data,mirror)[i],line='M'+coords.join(' L')+' Z'
  const [x,y]=coords[0].split(',')
  return '<button style="--accent:'+c.color+'"><small>0'+(j+1)+' • '+c.difficulty+' · '+stars(data.missions[c.id])+'/3 ★</small>'+
   '<svg viewBox="0 0 330 245" aria-hidden="true"><path d="'+line+'" stroke="#071d3b" stroke-width="31"/>'+
   '<path d="'+line+'" stroke="'+c.color+'" stroke-width="16"/><circle cx="'+x+'" cy="'+y+'" r="12" fill="white" stroke="#11294b" stroke-width="6"/></svg>'+
   c.name+'<span>'+identity[c.id].landmark+'</span><span>'+(rules.custom?'Livre • '+lapText(rules.laps)+(rules.items?' com itens':' sem itens'):best?'Recorde '+fmt(best):'3 voltas • ≈ 2min15')+'</span></button>'
 }).join('')
 Array.from($('courses').children).forEach((btn,i)=>btn.onclick=()=>pickTrack(i+offset))
 const ci=offset/3,def=cups[ci],saved=currentSave(),best=data[def.place]
 $('championship').disabled=mirror||!canRace()
 $('championship').textContent=mirror?'Copa no modo normal':!canRace()?'Copa bloqueada':saved?'Continuar copa':'Iniciar copa'
 $('cupInfo').textContent=mirror?'Modo espelhado • Corrida livre e contra-relógio, recordes independentes.':!canRace()?'Chegue ao pódio da '+cups[ci-1].name+' para disputar a '+def.name+'. As pistas já estão livres para jogar.':
  saved?'Prova '+(saved.results.length+1)+'/3 • '+circuits[offset+saved.results.length].name+' com '+breeds[saved.mount].name:
  best?'Melhor copa • '+best+'º lugar':'Conclua para liberar '+breeds[def.mount].name+'.'+(cups[ci+1]?' Chegue ao pódio para abrir '+cups[ci+1].name+'.':'')
 pickTrack(index)
}
function pickTrack(i){
 const next=(i+circuits.length)%circuits.length
 if(Math.floor(next/3)!==Math.floor(index/3))return changeCup(next)
 index=next
 Array.from($('courses').children).forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===index%3)))
 $('trackTip').textContent=mirrorText(circuits[index].tip,mirror)
 fx('click')
}
function openKit(){
 if(status!=='tour'||!rules.items)return
 status='kit';reset()
 $('tour').hidden=true;$('kit').hidden=false
 $('kitCourse').textContent='CORRIDA LIVRE • '+circuits[index].name
 $('kitMoney').textContent=data.coins+' fichas'
 $('rack').innerHTML=items.map((name,i)=>'<button aria-label="'+(name||'Sem item')+'">'+badge(i)+'<span>'+(pricesStart[i]||'Grátis')+'</span></button>').join('')
 Array.from($('rack').children).forEach((button,i)=>button.onclick=()=>pickItem(i))
 pickItem(0)
}
function pickItem(i){
 kitChoice=(i+items.length)%items.length
 const cost=pricesStart[kitChoice],missing=cost-data.coins
 Array.from($('rack').children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===kitChoice)))
 $('kitName').textContent=items[kitChoice]||'Sem item'
 $('kitHelp').textContent=hints[kitChoice]
 $('kitGo').disabled=missing>0
 $('kitGo').textContent=missing>0?'Saldo insuficiente':cost?'Comprar e correr • '+cost:'Correr grátis'
 $('kitNote').textContent=missing>0?'Faltam '+missing+' fichas. Escolha outro item.':cost?'Vale por uma prova. Saldo após a compra de '+(data.coins-cost)+' fichas.':'Use ← → para escolher e Enter para correr.'
 fx('click')
}
function kitStart(){
 if(status!=='kit'||$('kitGo').disabled)return
 if(!rules.items)return
 if(!payForStart(data,kitChoice,raw=>localStorage.setItem(profileKey,raw))){
  $('kitNote').textContent='Compra não salva. Seu saldo foi mantido.'
  return
 }
 $('kit').hidden=true
 free(false,false,kitChoice)
}
function kitBack(){
 $('kit').hidden=true;browse()
}
$('kitOpen').onclick=openKit
$('kitGo').onclick=kitStart
$('kitBack').onclick=kitBack
function viewLabel(){
 $('cameraMode').textContent=closeView?'Usar câmera ampla':'Usar câmera próxima'
}
function changeView(){
 closeView=!closeView
 if(race)race.closeView=closeView
 try{localStorage.setItem('ferasView',closeView?'close':'wide')}catch{}
 viewLabel()
 if(status==='run')message(closeView?'Câmera próxima':'Câmera ampla',.8)
}
$('cameraMode').onclick=changeView
function enterCup(){
 if(mirror||!canRace())return
 initialItem=0;solo=false
 cup=currentSave()||{mount:selected,results:[]}
 selected=cup.mount;index=cupOffset()+cup.results.length
 start()
}
function free(train=false,trial=false,item=0,official=false){
 lesson=-1;activeRules=official?freeRules():rules
 duel=null
 if(status==='buy')return
 initialItem=train||trial?0:item
 solo=trial
 cup=null
 if(train){index=0;mirror=false}
 start(train)
}
function again(){
 if(status==='result'&&cup){
  if(currentSave())enterCup()
  else browse()
 }else{
  if(status==='result')initialItem=0
  start(practice)
 }
}
$('free').onclick=()=>free()
$('trial').onclick=()=>free(false,true)
$('championship').onclick=enterCup
$('returnStable').onclick=stable
$('change').onclick=browse
function start(train=false){
 if(!train)lesson=-1
 photo=null
 if(!train&&!owns(data,selected))return stable()
 launch=false;gasLast=false
 $('tour').hidden=true
 const course=circuits[index]
 const shape=world.setCourse(course,mirror)
 mini=(...a)=>mirrorMini(shape.mini(...a),mirror)
 branch=Array.from({length:31},(_,i)=>mini(gate+i*5,4,1))
 route=Array.from({length:225},(_,i)=>mini(i*4))
 practice=train
 reset();modal();world.clean();world.resetSamples()
 let ghost=null
 if(solo)try{ghost=readGhost(localStorage.getItem(ghostKey(course,mirror)))}catch{}
 $('hud').classList.toggle('trial',solo)
 race=new Race(shape.curve,emit,selected,train,course,solo,ghost,duel,cup?1:level,cup?null:activeRules);clock=0;count=train?1:3;elapsed=0;last=performance.now()
 race.p.item=race.rules.items?initialItem:0
 if(lesson>=0)beginLesson(race,lesson,++attempts[lesson])
 $('hud').classList.toggle('coached',!!race.coach)
 $('hud').classList.toggle('defense',lesson===2)
 $('hud').classList.toggle('noItems',!race.rules.items)
 $('hud').classList.remove('jumpNow')
 $('lapLabel').textContent=race.coach?'AULA':'VOLTA'
 $('pausedLessons').hidden=!race.coach
 ears=[listener(race.p),race.p2&&listener(race.p2)]
 race.closeView=closeView;race.look=outfit(selected);viewLabel()
 nameGrid(race,data.pilot)
 $('pauseGoals').hidden=!!(train||solo||duel||race.rules.custom)
 $('resultGoals').hidden=true
 $('hud').classList.toggle('split',!!duel);$('duoHud').hidden=!duel
 document.body.classList.toggle('dueling',!!duel)
 $('padNotice').hidden=true
 if(duel){
  controls.poll(getPads())
  race.look[4]=duel.pilots[0];race.look2=outfit(duel.mount);race.look2[4]=duel.pilots[1]
  for(const r of [race.p,race.p2]){
   $('side'+r.id).innerHTML='<div class="duoTag"><div class="duoFace">'+portrait(r.breed)+'</div><div><strong>J'+(r.id+1)+' • '+breeds[r.breed].name+'</strong><div class="duoRank"></div></div></div><div class="duoMessage"></div><div class="duoSpeed"><b></b><div class="duoEnergy"><i></i></div><span></span></div>'
  }
 }
 $('faceArt').innerHTML=portrait(selected)
 $('faceArt').setAttribute('aria-label',breeds[selected].name)
 lastItem=-1
 $('stable').hidden=true;$('home').hidden=true;$('hud').hidden=$('pause').hidden=false;status='run'
 $('hud').classList.toggle('training',train)
 message('',0);fx('tick');world.draw(race,clock,count,0);hud()
}
$('leave').onclick=menu
$('prev').onclick=()=>choose(-1)
$('next').onclick=()=>choose(1)
$('raceNow').onclick=selectMount
$('afterTrain').onclick=()=>owns(data,selected)?free():stable()
$('learn').onclick=()=>free(true)
function pause(){
 if(status==='run'){
  if(!$('pauseGoals').hidden)$('pauseGoals').innerHTML=goalList(race.course.id,race.p,data.missions[race.course.id])
  $('frameReport').textContent=world.performanceReport()
  status='paused';reset();$('padNotice').hidden=true;modal('paused')}
 else if(status==='paused'){reset();status='run';modal();last=performance.now()}
}
function podium(el,rows){
 el.hidden=false;el.classList.toggle('celebrate',!settings.reduced)
 el.innerHTML=[1,0,2].filter(i=>rows[i]).map(i=>{
  const r=rows[i]
  return '<div class="pod'+i+'"><div class="podFace">'+portrait(r.breed)+'</div><b>'+r.name+'</b><span>'+(i+1)+'º</span></div>'
 }).join('')
}
let photo=null,photoStart=0,photoFrame=0
function gapText(){
 if(photo.solo){
  const clean=race.laps.filter((_,i)=>race.trial.clean[i])
  return clean.length?'Melhor volta limpa  '+fmt(Math.min(...clean)):'Sem volta limpa'
 }
 if(photo.gap===null)return race.course.name
 if(photo.gap<.01)return 'Diferença inferior a 0,01 s'
 const label=photo.duel?'de vantagem no duelo':photo.rank===1?'à frente do 2º':'atrás do líder'
 return photo.gap.toFixed(2).replace('.',',')+' s '+label
}
function showPhoto(){
 if(!photo||settings.reduced||status!=='result')return
 status='photo';modal();world.clean();reset()
 photoStart=photoFrame=performance.now()
 const p=photo.pose.p
 $('finishStage').hidden=false
 $('finishTag').textContent=race.course.name+(mirror?' • Espelhado':'')
 $('finishRank').textContent=photo.duel?photo.who+' venceu!':photo.solo?race.trial.changed?'Nova melhor volta!':'Fim de prova':photo.rank===1?'Vitória!':photo.rank+'º lugar'
 $('finishRider').textContent=photo.who+' • '+breeds[p.breed].name
 $('finishTime').textContent=fmt(p.done)
 $('finishGap').textContent=gapText()
 photoTime(photo.pose,0)
 world.draw(photo.pose,clock,0,0)
 if(!muted&&volume)audioBus?.finish(photo.duel||photo.solo&&race.trial.changed||!photo.solo&&photo.rank<=3)
}
function endPhoto(){
 if(status!=='photo')return
 status='result';$('finishStage').hidden=true
 const panel=duel?'duelResult':'result'
 modal(panel);$(panel).scrollTop=0
}
$('skipPhoto').onclick=endPhoto
$('reviewPhoto').onclick=$('duelPhoto').onclick=showPhoto
function finish(){
 if(status!=='run')return
 // Classificação, XP e fichas são gravados uma única vez antes do retrato.
 settleResult()
 $('hud').hidden=true;$('pause').hidden=true
 photo=arrival(race)
 $('reviewPhoto').hidden=$('duelPhoto').hidden=!photo||settings.reduced
 if(photo&&!settings.reduced)showPhoto()
 else fx('lap')
}
function settleResult(){
 status='result';reset()
 if(duel){
  race.settle()
  const winner=duelStatus(race).winner
  $('duelWinner').textContent=winner.name+' venceu o duelo!'
  $('duelTimes').innerHTML=[race.p,race.p2].sort((a,b)=>a.rank-b.rank).map(r=>'<div>'+r.rank+'º • '+r.name+' com '+breeds[r.breed].name+' <b>'+fmt(r.done)+'</b></div>').join('')
  podium($('duelPodium'),race.order.filter(r=>r.done).slice(0,3))
  modal('duelResult');return
 }
 $('racePodium').hidden=true
 if(practice){
 if(race.coach)return lessonResult()
 $('nextLesson').hidden=$('listLessons').hidden=true;$('afterTrain').hidden=false;$('repeatLesson').classList.add('primary')
 $('afterTrain').textContent=owns(data,selected)?'Ir para a corrida':'Voltar à estrebaria'
 const ok=race.p.shortcuts>0
 const unlock=ok&&!owns(data,7)
 if(ok){data.trained=true;try{localStorage.setItem(profileKey,JSON.stringify({...data,version:1}))}catch{}}
 $('afterTrain').textContent=owns(data,selected)?'Ir para a corrida':'Voltar à estrebaria'
 $('rating').textContent=ok?'Salto perfeito!':'Tente de novo'
 $('advice').textContent=ok?'Você surfou o estouro e cruzou os toldos em '+fmt(race.p.done)+'.'+(unlock?' Biruta liberada!':''):race.p.routeHint+'. Fique à direita e salte quando a barra entrar no verde.'
 modal('learned');return
 }
 const c=circuits[index],p=race.p,now=p.done
 if(solo){
  const {best,changed,clean}=race.trial
  let saved=true
  if(changed)try{localStorage.setItem(ghostKey(c,mirror),JSON.stringify(best))}catch{saved=false}
  $('league').hidden=true
  $('place').textContent=changed?'Nova volta recorde!':'Contra-relógio'
  $('total').textContent=c.name+(mirror?' • Espelhado':'')+' • '+fmt(p.done)
  $('splits').innerHTML=race.laps.map((t,i)=>'<span>Volta '+(i+1)+(clean[i]?' • Limpa':' • Inválida')+'</span><b class="'+(clean[i]?'fastest':'')+'">'+fmt(t)+'</b>').join('')
  $('summary').textContent=best?'Melhor volta limpa • '+fmt(best.time):'Nenhuma volta limpa'
  $('prize').textContent=!saved?'Não foi possível salvar o fantasma.':changed?'Fantasma salvo neste navegador.':''
  $('feedback').textContent=best?'A marca azul acompanha a sua melhor volta.':'Evite impactos, quedas e bordas para gravar seu fantasma.'
  $('advance').textContent='Tentar de novo';$('change').hidden=false
  modal('result');$('result').scrollTop=0;return
 }
 race.settle()
 podium($('racePodium'),race.order.slice(0,3))
 const before=data.coins
 const result=award(data,race,index,cup,mirror)
 let saved=true
 try{localStorage.setItem(profileKey,JSON.stringify({...data,version:1}))}catch{saved=false}
 const feats=[0,3,5].includes(index)?p.shortcuts+'/'+race.rules.laps:p.cleared+'/'+(3*race.rules.laps)
 $('summary').textContent=c.name+' • '+c.feature+' '+feats+' • '+p.surfs+' ondas'
 $('place').textContent=p.rank===1?'Vitória!':p.rank+'º lugar'
 $('total').textContent=fmt(now)+(race.rules.custom?' • '+lapText(race.rules.laps)+' • Personalizada':result.record?'   •   Novo recorde!':'   •   Recorde '+fmt(recordBook(data,mirror)[index]))
 const fastest=Math.min(...race.laps)
 $('splits').innerHTML=race.laps.map((l,i)=>'<span>Volta '+(i+1)+(l===fastest?' • Melhor':'')+'</span><b class="'+(l===fastest?'fastest':'')+'">'+fmt(l)+'</b>').join('')
 $('prize').textContent='+'+result.reward+' fichas'+(p.cleanLaps?' • Volta limpa!':'')+(result.unlock?'\n'+breeds[cups[Math.floor(index/3)].mount].name+' liberada!':'')+(result.mirrorUnlock?'\nCampeão das quatro copas! Pistas espelhadas liberadas.':'')+(result.nextUnlock?'\n'+result.nextUnlock+' liberada!':'')+(!owns(data,5)&&before<prices[5]&&data.coins>=prices[5]?'\nVocê já pode comprar Quica!':'')+(saved?'':'\nSem espaço para salvar. Progresso só nesta sessão.')
 if(result.missions){
  const {before,bonus}=result.missions
  $('resultGoals').hidden=false
  $('resultGoals').innerHTML=goalList(c.id,p,before)+(bonus?'<strong>Missões • +'+bonus+' fichas já incluídas</strong>':'')
 }
 if(result.mastery){
  const {gain,unlocked}=result.mastery
  $('prize').textContent+='\n'+breeds[selected].name+'  +'+gain+' XP'+(unlocked?' • Coroa de '+unlocked+' liberada!':'')
 }
 $('league').hidden=!cup
 if(cup){
  $('leagueTitle').textContent=(cups[Math.floor(index/3)].name+' • ')+(result.final?result.place+'º lugar final':'Prova '+(index%3+1)+'/3')
  $('table').innerHTML=result.rows.map((r,i)=>'<div class="'+(r.id?'':'me')+'"><span>'+(i+1)+'º '+race.racers[r.id].name+'</span><b>'+r.total+' pts</b></div>').join('')
 }
 $('feedback').textContent=race.rules.custom?'Recordes e missões exigem 3 voltas com itens.':p.cleanLaps===3?'Três voltas limpas!':
  ([0,3,5].includes(index)?!p.shortcuts:p.cleared<3)?mirrorText(c.tip,mirror):p.cleanLaps?'Solte a derrapagem após as faíscas para recuperar fôlego.':'Evite as caixas e as bordas por uma volta para ganhar 5 fichas.'
 $('advance').textContent=!cup?'Correr de novo':result.final?'Voltar às pistas':'Próxima prova'
 $('change').hidden=!!result.final
 modal('result');$('result').scrollTop=0
}
function getPads(){try{return Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{return []}}
function showPads(){
 const n=getPads().length
 const label=n>1?'Controle 1 em J1 • Controle 2 em J2':n?'Teclado em J1 • Controle em J2':'Use o teclado ou pressione um botão no controle para conectar.'
 if(label!==padLabel){$('padState').textContent=label;padLabel=label}
}
function setup(){
 const previous=duel
 duel=null;status='duelSetup';reset();controls=new Controls()
 $('hud').hidden=$('pause').hidden=true;document.body.classList.remove('dueling')
 $('home').hidden=false
 const options=stableOrder.filter(i=>owns(data,i)).map(i=>'<option value="'+i+'">'+breeds[i].name+' · '+breeds[i].kind+'</option>').join('')
 for(let i=0;i<2;i++){
  const pilot=$('pilot'+i)
  pilot.innerHTML=pilots.map(([name],j)=>'<option value="'+j+'">'+name+'</option>').join('')
  pilot.value=String(previous?.pilots?.[i]??((data.pilot+i)%4))
  const picker=$('rider'+i);picker.innerHTML=options
  picker.value=String(i?(previous?.mount??1):owns(data,selected)?selected:0)
  picker.onchange=()=>{$('portrait'+i).innerHTML=portrait(Number(picker.value))};picker.onchange()
 }
 $('duelCourse').innerHTML=circuits.map((c,i)=>'<option value="'+i+'">'+c.name+'</option>').join('')
 $('duelCourse').value=String(index)
 $('duelBots').innerHTML=Array.from({length:7},(_,i)=>'<option value="'+i+'">'+(i===0?'Só a dupla':i===1?'1 bot':i+' bots')+'</option>').join('')
 $('duelBots').value=String(previous?.bots??6)
 showPads();modal('duelSetup');$('duelGo').focus()
}
function launchDuel(){
 if(status!=='duelSetup')return
 selected=Number($('rider0').value);index=Number($('duelCourse').value)
 duel={pilots:[0,1].map(i=>Number($('pilot'+i).value)),mount:Number($('rider1').value),bots:Number($('duelBots').value)}
 if(!owns(data,selected)||!owns(data,duel.mount)){duel=null;return}
 solo=mirror=false;cup=null;initialItem=0;status='loading';initAudio();$('duelGo').blur()
 $('duelGo').textContent='Preparando…'
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try{
   if(!world)world=createWorld($('world'))
   world.configure(settings);start()
  }catch(e){console.error(e);status='failed';modal('failed')}
  $('duelGo').textContent='Largar'
 }))
}
$('duelGo').onclick=launchDuel;$('duelOpen').onclick=$('duelChange').onclick=setup
function totalStars(){return Object.values(data.missions).reduce((n,v)=>n+stars(v),0)}
function goalList(id,p,mask){
 return progress(id,p||{}).map(({label,reached,count},j)=>{
  const done=mask&(1<<j),icon=done||reached?'★':'☆'
  return '<div class="'+(done?'paid':reached?'achieved':'')+'"><b>'+icon+'</b><span>'+label+'</span><small>'+(done?'Feita':reached?'Nova':p?count:'')+'</small></div>'
 }).join('')
}
function missionPanel(ci){
 status='missions'
 $('starTotal').textContent='★ '+totalStars()+' / 36'
 $('missionTabs').innerHTML=cups.map((c,i)=>'<button aria-pressed="'+(ci===i)+'">'+c.name.slice(5)+'</button>').join('')
 Array.from($('missionTabs').children).forEach((b,i)=>b.onclick=()=>missionPanel(i))
 $('missionCards').innerHTML=circuits.slice(ci*3,ci*3+3).map((c,j)=>{
  const n=ci*3+j,line='M'+maps[n].join(' L')+' Z'
  return '<article style="--track:'+c.color+'"><div class="missionArt"><svg viewBox="0 0 330 245" aria-hidden="true"><path stroke="#091b31" stroke-width="35" d="'+line+'"/><path stroke="currentColor" stroke-width="16" d="'+line+'"/></svg><span>'+stars(data.missions[c.id])+'/3 ★</span></div><h3>'+c.name+'</h3><div class="goalList">'+goalList(c.id,null,data.missions[c.id])+'</div><button class="primary" aria-label="Correr em '+c.name+'">Correr</button></article>'
 }).join('')
 Array.from($('missionCards').querySelectorAll('button')).forEach((b,j)=>b.onclick=()=>{
  index=ci*3+j;mirror=false
  if(!owns(data,selected))selected=0
  stable('mission')
 })
 modal('missionPanel')
}
$('homeMissions').onclick=()=>missionPanel(Math.floor(index/3))
$('homePilots').onclick=()=>{if(!owns(data,selected))selected=0;wardCat=4;stable('style')}
$('homeMastery').onclick=()=>{
 status='mastery'
 $('masterGrid').innerHTML=breeds.map((b,i)=>{
  const {xp}=data.mastery[i],open=owns(data,i),n=tier(xp)
  return '<button '+(open?'':'disabled')+'><span>'+portrait(i)+'</span><strong>'+b.name+'</strong><small>'+(open?(n?crowns[n-1][0]+' · ':'')+xp+' XP':'Bloqueada')+'</small><i style="--xp:'+Math.min(100,xp*5)+'%"></i></button>'
 }).join('')
 Array.from($('masterGrid').children).forEach((btn,i)=>btn.onclick=()=>{
  if(owns(data,i)){selected=i;wardCat=3;stable('style')}
 })
 modal('masterPanel')
}
const tabs=[...categories,'coroa','piloto']
function outfit(m){return [...data.costumes.equipped[m],data.mastery[m].crown,data.pilot]}
function cycleWard(dir){
 if(wardCat===4){wardChoice=(wardChoice+dir+4)%4;wardRender();return}
 const length=(wardCat===3?crowns:collection).length+1
 wardChoice=(wardChoice+1+dir+length)%length-1;wardRender()
}
function wardRender(){
 const royal=wardCat===3,xp=data.mastery[selected].xp
 const ownsColor=i=>i<0||(royal?i<tier(xp):data.costumes.owned[wardCat].includes(i))
 const equipped=outfit(selected)[wardCat]
 $('wardTabs').innerHTML=tabs.map((c,i)=>'<button aria-pressed="'+(i===wardCat)+'">'+c+'</button>').join('')
 Array.from($('wardTabs').children).forEach((btn,i)=>btn.onclick=()=>{wardCat=i;wardChoice=outfit(selected)[i];wardRender()})
 $('wardColors').classList.toggle('pilots',wardCat===4)
 if(wardCat===4){
  $('wardColors').classList.remove('royal')
  $('wardColors').innerHTML=pilots.map(([name,c],i)=>'<button aria-pressed="'+(i===wardChoice)+'" style="--sw:#'+c.toString(16).padStart(6,'0')+'"><i></i><strong>'+name+'</strong></button>').join('')
  Array.from($('wardColors').children).forEach((b,i)=>b.onclick=()=>{wardChoice=i;wardRender()})
  preview=outfit(selected);preview[4]=wardChoice
  $('wardInfo').textContent=pilots[wardChoice][2]+' • Todas as feras'
  $('wardBuy').disabled=equipped===wardChoice
  $('wardBuy').textContent=equipped===wardChoice?'Selecionado':'Escolher '+pilots[wardChoice][0]
  stableFrame=0;return
 }
 const swatches=[['Original',0xc9a97e],...(royal?crowns:collection)]
 $('wardColors').classList.toggle('royal',royal)
 $('wardColors').innerHTML=swatches.map(([n,c,min],i)=>'<button title="'+n+'" aria-label="'+n+(!ownsColor(i-1)?' (bloqueado)':'')+'" aria-pressed="'+(wardChoice===i-1)+'" style="--sw:#'+c.toString(16).padStart(6,'0')+'"><i></i><small>'+n+(royal&&min?' · '+min+' XP':'')+'</small></button>').join('')
 Array.from($('wardColors').children).forEach((btn,i)=>btn.onclick=()=>{wardChoice=i-1;wardRender()})
 preview=outfit(selected);preview[wardCat]=wardChoice
 const price=royal||ownsColor(wardChoice)?0:costs[wardCat]
 const locked=royal&&!ownsColor(wardChoice),same=equipped===wardChoice
 const label=swatches[wardChoice+1][0]
 $('wardInfo').textContent=label+' • '+(same?'Equipado':locked?'Faltam '+(crowns[wardChoice][2]-xp)+' XP':price?price+' fichas':'Na coleção')+' • '+(royal?xp+' XP':data.coins+' fichas')
 $('wardBuy').disabled=locked||same||data.coins<price
 $('wardBuy').textContent=locked?'Ganhe XP nas corridas':same?'Equipado':price?'Comprar e equipar':'Equipar'
 $('purse').textContent=data.coins+' fichas';stableFrame=0
}
function openWardrobe(){if(!owns(data,selected))return;$('wardrobe').hidden=false;$('choose').classList.add('wardOpen');wardChoice=outfit(selected)[wardCat];wardRender()}
function closeWardrobe(){preview=null;$('wardrobe').hidden=true;$('choose').classList.remove('wardOpen');stableFrame=0}
$('customize').onclick=openWardrobe;$('wardBack').onclick=closeWardrobe
$('wardBuy').onclick=()=>{if(!owns(data,selected))return;const save=raw=>localStorage.setItem(profileKey,raw);const ok=wardCat===4?equipPilot(data,wardChoice,save):wardCat===3?equipCrown(data,selected,wardChoice,save):fit(data,selected,wardCat,wardChoice,save);wardRender();if(ok)fx('lap');else $('wardInfo').textContent='Não foi possível salvar. Saldo mantido.'}
function recordsPanel(){
 status='records';$('recordsSummary').textContent=cups.map(c=>data[c.place]?c.name+' '+data[c.place]+'º':c.name+' —').join(' • ')
 $('allRecords').innerHTML=circuits.map((c,i)=>'<div><span>'+c.name+'</span><b>'+(data.records[i]?fmt(data.records[i]):'—')+'</b><small>Espelhado '+(data.mirrorRecords[i]?fmt(data.mirrorRecords[i]):'—')+'</small></div>').join('')
 modal('recordsPanel')
}
function soundOptions(){
 $('soundLevel').value=Math.round(volume*100)
 $('levelText').textContent=Math.round(volume*100)+'%'
 $('listen').disabled=muted||!volume
 $('listen').textContent=breeds[selected].name+' • '+surfaces[audition]
}
$('listen').onclick=()=>{
 initAudio()
 if(!audioBus){$('settingsNotice').textContent='Áudio indisponível neste navegador.';return}
 audioBus.contact(selected,audition,'step')
 $('settingsNotice').textContent='Passada de '+breeds[selected].name+' • '+surfaces[audition]
 audition=(audition+1)%surfaces.length;soundOptions()
}
function applyTouch(){ $('touch').dataset.size=settings.touchSize;$('touch').dataset.side=settings.touchSide;$('touchGas').hidden=settings.autoGas }
function showSettings(){$('freeLaps').value=String(rules.laps);$('freeItems').checked=rules.items;status='settings';audition=0;soundOptions();$('level').value=String(level);$('quality').value=settings.quality;$('climate').value=settings.climate;$('effects').checked=settings.reduced;$('autoGas').checked=settings.autoGas;$('touchSize').value=settings.touchSize;$('touchSide').value=settings.touchSide;$('settingsSound').checked=!muted;$('settingsCamera').checked=!closeView;$('settingsNotice').textContent='O clima só muda o visual. Efeitos reduzidos desativam as partículas.';modal('settingsPanel')}
function saveSettings(){
 rules=freeRules({laps:Number($('freeLaps').value),items:$('freeItems').checked})
 volume=volumeOf(Number($('soundLevel').value)/100)
 level=difficulty(Number($('level').value))
 settings=preferences({quality:$('quality').value,reduced:$('effects').checked,autoGas:$('autoGas').checked,touchSize:$('touchSize').value,touchSide:$('touchSide').value});settings.climate=climateMode($('climate').value);muted=!$('settingsSound').checked;closeView=!$('settingsCamera').checked;drawSound();audioBus?.level(muted?0:volume);soundOptions();world?.configure(settings);applyTouch()
 try{localStorage.setItem('ferasOptions',JSON.stringify({...settings,...rules,level,volume}));localStorage.setItem('ferasSound',muted?'off':'on');localStorage.setItem('ferasView',closeView?'close':'wide');$('settingsNotice').textContent='Opções salvas.'}catch{$('settingsNotice').textContent='Opções aplicadas nesta sessão.'}
}
$('soundLevel').oninput=()=>{
 volume=volumeOf(Number($('soundLevel').value)/100);audioBus?.level(muted?0:volume);soundOptions()
}
for(const id of ['freeItems','freeLaps','soundLevel','level','quality','climate','effects','autoGas','touchSize','touchSide','settingsSound','settingsCamera'])$(id).onchange=saveSettings
$('exportSave').onclick=()=>{
 try{const url=URL.createObjectURL(new Blob([exportBackup(data)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='disparada-das-feras-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('settingsNotice').textContent='Backup preparado para download.'}catch{$('settingsNotice').textContent='Não foi possível baixar o backup.'}
}
$('importSave').onclick=()=>$('backupFile').click()
$('backupFile').onchange=async()=>{
 const input=$('backupFile'),file=input.files?.[0];if(!file)return
 try{
  if(file.size>1024*1024)throw Error('Arquivo muito grande.')
  const restored=importBackup(await file.text())
  if(!window.confirm('Restaurar este backup? O progresso atual será substituído.'))return
  localStorage.setItem(profileKey,JSON.stringify({...restored,version:1}))
  data=restored;if(!owns(data,selected))selected=0
  $('settingsNotice').textContent='Progresso restaurado com sucesso.'
 }catch(e){$('settingsNotice').textContent='Não foi possível restaurar: '+(e?.message||'armazenamento indisponível.')}
 finally{input.value=''}
}
$('homeRecords').onclick=recordsPanel;$('homeSettings').onclick=showSettings
for(const [id,mode] of [['homeCup','cup'],['homeFree','free'],['homeTrial','trial'],['homeStable','stable'],['homeStyle','style']])$(id).onclick=()=>stable(mode)
$('start').onclick=()=>stable('play');$('how').onclick=()=>{status='guide';modal('guide')};$('back').onclick=menu
$('pause').onclick=$('resume').onclick=pause
for(let e of document.querySelectorAll('.again'))e.onclick=again
for(let e of document.querySelectorAll('.menu'))e.onclick=menu
$('audio').onclick=()=>{muted=!muted;initAudio();fx('click');drawSound();$('settingsSound').checked=!muted;if(status==='settings')soundOptions();try{localStorage.setItem('ferasSound',muted?'off':'on')}catch{}}
if(!document.fullscreenEnabled)$('expand').hidden=true
$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
const mapKeys={KeyA:'left',KeyD:'right',KeyW:'gas',KeyS:'brake',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'gas',ArrowDown:'brake',Space:'jump',KeyQ:'boost',KeyE:'item',ShiftLeft:'drift',ShiftRight:'drift'}
let lesson=-1,focusLesson=0,attempts=[0,0,0,0]
function highlightLesson(i){
 focusLesson=(i+4)%4
 for(let n=0;n<4;n++)$('lesson'+n).classList.toggle('chosen',focusLesson===n)
}
function schoolMenu(){
 status='school';intent='school';reset()
 $('hud').hidden=$('pause').hidden=$('stable').hidden=true
 $('gradFace').innerHTML=portrait(7)
 $('schoolCount').textContent=marks(data.school)+' / 4'
 $('schoolReward').textContent=owns(data,7)?'Biruta já está na sua estrebaria.':'Conclua as quatro aulas e libere Biruta.'
 $('changeMount').textContent='Trocar fera • '+breeds[selected].name
 lessons.forEach((d,i)=>{
  const b=$('lesson'+i),done=!!(data.school&(1<<i))
  b.classList.toggle('passed',done)
  b.innerHTML='<b>'+(done?'✓':'0'+(i+1))+'</b><span>'+d.title+'<small>'+d.goal+'</small></span><i>›</i>'
  b.setAttribute('aria-label',d.title+(done?' • Concluída':''))
  b.onclick=()=>runLesson(i)
 })
 highlightLesson(Math.max(0,nextLesson(data.school)))
 modal('school');$('school').scrollTop=0
}
function runLesson(i){
 if(!lessons[i])return
 intent='school';practice=true;duel=cup=null;solo=mirror=false;initialItem=0
 index=lessons[i].track;lesson=i;start(true)
}
function lessonResult(){
 const {id,ok,reason}=race.coach
 let note=ok?['Você recuperou 15 de fôlego.','Você passou por cima da caixa.','A casca absorveu o impacto.','O estouro levou você aos toldos!'][id]:reason
 if(ok){
  const owned=owns(data,7)
  data.school|=1<<id
  if(data.school===15){
   data.trained=true
   note+=owned?' Escola concluída!':' Escola concluída! Biruta liberada!'
  }
  try{localStorage.setItem(profileKey,JSON.stringify({...data,version:1}))}catch{note+=' Progresso válido só nesta sessão.'}
 }
 const next=nextLesson(data.school,id)
 $('rating').textContent=ok?'Aula concluída!':'Tente de novo'
 $('advice').textContent=note+' • '+marks(data.school)+'/4 aulas'
 $('nextLesson').hidden=!ok||next<0
 $('nextLesson').onclick=()=>runLesson(next)
 $('repeatLesson').classList.toggle('primary',$('nextLesson').hidden)
 $('listLessons').hidden=false;$('afterTrain').hidden=true
 modal('learned')
}
$('listLessons').onclick=$('pausedLessons').onclick=schoolMenu
$('changeMount').onclick=()=>stable('train')
$('homeTrain').onclick=()=>{if(!owns(data,selected))selected=0;stable('school')}
function lessonHud(){
 const c=race.coach
 const [text,fill,go]=count>0?['Prepare-se • Aceleração automática',0,false]:cueFor(race,pad.jump!==undefined?'pad':matchMedia('(pointer:coarse)').matches?'touch':'keyboard')
 $('lap').textContent=(c.id+1)+'/4'
 $('raceName').textContent=lessons[c.id].title
 $('cue').textContent=count>0?'1':''
 $('approach').hidden=false;$('approach').classList.toggle('active',go)
 $('where').textContent=text;$('remaining').style.width=100*fill+'%'
 $('hud').classList.toggle('jumpNow',(c.id===1||c.id===3)&&go&&!c.ok)
}
function setKey(k,v){if(v&&!held[k])push[k]=true;held[k]=v}
window.addEventListener('keydown',e=>{
 if(status==='photo'){
  if(['Escape','Enter','Space','KeyP'].includes(e.code)){e.preventDefault();if(!e.repeat)endPhoto()}
  return
 }
 if(status==='run'&&duel&&controls.key(e.code,true)){e.preventDefault();return}
 if(status==='visit'){
  if(e.code==='Escape'){menu();return}
  if(e.target===$('visitRange'))return
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();if(!e.repeat)enterVisit(visitIndex+(e.code==='ArrowLeft'?-1:1))}
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)visitToggle(!visitPlaying)}
  return
 }
 if(e.repeat)return
 if(status==='school'){
  if(e.code==='Escape')menu()
  if(e.code==='ArrowUp'||e.code==='ArrowDown'){e.preventDefault();highlightLesson(focusLesson+(e.code==='ArrowDown'?1:-1));$('lesson'+focusLesson).focus()}
  if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();runLesson(focusLesson)}
  return
 }
 if(status==='duelSetup'){if(e.code==='Escape')menu();return}
 if(status==='buy'){
  if(e.code==='Escape')closeDeal()
  if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();confirmDeal()}
  return
 }
 if(status==='kit'){
  if(e.code==='Escape')kitBack()
  if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();pickItem(kitChoice+(e.code==='ArrowRight'?1:-1))}
  if(e.code==='Enter'&&(document.activeElement.tagName!=='BUTTON'||$('rack').contains(document.activeElement))){e.preventDefault();kitStart()}
  return
 }
 if(status==='run'&&e.code==='KeyV'){changeView();return}
 if(status==='tour'){
  if(e.code==='KeyI')openKit()
  if(e.code==='Escape')stable()
  if(e.code==='KeyC')enterCup()
  if(e.code==='KeyM'&&mirrorAvailable(data)){mirror=!mirror;browse()}
  if(e.code==='KeyT')free(false,true)
  if(e.code==='ArrowUp'||e.code==='ArrowDown')changeCup(((cupOffset()/3+(e.code==='ArrowDown'?1:cups.length-1))%cups.length)*3)
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();pickTrack(index+(e.code==='ArrowLeft'?-1:1))}
  if(e.code==='Enter'&&(document.activeElement.tagName!=='BUTTON'||$('courses').contains(document.activeElement))){e.preventDefault();free()}
  return
 }
 if(status==='stable'){
 if(!$('wardrobe').hidden){
  if(e.code==='Escape')closeWardrobe()
  if(['ArrowLeft','ArrowRight'].includes(e.code)&&document.activeElement.tagName!=='BUTTON'){cycleWard(e.code==='ArrowRight'?1:-1)}
  return
 }
 if(e.code==='ArrowLeft'||e.code==='KeyA')choose(-1)
 if(e.code==='ArrowRight'||e.code==='KeyD')choose(1)
 if(e.code==='Escape'){if(!$('wardrobe').hidden)closeWardrobe();else menu()}
 if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON')selectMount()
 return
 }
 if(e.code==='Escape'||e.code==='KeyP'){if(['guide','records','settings','mastery','missions'].includes(status))menu();else pause();return}
 if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'){accept();return}
 if(!mapKeys[e.code]||status!=='run')return
 e.preventDefault();setKey(mapKeys[e.code],true)
})
window.addEventListener('keyup',e=>{if(duel)controls.key(e.code,false);if(mapKeys[e.code])setKey(mapKeys[e.code],false)})
window.addEventListener('blur',()=>{if(status==='run')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&status==='run')pause()})
function accept(){
 if(status==='home')stable()
 else if(status==='result')again()
 else if(status==='stable')selectMount()
 else if(status==='buy')confirmDeal()
 else if(status==='tour')free()
 else if(['guide','records','settings','mastery','missions'].includes(status))menu()
 else if(status==='paused')pause()
}
function pollPad(){
 if(status==='duelSetup'){showPads();return}
 if(duel&&(status==='run'||status==='paused')){
  const event=controls.poll(getPads())
  if(event.lost){
   if(status==='run')pause()
   $('padNotice').hidden=false;$('padNotice').textContent='Controle desconectado. Reconecte ou use o teclado.'
  }else if(event.pause)pause()
  return
 }
 let p
 try{p=Array.from(navigator.getGamepads?.()||[]).find(Boolean)}catch{}
 if(!p){pad={};old={};return}
 let down=i=>!!p.buttons[i]?.pressed
 pad={trial:down(3),jump:down(0),boost:down(1),item:down(2),drift:down(5),brake:down(6),gas:down(7),pause:down(9),steer:down(14)?-1:down(15)?1:Math.abs(p.axes[0])>.15?p.axes[0]:0}
 let next=pad
 if(status==='photo'){
  if(pad.jump&&!old.jump||pad.pause&&!old.pause||pad.boost&&!old.boost)endPhoto()
  old=next;return
 }
 if(status==='visit'){
  if(Math.abs(pad.steer)>.55&&!(Math.abs(old.steer)>.55))enterVisit(visitIndex+Math.sign(pad.steer))
  else if(pad.boost&&!old.boost)menu()
  else if(pad.jump&&!old.jump)visitStart()
  else if(pad.pause&&!old.pause)visitToggle(!visitPlaying)
  old=next;return
 }
 if(status==='buy'){
  if(pad.boost&&!old.boost)closeDeal()
  else if(pad.jump&&!old.jump)confirmDeal()
  old=next;return
 }
 if(status==='kit'){
  if(Math.abs(pad.steer)>.55&&!(Math.abs(old.steer)>.55))pickItem(kitChoice+Math.sign(pad.steer))
  if(pad.boost&&!old.boost)kitBack()
  else if(pad.jump&&!old.jump)kitStart()
  old=next;return
 }
 if(status==='school'){
  const nav=down(12)?-1:down(13)?1:Math.sign(pad.steer)
  if(nav&&!old.nav)highlightLesson(focusLesson+nav)
  pad.nav=nav
  if(pad.boost&&!old.boost)menu()
  else if(pad.jump&&!old.jump)runLesson(focusLesson)
  old=next;return
 }
 if(status==='result'&&race?.coach){
  if(pad.boost&&!old.boost)schoolMenu()
  else if(pad.jump&&!old.jump){if($('nextLesson').hidden)again();else $('nextLesson').click()}
  old=next;return
 }
 if(status==='paused'&&pad.trial&&!old.trial)changeView()
 if(status==='tour'){
  if(pad.drift&&!old.drift){openKit();old=next;return}
  if(Math.abs(pad.steer)>.55&&!(Math.abs(old.steer)>.55))pickTrack(index+Math.sign(pad.steer))
  if(pad.boost&&!old.boost)stable()
  else if(pad.item&&!old.item)enterCup()
  else if(pad.trial&&!old.trial)free(false,true)
  else if(pad.jump&&!old.jump)free()
  old=next;return
 }
 if(status==='stable'&&!$('wardrobe').hidden){
 if(Math.abs(pad.steer)>.55&&!(Math.abs(old.steer)>.55)){cycleWard(Math.sign(pad.steer))}
 if(pad.item&&!old.item){wardCat=(wardCat+1)%tabs.length;wardChoice=outfit(selected)[wardCat];wardRender()}
 if(pad.boost&&!old.boost)closeWardrobe()
 else if(pad.jump&&!old.jump&&!$('wardBuy').disabled)$('wardBuy').click()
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
function duoHud(){
 $('duoClock').textContent=fmt(race.time)
 for(const r of [race.p,race.p2]){
  const side=$('side'+r.id)
  side.querySelector('.duoRank').textContent=r.rank+'º / '+race.racers.length+' • Volta '+Math.min(race.rules.laps,1+Math.floor(r.s/L))+'/'+race.rules.laps
  side.querySelector('.duoSpeed b').textContent=Math.round(r.v*3.6)+' km/h'
  side.querySelector('.duoEnergy i').style.width=r.energy+'%'
  side.querySelector('.duoSpeed span').textContent=items[r.item]||(r.armor?'Casca ativa':r.energy>=35?'Turbo pronto':'Carregando')
  let cue=''
  const barrier=approach(race,r)
  const d=mod(r.s),event=hotCrossings.findIndex(x=>x>d&&x-d<40)
  if(r.done)cue='Chegou em '+fmt(r.done)+' • Aguardando'
  else if(count>0)cue=count<=.35?'ACELERE!':Math.ceil(count)+' • '+circuits[index].name
  else if(race.time<.7)cue='VAI!'
  else if(r.recovery)cue='Voltando à pista'
  else if(r.slow)cue='Impacto!'
  else if(race.bombs.some(b=>b.path===r.path&&b.t<.3&&Math.hypot(r.s+b.t*r.v-b.s,r.x-b.x)<5))cue='Salte agora!'
  else if(r.path&&index>=6&&event>=0)cue=hazardMessage(circuits[index].id,hazard(circuits[index].id,event,race.time))
  else if(d>=gate-40&&d<gate)cue=r.x<split?'Atalho à direita →':gate-d<r.v*.22&&[0,1,5].includes(index)?'Salte agora!':circuits[index].feature
  else if(barrier)cue=promptFor(race,r,barrier)
  else if(r.boost)cue='Disparada!'
  else if(r.drift>.55)cue='Solte a curva • +15'
  else if(r.off)cue='Volte ao centro'
  side.querySelector('.duoMessage').textContent=cue
 }
}
function hud(){
 if(duel){duoHud();return drawMap()}
 const r=race.p
 $('pos').textContent=r.rank+'º';$('lap').textContent=practice?'Treino':Math.min(race.rules.laps,1+Math.floor(r.s/L))+'/'+race.rules.laps
 $('clock').textContent=fmt(race.time)
 const d=mod(r.s),right=r.x>=split
 const n=index===0||index>=3||!r.path?0:crossings.findIndex(s=>s>d)
 const left=crossings[n]-d,eta=left/Math.max(1,r.v*(index===2&&r.path&&d>=500?120/99:1))
 const prompt=$('approach')
 prompt.hidden=n<0||left<=0||left>47||!!r.recovery
 if(index>=6){
  const i=hotCrossings.findIndex(s=>s>d),h=i<0?null:hazard(circuits[index].id,i,race.time)
  prompt.hidden=!(d>=gate-47&&d<gate||r.path&&h&&h.d-d<55)
  if(!prompt.hidden){$('where').textContent=d<gate?(right?'Atalho • Observe os avisos':'Rota segura • Atalho à direita →'):hazardMessage(circuits[index].id,h);prompt.classList.toggle('active',d>=gate&&hazardPass(h,r));$('remaining').style.width=Math.max(0,Math.min(100,((d<gate?gate:h.d)-d)*100/55))+'%'}
 }else if(index===3&&r.path&&d>602){
  prompt.hidden=false
  const ok=Math.abs(r.x-3.65)<=1.5
  prompt.classList.toggle('active',ok)
  $('where').textContent=ok?'Saída alinhada!':r.x<3.65?'Direita →':'← Esquerda'
  $('remaining').style.width=Math.max(0,(640-d)*100/38)+'%'
 }else if(!prompt.hidden&&(index===3||index===4)){
  prompt.classList.toggle('active',right)
  $('where').textContent=right?(index===3?'Calha rápida • Reduza a direção':'Raízes • Desvie ou salte!'):
   index===3?'Rua segura • Calha à direita →':'Lama firme • Atalho à direita →'
  $('remaining').style.width=left*100/47+'%'
 }else if(!prompt.hidden){
  const dock=index===2,aligned=Math.abs(r.x-targets[n])<=tolerance,now=eta<=windowTime-.009
  prompt.classList.toggle('active',dock?aligned:now&&right)
  $('where').textContent=!right?['Ponte  •  Toldos à direita →','Frutas  •  Rampas à direita →','Cais  •  Balsas à direita →','','','Trilha  •  Coluna à direita →'][index]:
   dock?(aligned?'Balsa '+(n+1)+' • Alinhada!':eta<.35?'SALTE AGORA!':r.x<targets[n]?'Balsa  •  Direita →':'← Esquerda  •  Balsa'):
   now?'SALTE AGORA!':index===5?'Coluna • Salte no verde':index===1?'Rampa '+(n+1)+'/3  •  Salte no verde':left>24?'Toldos  •  Salte no verde':'Prepare o salto!'
  $('remaining').style.width=Math.min(100,eta*18/windowTime)+'%'
 }
 const barrier=approach(race,r)
 if(barrier){
  prompt.hidden=false;prompt.classList.toggle('active',r.boost>0||r.h>.35)
  $('where').textContent=promptFor(race,r,barrier)
  $('remaining').style.width=(barrier.s-d)*100/32+'%'
 }
 if(!prompt.hidden)$('where').textContent=mirrorText($('where').textContent,mirror)
 $('raceName').textContent=count>0?(!practice&&count<=.35?'ACELERE AGORA!':(cup?'Prova '+(index%3+1)+'/3 • ':'')+circuits[index].name+(mirror?' • Espelhado':'')):''
 if(count<=0&&!practice&&!solo&&r.drift>.55)$('raceName').textContent='Solte a curva • +15'
 if(solo&&count<=0)$('raceName').textContent=(r.clean?'Volta ':'Inválida ')+fmt(race.time-race.last)+(race.trial.best?'  •  Melhor '+fmt(race.trial.best.time):'')
 $('km').textContent=Math.round(r.v*3.6)
 const turboState=r.boost?'ATIVO':r.energy>=35?'PRONTO':Math.floor(r.energy)+'/35'
 if($('turboState').textContent!==turboState){
  $('turboState').textContent=turboState
  $('touch').dataset.turbo=r.boost?'active':r.energy>=35?'ready':'charging'
 }
 $('power').style.width=r.energy+'%';$('power').style.background=r.energy>=35?'#2be9cf':'#f7794a'
 const heldName=items[r.item]
 const symbol='#'+['fruit','fruit','shell','honey','vine','gust'][r.item]
 $('heldName').textContent=heldName+(r.armor?(heldName?' • ':'')+'Casca '+Math.ceil(r.armor)+' s':'')
 $('breathFill').style.height=r.energy+'%'
 $('pilotCard').classList.toggle('charged',r.energy>=35)
 $('pilotCard').classList.toggle('happy',!!(r.boost||r.jump))
 $('pilotCard').classList.toggle('hurt',!!(r.slow||r.recovery))
 if(lastItem!==r.item){$('itemArt').innerHTML=badge(r.item);lastItem=r.item}
 const mobileItem=document.querySelector('[data-key=item]')
 mobileItem.querySelector('use').setAttribute('href',symbol)
 mobileItem.setAttribute('aria-label',heldName||'Usar item')
 $('inventory').classList.toggle('ready',!!r.item);document.querySelector('[data-key=item]').classList.toggle('ready',!!r.item)
 $('cue').textContent=count>0?(practice?'1':''):race.time<.62?'VAI!':''
 if(count>0&&!practice)$('raceName').textContent=Math.ceil(count)+'  •  '+$('raceName').textContent
 if(race.coach)lessonHud()
 if(!practice)drawMap()
}
function drawMap(){
 ctx.clearRect(0,0,330,245);ctx.beginPath()
 for(let v of route)ctx.lineTo(...v)
 ctx.closePath();ctx.lineJoin='round';ctx.strokeStyle='#0a264fe0';ctx.lineWidth=24;ctx.stroke();ctx.strokeStyle='#4cbfff';ctx.lineWidth=17;ctx.stroke()
 ctx.strokeStyle='#ffffff';ctx.lineWidth=10;ctx.stroke()
 ctx.beginPath()
 for(let v of branch)ctx.lineTo(...v)
 ctx.strokeStyle=circuits[index].color;ctx.lineWidth=7;ctx.stroke()
 ctx.beginPath();ctx.arc(...route[0],7,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#10284c';ctx.stroke()
 const ghost=race.trial?.pose(race.time-race.last)
 if(ghost){ctx.beginPath();ctx.arc(...mini(ghost.s,ghost.x,ghost.path),11,0,7);ctx.fillStyle='#8cfaff';ctx.fill();ctx.strokeStyle='#14598a';ctx.stroke()}
 for(let i=race.racers.length-1;i>=0;i--){
 let q=race.racers[i],human=!i||duel&&i===1;ctx.beginPath();ctx.arc(...mini(q.s,q.x,q.path),human?15:8,0,7);ctx.fillStyle=colors[i];ctx.fill();ctx.strokeStyle=human?'white':'#14233d';ctx.lineWidth=human?5:3;ctx.stroke()
 }
}
function tick(){
 if(!count&&race.coach&&waitForJump(race,push.jump))return
 clock+=step
 if(duel){
  const keys=[race.p,race.p2].map((r,i)=>controls.read(i,r,step,count,settings.autoGas))
  if(count>0){
   const n=Math.ceil(count);count=Math.max(0,count-step)
   if(Math.ceil(count)<n)fx(count?'tick':'go')
   if(!count)keys.forEach((k,i)=>{if(k.launch)race.boost(race.racers[i],.7)})
  }else{
   race.tick(step,...keys);hear(race.p);hear(race.p2)
   if(race.p.done&&race.p2.done)finish()
  }
  return
 }
 if(count>0){
 if(push.gas||pad.gas&&!gasLast)launch=count<=.35&&!practice
 gasLast=!!pad.gas
 push.gas=false
 let n=Math.ceil(count);count=Math.max(0,count-step)
 if(Math.ceil(count)<n)fx(count?'tick':'go')
 if(!count){push=race.coach?.id===2&&push.item?{item:true}:{};if(launch&&((held.gas||pressed.gas)||pad.gas))race.boost(race.p,.7,'Boa largada!')}
 return
 }
 let p=race.p,auto=settings.autoGas,touch=matchMedia('(pointer:coarse),(max-width:760px)').matches
 let steer=(held.left||pressed.left)?-1:(held.right||pressed.right)?1:pad.steer||0
 if(push.item&&p.item)heldItem=0
 if(heldItem>=0)heldItem+=step
 const release=heldItem>=0&&(p.item!==1||!(held.item||pressed.item)&&!pad.item)
 if(heldItem>.35&&!release)message('Solte para deixar atrás',.18)
 const input={...push,item:release,drop:heldItem>=.35,gas:(held.gas||pressed.gas)||pad.gas||auto||practice,brake:(held.brake||pressed.brake)||pad.brake,steer:mirrorSteer(steer,mirror),drift:held.drift||pad.drift||((auto||touch)&&Math.abs(steer)>.75)}
 if(race.coach)lessonStep(race,step,input)
 else race.tick(step,input)
 if(release)heldItem=-1
 push={}
 hear(p)
 tipTime-=step
 if(tipTime<=0)$('tip').textContent=p.drift>.55?'Solte • +15 de fôlego':p.off?'Volte para o centro!':p.s<3&&!auto&&!practice?(touch?'Segure GÁS para acelerar':'↑ ou W para acelerar'):''
 if(race.bombs.some(b=>(b.path||0)===p.path&&b.t<.22&&Math.hypot(p.s+b.t*p.v-b.s,p.x-b.x)<5)&&!p.jump)message('Salte agora!',.29)
 if(p.done)finish()
}
function animate(now){
 requestAnimationFrame(animate)
 pollPad()
 if(status==='visit'&&visitPlaying&&now-visitLast>=32){
  visitDraw(Math.min(.12,(now-visitLast)/1000));visitLast=now
 }
 if(status==='stable'&&now-stableFrame>33){world.show(selected,now/1000,look());stableFrame=now}
 if(status==='photo'){
  const ms=now-photoStart
  if(ms>=duration)endPhoto()
  else if(now-photoFrame>=32){
   photoTime(photo.pose,ms)
   world.draw(photo.pose,clock+ms/1000,0,Math.min(.08,(now-photoFrame)/1000))
   photoFrame=now
  }
  return
 }
 if(status!=='run')return
 let dt=Math.min(.25,(now-last)*.001);last=now;const trainingSlow=practice&&!race.coach&&race.p.s>482&&race.p.s<gate&&!race.p.jump
 elapsed+=Math.max(0,dt)*(trainingSlow?.34:1)
 while(elapsed>=step&&status==='run'){tick();elapsed-=step}
 if(status==='run'){
  if(!race.coach?.wait)world.sampleFrame(dt)
  world.draw(race,clock,count,race.coach?.wait?0:dt)
  hud()
 }
}
applyTouch();menu();drawSound();requestAnimationFrame(animate)
