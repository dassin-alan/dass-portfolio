import {journey} from './journey.js'
import {courses} from './challenges.js'
import {readRoute} from '../src/folio.mjs'
import {journal} from './journal.js'
import {entrance} from './entrance.js'
import {createWorld} from './world.js'
import {spawn,step,interval,speed} from './drive.js'
import {places,coins} from './places.js'
import {$,makeHud,setIcon,hudUpdate} from './hud.js'
import {controls} from './controls.js'
import {sound} from './sound.js'
import {panels} from './panels.js'

const fallback=()=>{
  const {project,section}=readRoute(PORTFOLIO.projects,location.hash)
  $('flat-fallback').href='index.html'+(project?'#'+project.slug+(section?'/'+section:''):'')
}
fallback()
function start(){
  const world=createWorld($('valley'))
  makeHud(world.portraits)
  const hud=hudUpdate(),audio=sound()
  const book=journal(),trip=world.touring
  const bag=new Set(),tour=journey(world,book,bag,audio,notify,()=>{warp();car.beginner=true;award('start')})
  let photo=false,overview=false,welcoming=true,screening=false,awaitParking=false,parked='',queued='',wasSummit=false
  let enterSign=entrance(),routePending=true
  if(tour.saved)$('ignition').lastChild.textContent='继续旅行'
  $('welcome').hidden=false;$('ui').inert=true
  document.body.classList.add('arriving')
  world.scenic.intro()
  function startDriving(){
    if(!welcoming)return
    welcoming=false;enterSign=null
    $('welcome').hidden=true;$('ui').inert=false
    document.body.classList.remove('arriving')
    world.scenic.choose(null)
    award('start')
  }
  function award(key){
    if(key==='film'&&book.earned.has(key))tour.award(key)
    const name=book.win(key)
    if(!name)return
    tour.award(key)
    $('collected').classList.add('earned')
    if(key==='start')return notify('过桥后松开油门，向右转去研究所。')
    const msg='获得足迹 · '+name
    if($('panel').open){
      queued=msg
      $('stamp')?.remove()
      const stamp=document.createElement('span')
      stamp.id='stamp';stamp.setAttribute('role','status');stamp.textContent=msg
      if($('panel').dataset.view==='proof')$('feedback').after(stamp)
      else $('inside').appendChild(stamp)
      setTimeout(()=>stamp.remove(),3000)
    }else notify(msg)
    audio.event('star')
  }
  function visit(id){const count=book.visited.size;if(book.visit(id))award('all');if(count!==book.visited.size)tour.save()}
  $('ignition').onclick=startDriving
  $('skip').onclick=()=>view.open('projects')
  addEventListener('keydown',e=>{
    if(!welcoming||$('panel').open||e.target.closest('button'))return
    if(['Enter','Space'].includes(e.code)){
      e.preventDefault();e.stopImmediatePropagation();startDriving()
    }else if(!e.altKey&&['KeyW','KeyA','KeyS','KeyD','KeyM','KeyP','KeyN','KeyV','KeyL','KeyR','KeyE','KeyC','KeyH','Slash','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))startDriving()
  },true)
  function overhead(value){
    overview=value
    document.body.classList.toggle('overhead',overview)
    $('overview').setAttribute('aria-pressed',String(overview))
    setIcon('overview',overview?'back':'overlook',overview?'回到车旁 · V':'俯瞰小镇 · V')
    world.scenic.choose(overview?'all':null)
    motion=0
  }
  let car=spawn(),near=-1,night=tour.prefs.period===3,shade=+night,clock=0,elapsed=0,last=0,motion=0,timer,impact=-1
  car.beginner=!tour.saved
  const quiet={get matches(){return tour.reduced()}}
  function frame(active){
    photo=active
    document.body.classList.remove('clear-photo')
    document.body.classList.toggle('photograph',active)
    $('photo-tools').hidden=!active
    controlsApi.clear();car.vx=car.vz=0
    if(active){overhead(false);world.scenic.choose(null);$('unframe').title='轻触画面可隐藏或恢复摄影按钮'}
    else world.reset(car.yaw)
  }
  function shot(){
    const canvas=$('valley')
    world.draw(car,{steer:0,gas:0},0,clock,shade,bag)
    const a=document.createElement('a')
    a.href=canvas.toDataURL();a.download='Dass-World-photo.png';a.click()
  }
  function honk(){notify('嘟嘟！');tour.honk(car);audio.event('horn')}
  function race(key){
    warp()
    car=spawn(...courses[key].start);world.reset(car.yaw)
    tour.start(key);syncLight()
  }
  function notify(text){
    clearTimeout(timer);$('toast').textContent=text;$('toast').classList.add('show')
    timer=setTimeout(()=>$('toast').classList.remove('show'),2100)
  }
  function warp(index=-1){
    startDriving();tour.stop();overhead(false);world.scenic.reset()
    if(photo)frame(false)
    const spot=places[index]
    const special=[[-11.9,-23.7,Math.PI],[14.25,-23.8,Math.PI],[10.6,13.28,Math.PI/2]]
    car=spot?spawn(...spot.gate):index>=6?spawn(...special[index-6]):spawn()
    if(index<0){world.props.reset();trip.resetTracks=true;car.beginner=!tour.saved&&!book.visited.size}
    awaitParking=index===8;parked='';wasSummit=false;screening=false
    if(index===2)trip.film=0
    controlsApi.clear();world.reset(car.yaw)
    elapsed=0;motion=0;last=0;near=spot?index:-1
    notify(spot?'已到达'+spot.title:index===7?'向前加速，飞过跳台':index===8?'倒车选「通过」，前进选「再查查」':index===6?'开了这么远，先停一会儿吧。':'已回到山谷入口')
  }
  function lights(){if(trip.nightRun)return notify('夜间寻星进行中，结束挑战后可切换时段');tour.period(night?1:3);syncLight()}
  function syncLight(){
    if(quiet.matches)shade=trip.moon
    night=tour.prefs.period===3;document.body.classList.toggle('night',night)
    setIcon('day',night?'sun':'moon',night?'切换到白天 · N':'切换到夜晚 · N')
  }
  function volume(){
    try{
      const playing=audio.toggle();audio.level(tour.prefs.volume);setIcon('audio',playing?'volume':'mute',playing?'关闭声音 · L':'开启声音 · L')
      notify(playing?'声音已开启':'声音已关闭')
    }catch{notify('此浏览器不支持音频')}
  }
  const view=panels({
    warp,bag,book,award,portraits:world.portraits,world,tour,frame,honk,race,
    paint(i){if(i!==undefined){trip.paint=i;tour.save();world.invalidate()}return trip.paint},
    onView(key,id){if(key==='place')visit(id);world.invalidate();world.scenic.choose(key==='place'?id:welcoming?'intro':overview?'all':null)},
    getCar:()=>car,getLow:()=>tour.low,
    snap(){world.draw(car,{steer:0,gas:0},0,clock,shade,bag);return $('valley')},
    quality(){return tour.quality(!tour.low)},
    onOpen(){controlsApi.clear();car.vx=car.vz=0;audio.pause(true)},
    onClose(){syncLight();world.invalidate();if(welcoming){world.scenic.choose('intro');controlsApi.clear();return}if(queued){notify(queued);queued=''}world.scenic.choose(overview?'all':null);last=0;audio.pause(document.hidden);controlsApi.clear()}
  })
  const interact=()=>near<0?view.open('map'):view.open('place',near)
  const controlsApi=controls(world,{
    pick(x,y){
      if(photo){document.body.classList.toggle('clear-photo');return}
      if(welcoming||$('panel').open||speed(car)>.5||awaitParking)return
      const id=world.pick(x,y,car)
      if(id>=0)view.open('place',id)
    },
    KeyR:()=>warp(),KeyN:lights,KeyL:volume,KeyH:honk,KeyC:()=>{if(!welcoming)frame(!photo)},
    KeyM:()=>view.open('map'),KeyP:()=>view.open('projects'),Slash:()=>view.open('help'),
    KeyE:interact,Enter:interact,KeyQ:()=>world.turn(-Math.PI/4),KeyF:()=>world.turn(Math.PI/4),
    KeyV:()=>overhead(!overview),
    Escape:()=>photo?frame(false):overview?overhead(false):world.reset(car.yaw)
  })
  syncLight()
  $('home-car').onclick=()=>warp()
  $('capture').onclick=shot;$('unframe').onclick=()=>frame(false)
  $('run-status').onclick=()=>view.open('races')
  $('first-turn').onclick=()=>view.open('proof')
  $('overview').onclick=()=>overhead(!overview)
  $('overview').setAttribute('aria-pressed','false')
  $('browse').setAttribute('aria-label','快速浏览作品')
  $('browse').onclick=()=>view.open('projects')
  $('help').onclick=()=>view.open('help')
  $('day').onclick=lights;$('audio').onclick=volume
  $('radar').onclick=()=>view.open('map');$('enter').onclick=interact
  $('collected').onclick=()=>{$('collected').classList.remove('earned');view.open('stars')}
  $('movie-state').onclick=()=>{trip.film=0}
  $('challenge').onclick=()=>trip.cleared?view.open('room',1):view.open('proof')
  $('dock').onclick=$('labels').onclick=e=>{
    const label=e.target.closest('[data-place]')
    if(label)view.open('place',Number(label.dataset.place))
  }
  $('ui').addEventListener('click',e=>{if(e.detail)e.target.closest('button')?.blur()})
  document.addEventListener('visibilitychange',()=>{last=0;audio.pause(document.hidden||$('panel').open)})
  $('valley').addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    fallback()
    if($('panel').open){
      if($('panel').dataset.reader!==undefined){
        const link=$('flat-fallback').cloneNode(true);link.id='reader-fallback'
        $('panel').firstElementChild.insertBefore(link,$('close'))
      }else $('close').click()
    }
    controlsApi.clear();audio.pause(true)
    $('fail').hidden=false;delete document.body.dataset.ready
  })
  $('valley').addEventListener('webglcontextrestored',()=>{
    tour.quality(true,false);world.invalidate();last=0
    $('reader-fallback')?.remove()
    $('fail').hidden=true;document.body.dataset.ready='true';audio.pause(document.hidden||$('panel').open)
    notify('场景已恢复，已切换到流畅画质')
  })
  function loop(stamp){
    requestAnimationFrame(loop)
    if(document.hidden||!$('fail').hidden)return
    try{drawFrame(stamp)}catch(error){
      console.error(error);fallback();controlsApi.clear();audio.pause(true)
      if($('panel').open)$('close').click()
      $('fail').hidden=false;delete document.body.dataset.ready
    }
  }
  function drawFrame(stamp){
    if(welcoming&&!$('panel').open){
      if(last&&stamp-last<(world.scenic.moving?14:39))return
      const dt=last?Math.min(.12,(stamp-last)/1000):1/60
      last=stamp
      if(!quiet.matches)clock+=dt
      world.draw(car,{gas:0,steer:0},dt,clock,shade,bag)
      if(enterSign){if(!quiet.matches)enterSign();enterSign=null}
      document.body.dataset.ready='true'
      if(routePending){routePending=false;view.openRoute()}
      return
    }
    if($('panel').open){
      if($('panel').dataset.view==='room')return
      if(!world.dirty&&$('panel').dataset.view!=='place'&&!world.scenic.moving)return
      if(last&&stamp-last<(world.scenic.moving?14:48))return
      const dt=last?Math.min((stamp-last)/1000,.12):1/60
      last=stamp
      if(!quiet.matches)clock+=dt
      world.draw(car,{gas:0,steer:0},dt,clock,shade,bag)
      return
    }
    if(photo){
      shade=trip.moon
      if(last&&stamp-last<30)return
      const dt=last?Math.min(.1,(stamp-last)/1000):.016
      last=stamp
      if(!quiet.matches)clock+=dt
      world.draw(car,{steer:0,gas:0},dt,clock,shade,bag)
      return
    }
    if(tour.low&&last&&stamp-last<14)return
    const input=controlsApi.read()
    car.quiet=quiet.matches;car.rain=trip.rain
    trip.skid=!quiet.matches&&speed(car)>4&&(input.brake||car.surface==='mud')
    if(overview&&(input.gas||input.steer||input.jump))overhead(false)
    const resting=!world.scenic.moving&&!input.gas&&!input.steer&&!input.jump&&car.y===0&&speed(car)<.01&&Math.abs(shade-trip.moon)<.003
    if(resting&&last&&stamp-last<31)return
    const dt=last?Math.min((stamp-last)/1000,.12):1/60
    tour.tick(dt)
    if(night!==(trip.period===3))syncLight()
    tour.budget(dt*1000,speed(car)>1)
    elapsed+=dt;last=stamp
    let hit=false
    while(elapsed>=interval){
      if(input.jump&&car.y===0)audio.event('jump')
      const rolling=car.stunt,fromRamp=car.fromRamp
      step(car,input,world.blocks)
      if(rolling&&!car.stunt){
        award('flip')
        if(fromRamp)tour.rampLanding()
      }
      world.props.move(car,interval,kind=>{
        if(kind==='sign')award('sign')
        if(kind==='post')notify('信箱里掉出了几封信。天黑后回小屋看看吧。')
        audio.event('bump')
      })
      hit=hit||car.hit>3
      input.jump=false;controlsApi.consume();elapsed-=interval
    }
    if(hit&&stamp-impact>340){audio.event('bump');impact=stamp}
    if(speed(car)>.8)motion=stamp
    if(!quiet.matches)clock+=dt
    shade=quiet.matches?trip.moon:shade+Math.max(-dt*1.8,Math.min(dt*1.8,trip.moon-shade))
    world.draw(car,input,dt,clock,shade,bag)
    near=-1;let min=5.9,area=-1
    places.forEach((p,k)=>{
      const distance=Math.hypot(p.gate[0]-car.x,p.gate[1]-car.z)
      if(distance<min){min=distance;area=k;if(min<4.65)near=k}
    })
    coins.forEach(([x,z],i)=>{
      if(!bag.has(i)&&Math.hypot(car.x-x,car.z-z)<1.63){
        bag.add(i);tour.save();$('total').textContent=bag.size;audio.event('star')
        notify(bag.size===coins.length?'已集齐星星，点星星领取纪念明信片':'收集到星星  '+bag.size+' / '+coins.length)
      }
    })
    const stopped=speed(car)<.55&&car.y<=0&&!overview
    if(stopped&&near>=0)visit(near)
    const movie=stopped&&near===2&&Math.abs(car.x+10.8)<2.8&&Math.abs(car.z+1)<2.75
    const summit=Math.hypot(car.x+11.8,car.z+24)<3.42
    if(awaitParking&&near!==1)awaitParking=false
    if(!overview)world.scenic.choose(movie?'movie':awaitParking?'parking':summit&&stopped?'summit':null)
    $('movie-state').hidden=!movie
    if(movie){
      if(!screening){screening=true;trip.film=0}
      if(trip.film<15){
        trip.film=Math.min(15,trip.film+dt)
        if(trip.film===15)notify('走进剪辑室，试试两种剪法。')
      }
      $('movie-state').textContent=trip.film===15?'重播 15 秒分镜':'露天放映 · '+Math.floor(trip.film)+' / 15 秒'
    }else screening=false
    const question=$('challenge')
    question.hidden=overview||near!==1||awaitParking||tour.active
    if(!question.hidden){
      const label=trip.cleared?'核对成功 · 进入实验大厅':'两条引用都在，能通过吗？'
      if(question.textContent!==label)question.textContent=label
    }
    const slot=Math.abs(car.z-12.94)<1.64?[8.72,12.48].findIndex(x=>Math.abs(x-car.x)<1.14):-1
    if(slot===-1)parked=''
    if(!tour.active&&!overview&&slot>=0&&parked!==String(slot)&&(stopped||awaitParking)){
      parked=String(slot);awaitParking=false;view.open('proof',slot?'no':'yes')
    }
    if(summit&&night)award('night')
    if(summit&&!wasSummit&&!night)notify('开了这么远，先在这里停一会儿吧。')
    wasSummit=summit
    if(Math.hypot(car.x-24.9,car.z-15.2)<2.85)award('secret')
    tour.update(car,dt,stopped,near,summit,screening)
    $('first-turn').hidden=overview||tour.active||!car.beginner||near>=0||car.z>17||car.z<8
    audio.update(speed(car),area,car,night)
    hud(world,car,bag,speed(car),near,stamp,motion>0&&stamp-motion<1450,overview)
    document.body.dataset.ready='true'
    document.body.classList.toggle('parking',awaitParking)
    document.body.classList.toggle('watching',movie)
  }
  requestAnimationFrame(loop)
}
$('retry').onclick=()=>{
  const url=new URL(location.href);url.searchParams.set('lite','1')
  if(url.href===location.href)location.reload()
  else location.assign(url)
}
try{start()}catch(e){$('fail').hidden=false;console.error(e)}
